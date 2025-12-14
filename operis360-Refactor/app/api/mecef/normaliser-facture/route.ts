import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// Mapping des modes de paiement vers les codes MeCef
// Types acceptés par MeCef : ESPECES, VIREMENT, CARTEBANCAIRE, MOBILEMONEY, CHEQUES, CREDIT, AUTRE
const PAYMENT_MODE_MAPPING: { [key: string]: string } = {
  'Espèces': 'ESPECES',
  'Espèce': 'ESPECES',
  'Cash': 'ESPECES',
  'ESPECES': 'ESPECES',
  
  'Chèque': 'CHEQUES',
  'Cheque': 'CHEQUES',
  'CHEQUE': 'CHEQUES',
  'CHEQUES': 'CHEQUES',
  
  'Carte': 'CARTEBANCAIRE',
  'Carte bancaire': 'CARTEBANCAIRE',
  'CARTE': 'CARTEBANCAIRE',
  'CARTEBANCAIRE': 'CARTEBANCAIRE',
  
  'Virement': 'VIREMENT',
  'Virement bancaire': 'VIREMENT',
  'VIREMENT': 'VIREMENT',
  
  'Mobile Money': 'MOBILEMONEY',
  'Mobile': 'MOBILEMONEY',
  'MOBILE_MONEY': 'MOBILEMONEY',
  'MOBILEMONEY': 'MOBILEMONEY',
  'MTN': 'MOBILEMONEY',
  'Moov': 'MOBILEMONEY',
  
  'Crédit': 'CREDIT',
  'Credit': 'CREDIT',
  'CREDIT': 'CREDIT',
  
  'Autre': 'AUTRE',
  'AUTRE': 'AUTRE',
};

