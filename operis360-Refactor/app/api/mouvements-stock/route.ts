import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/mouvements-stock - Liste tous les mouvements-stock
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    // Sécurité : seuls les admins peuvent filtrer par created_by
    const requestedUserId = searchParams.get('created_by');
    const created_by = (session.user.role === 'admin' && requestedUserId) 
      ? requestedUserId 
      : session.user.id;

    const where: any = {};
    if (created_by) where.created_by = created_by;

    const data = await prisma.mouvementStock.findMany({
      where,
      orderBy: { created_date: 'desc' },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching mouvements-stock:', error);
    return NextResponse.json(
      { error: 'Failed to fetch mouvements-stock', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/mouvements-stock - Créer un nouveau mouvementStock
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    console.log('📦 Création mouvement stock:', body);

    // Validation du produit
    if (!body.produit_id) {
      return NextResponse.json(
        { error: 'Le produit_id est requis' },
        { status: 400 }
      );
    }

    // Déterminer le type en minuscule pour la base de données
    const typeMouvement = body.type_mouvement || body.type || 'Entrée';
    const type = typeMouvement.toLowerCase() === 'sortie' ? 'sortie' : 'entree';

    // Préparer la date
    const dateValue = body.date_mouvement || body.date || new Date();
    const dateObject = typeof dateValue === 'string' ? new Date(dateValue) : dateValue;

    // Normaliser la quantité selon le type de mouvement
    // Pour garantir la cohérence, on s'assure que :
    // - Les entrées sont toujours positives
    // - Les sorties sont toujours négatives
    let quantiteMouvement = parseFloat(body.quantite) || 0;

    if (type === 'sortie') {
      // Pour les sorties, s'assurer que la quantité est négative
      quantiteMouvement = -Math.abs(quantiteMouvement);
    } else if (type === 'entree') {
      // Pour les entrées, s'assurer que la quantité est positive
      quantiteMouvement = Math.abs(quantiteMouvement);
    }
    // Pour ajustement/inventaire, on garde la quantité telle quelle (peut être + ou -)

    // Utiliser une transaction pour garantir la cohérence
    const result = await prisma.$transaction(async (tx) => {
      // Récupérer le produit
      const produit = await tx.produit.findUnique({
        where: { id: body.produit_id },
      });

      if (!produit) {
        throw new Error('Produit non trouvé');
      }

      const stockActuel = produit.stock || produit.stock_actuel || 0;
      const nouveauStock = stockActuel + quantiteMouvement;

      // Validation : empêcher les stocks négatifs
      if (nouveauStock < 0) {
        throw new Error(
          `Stock insuffisant pour ${produit.nom}. Stock actuel: ${stockActuel}, Quantité demandée: ${Math.abs(quantiteMouvement)}`
        );
      }

      console.log(`📊 Mise à jour stock produit ${produit.nom}:`);
      console.log(`   Type de mouvement: ${typeMouvement} (${type})`);
      console.log(`   Stock avant: ${stockActuel}`);
      console.log(`   Quantité mouvement: ${quantiteMouvement > 0 ? '+' : ''}${quantiteMouvement}`);
      console.log(`   Stock après: ${nouveauStock}`);

      // Créer le mouvement de stock
      const mouvement = await tx.mouvementStock.create({
        data: {
          produit_id: body.produit_id,
          produit_nom: produit.nom,
          type: type,
          type_mouvement: typeMouvement,
          quantite: quantiteMouvement,
          date: dateObject,
          date_mouvement: dateObject,
          motif: body.motif || null,
          origine: body.origine || null,
          prix_unitaire: body.prix_unitaire || null,
          valeur_totale: body.valeur_totale || (quantiteMouvement * (body.prix_unitaire || 0)),
          stock_apres: nouveauStock,
          notes: body.notes || null,
          created_by: session.user.id,
        },
      });

      // Mettre à jour le stock du produit
      await tx.produit.update({
        where: { id: body.produit_id },
        data: {
          stock: nouveauStock,
          stock_actuel: nouveauStock,
        },
      });

      return mouvement;
    });

    console.log('✅ Mouvement de stock créé avec succès');
    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error('❌ Error creating mouvementStock:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create mouvementStock', details: error.message },
      { status: 500 }
    );
  }
}
