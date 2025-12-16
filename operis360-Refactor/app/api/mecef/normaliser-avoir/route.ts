import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

// Mapping des modes de paiement vers les codes MeCef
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
 * ÉTAPE 1 : Envoi d'un avoir à MeCef (Facture d'Avoir - FA)
 * Utilise le codeMECeFDGI de la facture normalisée d'origine comme référence
 */
export async function POST(request: Request) {
  try {
    const session = await auth();
    
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    const body = await request.json();
    const { facture_id, items, motif, notes } = body;

    if (!facture_id) {
      return NextResponse.json(
        { error: 'ID de facture requis' },
        { status: 400 }
      );
    }

    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: 'Articles requis' },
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

    // 2. Récupérer la facture normalisée d'origine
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

    // Vérifier que la facture est normalisée
    if (!facture.mecef_nim || !facture.mecef_code) {
      return NextResponse.json(
        { error: 'La facture d\'origine doit être normalisée pour créer un avoir normalisé' },
        { status: 400 }
      );
    }

    // Vérifier qu'il n'existe pas déjà un avoir normalisé pour cette facture
    const avoirExistant = await prisma.avoir.findFirst({
      where: {
        facture_id: facture_id,
        mecef_nim: {
          not: null, // Avoir normalisé (avec MeCef)
        },
      },
    });

    if (avoirExistant) {
      return NextResponse.json(
        { error: `Un avoir (${avoirExistant.numero}) existe déjà pour cette facture. Une facture ne peut avoir qu'un seul avoir normalisé.` },
        { status: 400 }
      );
    }

    // 3. Transformer les items au format MeCef
    const mecefItems = items.map((item: any) => {
      const quantite = parseFloat(item.quantite || 0);
      
      // Prix unitaire TTC (arrondi) - MeCef attend le prix TTC
      let prixUnitaireTTC = 0;
      
      if (item.montant_ttc) {
        // Si on a le montant TTC, on calcule le prix unitaire TTC
        prixUnitaireTTC = Math.round(parseFloat(item.montant_ttc) / quantite);
      } else {
        // Sinon, on utilise le prix unitaire HT disponible
        const prixUnitaireHT = parseFloat(
          item.prix_unitaire_ht ||  // ← Champ principal dans les factures
          item.prix_unitaire || 
          item.prix || 
          item.prixUnitaire || 
          0
        );
        
        // Si on a un taux de TVA et qu'il est appliqué, on calcule le TTC
        const tauxTVA = (item.appliquer_tva ? item.tva : 0) || 0;
        prixUnitaireTTC = Math.round(prixUnitaireHT * (1 + tauxTVA / 100));
        
        console.log(`[AVOIR ITEM] ${item.designation || item.nom}: P.U. HT=${prixUnitaireHT}, TVA=${tauxTVA}%, P.U. TTC=${prixUnitaireTTC}`);
      }
      
      // Déterminer le groupe de taxe (A-F)
      let taxGroup = 'B'; // Par défaut B (18%)
      if (item.groupe_taxe_code) {
        taxGroup = item.groupe_taxe_code;
      } else if (item.taxGroup) {
        taxGroup = item.taxGroup;
      }

      return {
        name: item.designation || item.nom || item.libelle || 'Article',
        price: prixUnitaireTTC,
        quantity: quantite,
        taxGroup: taxGroup,
      };
    });

    // 4. Calculer le montant total TTC
    const montantTotal = items.reduce((sum: number, item: any) => {
      const quantite = parseFloat(item.quantite || 0);
      
      // Utiliser montant_ttc si disponible, sinon calculer
      if (item.montant_ttc) {
        return sum + parseFloat(item.montant_ttc);
      } else {
        const prixHT = parseFloat(
          item.prix_unitaire_ht || 
          item.prix_unitaire || 
          item.prix || 
          item.prixUnitaire || 
          0
        );
        const tauxTVA = (item.appliquer_tva ? item.tva : 0) || 0;
        const prixTTC = prixHT * (1 + tauxTVA / 100);
        return sum + (prixTTC * quantite);
      }
    }, 0);

    // 5. Mode de paiement : on utilise le mode de paiement de la facture d'origine
    const paiements = facture.paiements || [];
    const payments = paiements.length > 0
      ? paiements.map((p: any) => ({
          name: PAYMENT_MODE_MAPPING[p.mode_paiement] || 'ESPECES',
          amount: Math.round(parseFloat(p.montant)),
        }))
      : [
          {
            name: 'ESPECES',
            amount: Math.round(montantTotal),
          }
        ];

    // 6. Préparer le payload pour l'API MeCef (Type FA - Facture d'Avoir)
    const invoiceData = {
      ifu: configData.ifu,
      type: 'FA', // Facture d'Avoir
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
      reference: facture.mecef_code, // ← IMPORTANT: codeMECeFDGI de la facture normalisée d'origine
    };

    console.log('📤 [AVOIR MECEF] Envoi à MeCef:', JSON.stringify(invoiceData, null, 2));

    // 7. Déterminer l'URL selon le mode (TEST ou PROD)
    const api_url = configData.mode === 'PROD' 
      ? 'https://sygmef.impots.bj/emcf'
      : 'https://developper.impots.bj/sygmef-emcf';

    // ÉTAPE 1 : Envoi initial à MeCef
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
      console.error('❌ Erreur MeCef (Avoir):', errorText);
      return NextResponse.json(
        { error: 'Erreur lors de l\'envoi à MeCef' },
        { status: 400 }
      );
    }

    const mecefResult = await mecefResponse.json();
    console.log('✅ [AVOIR MECEF STEP 1]:', mecefResult);

    // Vérifier si MeCef retourne une erreur
    if (mecefResult.errorCode || mecefResult.errorDesc) {
      const errorMessage = mecefResult.errorDesc 
        ? `Erreur MeCef (Code ${mecefResult.errorCode}): ${mecefResult.errorDesc}`
        : `Erreur MeCef (Code ${mecefResult.errorCode})`;
      
      return NextResponse.json(
        { error: errorMessage },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Avoir envoyé à MeCef avec succès',
      uid: mecefResult.uid,
      facture_id: facture_id,
      ...mecefResult,
    });

  } catch (error) {
    console.error('❌ Erreur normalisation avoir:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Erreur serveur' },
      { status: 500 }
    );
  }
}
