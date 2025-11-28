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
    const created_by = searchParams.get('created_by') || session.user.id;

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

    // Déterminer le type en minuscule pour la base de données
    const typeMouvement = body.type_mouvement || body.type || 'Entrée';
    const type = typeMouvement.toLowerCase() === 'sortie' ? 'sortie' : 'entree';

    // Préparer la date
    const dateValue = body.date_mouvement || body.date || new Date();
    const dateObject = typeof dateValue === 'string' ? new Date(dateValue) : dateValue;

    // Créer le mouvement de stock
    const mouvement = await prisma.mouvementStock.create({
      data: {
        produit_id: body.produit_id,
        produit_nom: body.produit_nom || null,
        type: type,
        type_mouvement: typeMouvement,
        quantite: body.quantite || 0,
        date: dateObject,
        date_mouvement: dateObject,
        motif: body.motif || null,
        origine: body.origine || null,
        prix_unitaire: body.prix_unitaire || null,
        valeur_totale: body.valeur_totale || null,
        stock_apres: body.stock_apres || null,
        notes: body.notes || null,
        created_by: session.user.id,
      },
    });

    // Mettre à jour le stock du produit
    if (body.produit_id) {
      const produit = await prisma.produit.findUnique({
        where: { id: body.produit_id },
      });

      if (produit) {
        const stockActuel = produit.stock || produit.stock_actuel || 0;
        const nouveauStock = stockActuel + (body.quantite || 0);

        console.log(`📊 Mise à jour stock produit ${produit.nom}:`);
        console.log(`   Stock avant: ${stockActuel}`);
        console.log(`   Mouvement: ${body.quantite > 0 ? '+' : ''}${body.quantite}`);
        console.log(`   Stock après: ${nouveauStock}`);

        await prisma.produit.update({
          where: { id: body.produit_id },
          data: {
            stock: nouveauStock,
            stock_actuel: nouveauStock,
          },
        });
      }
    }

    return NextResponse.json(mouvement, { status: 201 });
  } catch (error: any) {
    console.error('Error creating mouvementStock:', error);
    return NextResponse.json(
      { error: 'Failed to create mouvementStock', details: error.message },
      { status: 500 }
    );
  }
}
