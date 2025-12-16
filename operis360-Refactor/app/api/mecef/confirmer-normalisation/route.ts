import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * ÉTAPE 2: Confirmation de la normalisation MeCef
 * Appelle PUT /api/invoice/{uid}/confirm
 * Enregistre le NIM, QR Code, et autres détails dans la BD
 */
export async function PUT(request: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const body = await request.json();
    const { uid, facture_id, mecefData } = body;

    if (!uid || !facture_id) {
      return NextResponse.json(
        { error: 'UID et ID de facture requis' },
        { status: 400 }
      );
    }

    console.log('📦 mecefData reçu (ÉTAPE 1):', mecefData);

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

    if (!configData.api_key) {
      return NextResponse.json(
        { error: 'API KEY MeCef manquante' },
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

    // 2. Vérifier que la facture appartient à l'utilisateur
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

    // Vérifier qu'elle n'est pas déjà normalisée
    if (facture.mecef_nim) {
      return NextResponse.json(
        { error: 'Cette facture a déjà été confirmée et normalisée' },
        { status: 400 }
      );
    }

    console.log(`📤 [ÉTAPE 2] Confirmation MeCef pour UID: ${uid}`);

    // 3. Déterminer l'URL selon le mode
    const api_url = configData.mode === 'PROD' 
      ? 'https://sygmef.impots.bj/emcf'
      : 'https://developper.impots.bj/sygmef-emcf';

    // 4. Appeler l'API MeCef pour confirmation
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
      console.error('❌ Erreur confirmation MeCef:', errorText);
      
      let errorMessage = `Erreur lors de la confirmation (${mecefResponse.status})`;
      try {
        const errorJson = JSON.parse(errorText);
        errorMessage = errorJson.message || errorJson.error || errorMessage;
      } catch {
        errorMessage = errorText || errorMessage;
      }
      
      return NextResponse.json(
        { error: errorMessage },
        { status: 400 }
      );
    }

    const confirmResult = await mecefResponse.json();
    console.log('✅ [ÉTAPE 2] Confirmation MeCef réussie:', confirmResult);

    // Combiner les données de l'ÉTAPE 1 (mecefData) et de l'ÉTAPE 2 (confirmResult)
    const combinedData = {
      ...mecefData, // Données de calcul de taxes (ta, tb, taa, tab, total, etc.)
      ...confirmResult, // Données de confirmation (nim, codeMECeFDGI, qrCode, counters, dateTime)
    };
    console.log('🔗 Données combinées (ÉTAPE 1 + ÉTAPE 2):', combinedData);

    // 5. Vérifier si MeCef retourne une erreur (même avec status 200)
    if (confirmResult.errorCode || confirmResult.errorDesc) {
      const errorMessage = confirmResult.errorDesc 
        ? `Erreur MeCef (Code ${confirmResult.errorCode}): ${confirmResult.errorDesc}`
        : `Erreur MeCef (Code ${confirmResult.errorCode})`;
      
      console.error('❌ Erreur confirmation MeCef:', errorMessage);
      
      return NextResponse.json(
        { error: errorMessage },
        { status: 400 }
      );
    }

    // 6. Vérifier si ce Code MECeF existe déjà dans une autre facture
    // Note: Le NIM peut se répéter, mais le codeMECeFDGI est unique par transaction
    if (confirmResult.codeMECeFDGI) {
      const existingFacture = await prisma.facture.findFirst({
        where: { 
          mecef_code: confirmResult.codeMECeFDGI,
          id: { not: facture_id }, // Exclure la facture actuelle
        },
      });

      if (existingFacture) {
        console.error(`❌ Conflit Code MECeF: ${confirmResult.codeMECeFDGI} déjà utilisé par ${existingFacture.numero} (ID: ${existingFacture.id})`);
        console.error(`   Facture actuelle: ${facture.numero} (ID: ${facture_id})`);
        
        return NextResponse.json(
          { 
            error: `Ce Code MECeF (${confirmResult.codeMECeFDGI}) est déjà utilisé par la facture ${existingFacture.numero}. ` +
                   `Vous ne pouvez pas normaliser deux fois la même facture.`
          },
          { status: 400 }
        );
      }
    }

    // 7. Enregistrer les données MeCef dans la facture (avec données combinées)
    const updatedFacture = await prisma.facture.update({
      where: { id: facture_id },
      data: {
        mecef_uid: uid,
        mecef_nim: confirmResult.nim || null,
        mecef_code: confirmResult.codeMECeFDGI || null,
        mecef_qr_code: confirmResult.qrCode || null,
        mecef_counters: confirmResult.counters || null,
        mecef_date_time: confirmResult.dateTime || null,
        mecef_normalized_at: new Date(),
        mecef_response_json: JSON.stringify(combinedData), // ✨ Sauvegarder les données combinées
      },
    });

    console.log('💾 Facture mise à jour avec les données MeCef:', updatedFacture.numero);

    // 8. Retourner la réponse complète
    return NextResponse.json({
      success: true,
      message: 'Facture normalisée avec succès !',
      nim: confirmResult.nim,
      codeMECeFDGI: confirmResult.codeMECeFDGI,
      qrCode: confirmResult.qrCode,
      counters: confirmResult.counters,
      dateTime: confirmResult.dateTime,
      facture_id: facture_id,
    });

  } catch (error) {
    console.error('❌ [ÉTAPE 2] Erreur confirmation normalisation:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erreur lors de la confirmation' },
      { status: 500 }
    );
  }
}