/**
 * ÉTAPE 1: Envoi de la facture à MeCef pour pré-validation
 * Retourne le UID et les détails calculés (taxes, etc.)
 * La facture N'EST PAS encore enregistrée comme normalisée
 */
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
        { error: 'Configuration MeCef non trouvée. Veuillez configurer MeCef dans Paramètres > Configuration > MeCef Bénin' },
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
        paiements: true,
      },
    });

    if (!facture) {
      return NextResponse.json(
        { error: 'Facture non trouvée' },
        { status: 404 }
      );
    }

    // Vérifier que la facture est payée
    if (facture.statut !== 'Payée') {
      return NextResponse.json(
        { error: 'Seules les factures payées peuvent être normalisées' },
        { status: 400 }
      );
    }

    // Vérifier qu'elle n'est pas déjà normalisée
    if (facture.mecef_uid || facture.mecef_nim) {
      return NextResponse.json(
        { error: 'Cette facture a déjà été normalisée' },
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

    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: 'La facture ne contient aucun article' },
        { status: 400 }
      );
    }

    // 4. Récupérer les produits avec leurs groupes de taxe
    const produitIds = items
      .map((item: any) => item.produit_id)
      .filter((id: string) => id);

    const produits = await prisma.produit.findMany({
      where: {
        id: { in: produitIds },
      },
      include: {
        groupe_taxe: true,
      },
    });

    const produitsMap = new Map(produits.map(p => [p.id, p]));

    // 5. Transformer les items au format MeCef
    const mecefItems = items.map((item: any, index: number) => {
      const produit = item.produit_id ? produitsMap.get(item.produit_id) : null;
      
      // DEBUG: Logger l'item brut
      console.log(`📦 Item ${index + 1}:`, JSON.stringify(item, null, 2));
      
      // Prix unitaire (arrondi)
      const prixBrut = parseFloat(
        item.prix_unitaire_ht || 
        item.prix || 
        item.prix_unitaire || 
        item.prixUnitaire || 
        item.prix_vente || 
        0
      );
      const prix = Math.round(prixBrut);
      
      console.log(`💰 Prix brut: ${prixBrut}, Prix arrondi: ${prix}`);
      
      // Quantité
      const quantite = parseFloat(
        item.quantite || 
        item.quantity || 
        item.qte || 
        1
      );
      
      console.log(`📊 Quantité: ${quantite}`);
      
      // Groupe de taxe (A, B, C, D, E, F)
      let taxGroup = 'B'; // Par défaut: Groupe B (TVA 18%)
      
      if (produit?.groupe_taxe?.code) {
        const code = produit.groupe_taxe.code.toUpperCase();
        if (['A', 'B', 'C', 'D', 'E', 'F'].includes(code)) {
          taxGroup = code;
        }
      }
      
      const mecefItem = {
        name: item.produit_nom || item.nom || item.name || item.designation || 'Produit',
        price: prix,
        quantity: quantite,
        taxGroup: taxGroup,
      };
      
      console.log(`✅ Item MeCef ${index + 1}:`, mecefItem);
      
      return mecefItem;
    });

    // 6. Mapper les paiements
    const payments = facture.paiements.length > 0
      ? facture.paiements.map(p => {
          const modeMapped = PAYMENT_MODE_MAPPING[p.mode_paiement] || 'ESPECES';
          return {
            name: modeMapped,
            amount: Math.round(p.montant),
          };
        })
      : [
          {
            name: 'ESPECES',
            amount: Math.round(facture.montant_total),
          }
        ];

    // 7. Préparer le payload pour l'API MeCef
    const invoiceData = {
      ifu: configData.ifu,
      type: 'FV', // Facture de Vente
      items: mecefItems,
      client: {
        contact: facture.client?.telephone || '',
        ifu: facture.client?.ifu || '',
        name: facture.client?.nom || 'Client',
        address: facture.client?.adresse || '',
      },
      operator: {
        id: session.user.id,
        name: session.user.name || 'Opérateur',
      },
      payment: payments,
    };

    console.log('📤 [ÉTAPE 1] Envoi à MeCef:', JSON.stringify(invoiceData, null, 2));

    // 8. Déterminer l'URL selon le mode (TEST ou PROD)
    const api_url = configData.mode === 'PROD' 
      ? 'https://sygmef.impots.bj/emcf'
      : 'https://developper.impots.bj/sygmef-emcf';

    // 9. Envoyer à l'API MeCef (Étape 1: Création de la facture)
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
      
      let errorMessage = `Erreur MeCef (${mecefResponse.status})`;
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

    const mecefResult = await mecefResponse.json();
    console.log('✅ [ÉTAPE 1] Réponse MeCef:', mecefResult);

    // 10. Vérifier si MeCef retourne une erreur (même avec status 200)
    if (mecefResult.errorCode || mecefResult.errorDesc) {
      const errorMessage = mecefResult.errorDesc 
        ? `Erreur MeCef (Code ${mecefResult.errorCode}): ${mecefResult.errorDesc}`
        : `Erreur MeCef (Code ${mecefResult.errorCode})`;
      
      console.error('❌ Erreur MeCef:', errorMessage);
      
      return NextResponse.json(
        { error: errorMessage },
        { status: 400 }
      );
    }

    // 11. Retourner le UID et les détails pour la confirmation (Étape 2)
    // NE PAS enregistrer dans la BD pour l'instant !
    return NextResponse.json({
      success: true,
      message: 'Facture envoyée à MeCef avec succès. Veuillez confirmer.',
      uid: mecefResult.uid,
      facture_id: facture_id,
      // Détails des taxes calculés par MeCef
      ta: mecefResult.ta,
      tb: mecefResult.tb,
      tc: mecefResult.tc,
      td: mecefResult.td,
      taa: mecefResult.taa,
      tab: mecefResult.tab,
      tac: mecefResult.tac,
      tad: mecefResult.tad,
      tae: mecefResult.tae,
      taf: mecefResult.taf,
      hab: mecefResult.hab,
      had: mecefResult.had,
      vab: mecefResult.vab,
      vad: mecefResult.vad,
      total: mecefResult.total,
      aib: mecefResult.aib,
      ts: mecefResult.ts,
    });

  } catch (error) {
    console.error('❌ [ÉTAPE 1] Erreur normalisation facture:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erreur lors de l\'envoi à MeCef' },
      { status: 500 }
    );
  }
}
