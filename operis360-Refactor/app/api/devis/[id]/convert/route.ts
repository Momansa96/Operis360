import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { withCsrfProtection } from '@/lib/csrf-middleware';

// Fonction pour générer un numéro de facture unique
async function generateFactureNumero(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `FAC-${year}-`;

  const lastFacture = await prisma.facture.findFirst({
    where: {
      numero: {
        startsWith: prefix,
      },
    },
    orderBy: {
      created_date: 'desc',
    },
  });

  let nextNumber = 1;
  if (lastFacture?.numero) {
    const lastNumber = parseInt(lastFacture.numero.split('-')[2]) || 0;
    nextNumber = lastNumber + 1;
  }

  return `${prefix}${nextNumber.toString().padStart(4, '0')}`;
}

// Fonction pour créer les mouvements de stock à partir des items d'une facture
async function createStockMovementsFromFacture(
  tx: any,
  factureNumero: string,
  itemsJson: string,
  userId: string
) {
  // Parser les items
  let items = [];
  try {
    items = JSON.parse(itemsJson);
  } catch (e) {
    console.warn('Impossible de parser les items de la facture:', e);
    return;
  }

  if (!Array.isArray(items) || items.length === 0) {
    return;
  }

  console.log(`📦 Création des mouvements de stock pour la facture ${factureNumero}`);

  // Pour chaque ligne de la facture
  for (const item of items) {
    // Vérifier que l'item a un produit_id et une quantité
    if (!item.produit_id || !item.quantite) {
      continue;
    }

    const quantite = parseFloat(item.quantite) || 0;
    if (quantite <= 0) {
      continue;
    }

    // Récupérer le produit
    const produit = await tx.produit.findUnique({
      where: { id: item.produit_id },
    });

    if (!produit) {
      console.warn(`⚠️ Produit ${item.produit_id} non trouvé, mouvement ignoré`);
      continue;
    }

    const stockActuel = produit.stock || produit.stock_actuel || 0;
    const quantiteSortie = -Math.abs(quantite); // Toujours négatif pour une sortie
    const nouveauStock = stockActuel + quantiteSortie;

    // Validation : empêcher les stocks négatifs
    if (nouveauStock < 0) {
      throw new Error(
        `Stock insuffisant pour ${produit.nom}. Stock actuel: ${stockActuel}, Quantité demandée: ${quantite}`
      );
    }

    console.log(`  📊 ${produit.nom}: ${stockActuel} → ${nouveauStock} (${quantiteSortie})`);

    // Créer le mouvement de stock
    await tx.mouvementStock.create({
      data: {
        produit_id: item.produit_id,
        produit_nom: produit.nom,
        type: 'sortie',
        type_mouvement: 'Sortie',
        quantite: quantiteSortie,
        date: new Date(),
        date_mouvement: new Date(),
        motif: 'Vente',
        origine: `Facture ${factureNumero}`,
        prix_unitaire: item.prix_unitaire_ht || 0,
        valeur_totale: quantiteSortie * (item.prix_unitaire_ht || 0),
        stock_apres: nouveauStock,
        notes: `Vente facturée - ${factureNumero}`,
        created_by: userId,
      },
    });

    // Mettre à jour le stock du produit
    await tx.produit.update({
      where: { id: item.produit_id },
      data: {
        stock: nouveauStock,
        stock_actuel: nouveauStock,
      },
    });
  }

  console.log(`✅ Mouvements de stock créés pour la facture ${factureNumero}`);
}

type RouteParams = {
  params: Promise<{
    id: string;
  }>;
};

// POST /api/devis/[id]/convert - Convertir un devis en facture
export const POST = withCsrfProtection(async (
  request: NextRequest,
  { params }: RouteParams
) => {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    // Récupérer le devis
    const devis = await prisma.devis.findFirst({
      where: {
        id,
        created_by: session.user.id,
      },
    });

    if (!devis) {
      return NextResponse.json(
        { error: 'Devis non trouvé' },
        { status: 404 }
      );
    }

    // Vérifier que le devis n'est pas déjà converti
    if (devis.statut === 'Converti' || devis.facture_id) {
      return NextResponse.json(
        { error: 'Ce devis a déjà été converti en facture' },
        { status: 400 }
      );
    }

    // Validation de la date d'échéance
    if (!body.date_echeance) {
      return NextResponse.json(
        { error: "La date d'échéance est requise" },
        { status: 400 }
      );
    }

    // Générer le numéro de facture
    const numeroFacture = await generateFactureNumero();

    // Utiliser une transaction pour garantir la cohérence
    const result = await prisma.$transaction(async (tx) => {
      // Créer la facture
      const facture = await tx.facture.create({
        data: {
          numero: numeroFacture,
          client_id: devis.client_id,
          date_emission: new Date(),
          date_echeance: new Date(body.date_echeance),
          montant_total: devis.montant_total,
          montant_paye: 0,
          statut: 'Non payée',
          notes: devis.notes,
          items: devis.items,
          created_by: session.user.id,
        },
      });

      // Créer les mouvements de stock pour chaque produit de la facture
      await createStockMovementsFromFacture(tx, numeroFacture, devis.items, session.user.id);

      // Mettre à jour le devis
      const devisUpdated = await tx.devis.update({
        where: { id },
        data: {
          statut: 'Converti',
          facture_id: facture.id,
        },
      });

      return { facture, devisUpdated };
    });

    console.log(`✅ Devis ${devis.numero} converti en facture ${numeroFacture}`);

    return NextResponse.json({
      success: true,
      message: `Devis ${devis.numero} converti en facture ${result.facture.numero} avec succès`,
      facture: result.facture,
      devis: result.devisUpdated,
    }, { status: 201 });

  } catch (error: any) {
    console.error('Erreur lors de la conversion du devis:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la conversion du devis', details: error.message },
      { status: 500 }
    );
  }
});
