import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/prix-fournisseurs - Liste tous les prix fournisseurs
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const produit_id = searchParams.get('produit_id');
    const fournisseur_id = searchParams.get('fournisseur_id');

    const where: any = {
      created_by: { in: [session.user.id, session.user.email] },
    };

    if (produit_id) {
      where.produit_id = produit_id;
    }

    if (fournisseur_id) {
      where.fournisseur_id = fournisseur_id;
    }

    const data = await prisma.prixFournisseur.findMany({
      where,
      orderBy: { prix_unitaire: 'asc' },
      include: {
        produit: true,
        fournisseur: true,
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching prix fournisseurs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch prix fournisseurs', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/prix-fournisseurs - Créer un nouveau prix fournisseur
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    if (!body.produit_id || !body.fournisseur_id || !body.prix_unitaire) {
      return NextResponse.json(
        { error: 'produit_id, fournisseur_id et prix_unitaire sont requis' },
        { status: 400 }
      );
    }

    // Vérifier si une entrée existe déjà pour ce produit/fournisseur
    const existing = await prisma.prixFournisseur.findUnique({
      where: {
        produit_id_fournisseur_id: {
          produit_id: body.produit_id,
          fournisseur_id: body.fournisseur_id,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'Un prix existe déjà pour ce produit et ce fournisseur' },
        { status: 400 }
      );
    }

    const data = await prisma.prixFournisseur.create({
      data: {
        produit_id: body.produit_id,
        fournisseur_id: body.fournisseur_id,
        prix_unitaire: body.prix_unitaire,
        devise: body.devise || 'FCFA',
        quantite_min: body.quantite_min || 1,
        delai_livraison: body.delai_livraison || null,
        date_validite: body.date_validite ? new Date(body.date_validite) : null,
        notes: body.notes || null,
        est_actif: body.est_actif !== undefined ? body.est_actif : true,
        created_by: session.user.id,
      },
      include: {
        produit: true,
        fournisseur: true,
      },
    });

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error('Error creating prix fournisseur:', error);
    return NextResponse.json(
      { error: 'Failed to create prix fournisseur', details: error.message },
      { status: 500 }
    );
  }
}
