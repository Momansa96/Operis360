import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const body = await request.json();
    const { facture_id } = body;

    if (!facture_id) {
      return NextResponse.json(
        { error: 'ID de facture requis' },
        { status: 400 }
      );
    }

    // 1. Récupérer la configuration MeCef
    const mecefConfig = await prisma.configuration.findFirst({
      where: {
        cle: 'mecef_config',
      },
    });

    if (!mecefConfig || !mecefConfig.donnees_json) {
      return NextResponse.json(
        { error: 'Configuration MeCef non trouvée. Veuillez configurer MeCef dans Paramètres > Configuration' },
        { status: 400 }
      );
    }

    const configData = JSON.parse(mecefConfig.donnees_json as string);

    if (!configData.api_key || !configData.ifu) {
      return NextResponse.json(
        { error: 'Configuration MeCef incomplète (API KEY ou IFU manquant)' },
        { status: 400 }
      );
    }

    // 2. Récupérer la facture avec tous ses détails
    const facture = await prisma.facture.findFirst({
      where: {
        id: facture_id,
        created_by: session.user.id,
      },
      include: {
        client: true,
      },
    });

    if (!facture) {
      return NextResponse.json(
        { error: 'Facture non trouvée' },
        { status: 404 }
      );
    }

    if (facture.statut !== 'Payée') {
      return NextResponse.json(
        { error: 'Seules les factures payées peuvent être normalisées' },
        { status: 400 }
      );
    }

    // 3. Parser les items de la facture
    let items = [];
    try {
      items = typeof facture.items === 'string' ? JSON.parse(facture.items) : facture.items;
    } catch (error) {
      console.error('Erreur parsing items:', error);
      return NextResponse.json(
        { error: 'Format des items de facture invalide' },
        { status: 400 }
      );
    }

    // 4. Transformer les items au format MeCef
    const mecefItems = items.map((item: any) => {
      const prix = Math.round(
        parseFloat(item.prix_unitaire_ht || item.prix || item.prix_unitaire || item.prixUnitaire || item.prix_vente || 0)
      );
      const quantite = parseFloat(item.quantite || item.quantity || item.qte || 1);
      
      return {
        code: item.produit_id || item.code || 'PROD',
        name: item.produit_nom || item.nom || item.name || item.designation || 'Produit',
        price: prix,
        quantity: quantite,
        taxGroup: 'B', // Par défaut groupe B (TVA 18%)
        taxSpecific: null,
        originalPrice: null,
        priceModification: null,
      };
    });

    // 5. Préparer les données pour l'API MeCef
    const invoiceData = {
      ifu: configData.ifu,
      aib: 'A', // Type AIB par défaut
      type: 'FV', // Facture de vente
      items: mecefItems,
      client: {
        ifu: facture.client?.ifu || null,
        name: facture.client?.nom || 'Client',
        contact: facture.client?.telephone || null,
        address: facture.client?.adresse || null,
      },
      operator: {
        id: session.user.id,
        name: session.user.name || 'Opérateur',
      },
      payment: [
        {
          name: 'ESPECES', // Type de paiement par défaut
          amount: Math.round(facture.montant_total),
        }
      ],
      reference: facture.numero,
      innat: 'NA', // Nature de facture par défaut
      usconf: true, // Utiliser la configuration
    };

    console.log('📤 Envoi à MeCef:', JSON.stringify(invoiceData, null, 2));

    // 6. Déterminer l'URL selon le mode
    const api_url = configData.mode === 'PROD' 
      ? 'https://sygmef.impots.bj/emcf'
      : 'https://developper.impots.bj/sygmef-emcf';

    // 7. Envoyer à l'API MeCef
    const mecefUrl = `${api_url}/api/invoice`;
    const mecefResponse = await fetch(mecefUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${configData.api_key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(invoiceData),
    });

    if (!mecefResponse.ok) {
      const errorText = await mecefResponse.text();
      console.error('❌ Erreur MeCef:', errorText);
      return NextResponse.json(
        { error: `Erreur MeCef (${mecefResponse.status}): ${errorText}` },
        { status: 400 }
      );
    }

    const mecefResult = await mecefResponse.json();
    console.log('✅ Réponse MeCef:', mecefResult);

    // 8. Enregistrer le résultat dans la facture
    await prisma.facture.update({
      where: { id: facture_id },
      data: {
        mecef_uid: mecefResult.uid || null,
        mecef_nim: mecefResult.nim || null,
        mecef_counters: mecefResult.counters || null,
        mecef_dateTime: mecefResult.dateTime || null,
        mecef_qrCode: mecefResult.qrCode || null,
        mecef_normalisee: true,
        mecef_normalised_at: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Facture normalisée avec succès',
      uid: mecefResult.uid,
      nim: mecefResult.nim,
      counters: mecefResult.counters,
      dateTime: mecefResult.dateTime,
      qrCode: mecefResult.qrCode,
    });

  } catch (error) {
    console.error('❌ Erreur normalisation facture:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erreur lors de la normalisation' },
      { status: 500 }
    );
  }
}
