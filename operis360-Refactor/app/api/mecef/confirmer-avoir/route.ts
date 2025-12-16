import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * ÉTAPE 2 : Confirmation de l'avoir avec MeCef
 * Puis création de l'avoir dans notre base de données avec les données MeCef
 */
export async function POST(request: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const body = await request.json();
    const { uid, facture_id, avoirData, mecefData } = body;

    if (!uid) {
      return NextResponse.json(
        { error: 'UID requis pour la confirmation' },
        { status: 400 }
      );
    }

    if (!facture_id || !avoirData) {
      return NextResponse.json(
        { error: 'Données d\'avoir requises' },
        { status: 400 }
      );
    }

    console.log('📦 mecefData reçu pour avoir (ÉTAPE 1):', mecefData);

    // 1. Récupérer la configuration MeCef
    const mecefConfig = await prisma.configuration.findFirst({
      where: {
        cle: 'mecef_config',
      },
    });

    if (!mecefConfig || !mecefConfig.donnees_json) {
      return NextResponse.json(
        { error: 'Configuration MeCef non trouvée' },
        { status: 400 }
      );
    }

    const configData = JSON.parse(mecefConfig.donnees_json as string);

    if (!configData.api_key || !configData.ifu) {
      return NextResponse.json(
        { error: 'Configuration MeCef incomplète' },
        { status: 400 }
      );
    }

    // 1.5. Vérifier que l'entreprise est au Bénin
    const entrepriseConfig = await prisma.configuration.findFirst({
      where: {
        created_by: session.user.id,
      },
    });

    if (!entrepriseConfig || entrepriseConfig.pays !== 'Bénin') {
      return NextResponse.json(
        { error: 'La normalisation MeCef est uniquement disponible pour les entreprises situées au Bénin.' },
        { status: 400 }
      );
    }

    // 2. Récupérer la facture d'origine
    const facture = await prisma.facture.findFirst({
      where: {
        id: facture_id,
        created_by: session.user.id,
      },
    });

    if (!facture) {
      return NextResponse.json(
        { error: 'Facture non trouvée' },
        { status: 404 }
      );
    }

    // 3. Déterminer l'URL selon le mode (TEST ou PROD)
    const api_url = configData.mode === 'PROD' 
      ? 'https://sygmef.impots.bj/emcf'
      : 'https://developper.impots.bj/sygmef-emcf';

    // 4. Confirmer avec MeCef
    const confirmUrl = `${api_url}/api/invoice/${uid}/confirm`;
    const mecefResponse = await fetch(confirmUrl, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${configData.api_key}`,
        'Content-Type': 'application/json',
      },
    });

    if (!mecefResponse.ok) {
      const errorText = await mecefResponse.text();
      console.error('❌ Erreur confirmation MeCef (Avoir):', errorText);
      return NextResponse.json(
        { error: 'Erreur lors de la confirmation MeCef' },
        { status: 400 }
      );
    }

    const confirmResult = await mecefResponse.json();
    console.log('✅ [AVOIR MECEF CONFIRMÉ]:', confirmResult);

    // 5. Vérifier si MeCef retourne une erreur
    if (confirmResult.errorCode || confirmResult.errorDesc) {
      const errorMessage = confirmResult.errorDesc 
        ? `Erreur MeCef (Code ${confirmResult.errorCode}): ${confirmResult.errorDesc}`
        : `Erreur MeCef (Code ${confirmResult.errorCode})`;
      
      return NextResponse.json(
        { error: errorMessage },
        { status: 400 }
      );
    }

    // 6. Vérifier l'unicité du Code MECeF
    if (confirmResult.codeMECeFDGI) {
      const existingAvoir = await prisma.avoir.findFirst({
        where: {
          mecef_code: confirmResult.codeMECeFDGI,
        },
      });

      if (existingAvoir) {
        return NextResponse.json({
          error: `Ce Code MECeF (${confirmResult.codeMECeFDGI}) est déjà utilisé par l'avoir ${existingAvoir.numero}.`
        }, { status: 400 });
      }
    }

    // 7. Générer le numéro d'avoir
    const lastAvoir = await prisma.avoir.findFirst({
      where: { created_by: session.user.id },
      orderBy: { created_date: 'desc' },
    });

    const currentYear = new Date().getFullYear();
    let numeroAvoir: string;

    if (lastAvoir && lastAvoir.numero.includes(`AV-${currentYear}-`)) {
      const lastNumber = parseInt(lastAvoir.numero.split('-')[2]);
      numeroAvoir = `AV-${currentYear}-${String(lastNumber + 1).padStart(4, '0')}`;
    } else {
      numeroAvoir = `AV-${currentYear}-0001`;
    }

    // 8. Créer l'avoir dans notre base de données avec les données MeCef
    const avoir = await prisma.avoir.create({
      data: {
        numero: numeroAvoir,
        facture_id: facture_id,
        client_id: facture.client_id,
        montant_total: parseFloat(avoirData.montant_total),
        motif: avoirData.motif || null,
        items: typeof avoirData.items === 'string' 
          ? avoirData.items 
          : JSON.stringify(avoirData.items),
        notes: avoirData.notes || null,
        statut: 'Émis',
        created_by: session.user.id,
        // Données MeCef
        mecef_uid: uid,
        mecef_nim: confirmResult.nim || null,
        mecef_code: confirmResult.codeMECeFDGI || null,
        mecef_qr_code: confirmResult.qrCode || null,
        mecef_counters: confirmResult.counters || null,
        mecef_date_time: confirmResult.dateTime || null,
        mecef_normalized_at: new Date(),
        mecef_response_json: JSON.stringify(combinedData), // ✨ Sauvegarder les données combinées
      },
      include: {
        facture: {
          select: {
            numero: true,
            mecef_nim: true,
            mecef_code: true,
            mecef_qr_code: true,
            date_emission: true,
          },
        },
        client: true,
      },
    });

    console.log('✅ [AVOIR CRÉÉ ET NORMALISÉ]:', avoir.numero);

    return NextResponse.json({
      success: true,
      message: `Avoir ${avoir.numero} normalisé avec succès`,
      avoir: avoir,
      mecef: confirmResult,
    });

  } catch (error) {
    console.error('❌ Erreur confirmation avoir:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erreur serveur' },
      { status: 500 }
    );
  }
}
