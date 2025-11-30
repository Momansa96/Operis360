import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/variantes-produit - Liste toutes les variantes
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const produit_id = searchParams.get('produit_id');

    const where: any = {
      created_by: { in: [session.user.id, session.user.email] },
    };

    if (produit_id) {
      where.produit_id = produit_id;
    }

    const data = await prisma.varianteProduit.findMany({
      where,
      orderBy: { created_date: 'desc' },
      include: {
        produit: true,
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching variantes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch variantes', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/variantes-produit - Créer une nouvelle variante
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    if (!body.produit_id || !body.nom) {
      return NextResponse.json(
        { error: 'produit_id et nom sont requis' },
        { status: 400 }
      );
    }

    const data = await prisma.varianteProduit.create({
      data: {
        produit_id: body.produit_id,
        nom: body.nom,
        sku: body.sku || null,
        code_barres: body.code_barres || null,
        prix_vente: body.prix_vente || null,
        prix_achat: body.prix_achat || null,
        stock: body.stock || 0,
        stock_minimum: body.stock_minimum ?? 5,
        attributs: body.attributs || null,
        actif: body.actif !== undefined ? body.actif : true,
        created_by: session.user.id,
      },
      include: {
        produit: true,
      },
    });

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error('Error creating variante:', error);
    return NextResponse.json(
      { error: 'Failed to create variante', details: error.message },
      { status: 500 }
    );
  }
}
