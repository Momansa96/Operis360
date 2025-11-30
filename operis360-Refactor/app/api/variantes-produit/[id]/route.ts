import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/variantes-produit/[id] - Récupérer une variante
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const data = await prisma.varianteProduit.findUnique({
      where: { id },
      include: {
        produit: true,
      },
    });

    if (!data) {
      return NextResponse.json({ error: 'Variante not found' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching variante:', error);
    return NextResponse.json(
      { error: 'Failed to fetch variante', details: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/variantes-produit/[id] - Mettre à jour une variante
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    const data = await prisma.varianteProduit.update({
      where: { id },
      data: {
        nom: body.nom,
        sku: body.sku || null,
        code_barres: body.code_barres || null,
        prix_vente: body.prix_vente || null,
        prix_achat: body.prix_achat || null,
        stock: body.stock ?? 0,
        stock_minimum: body.stock_minimum ?? 5,
        attributs: body.attributs || null,
        actif: body.actif !== undefined ? body.actif : true,
      },
      include: {
        produit: true,
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error updating variante:', error);
    return NextResponse.json(
      { error: 'Failed to update variante', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/variantes-produit/[id] - Supprimer une variante
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    await prisma.varianteProduit.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting variante:', error);
    return NextResponse.json(
      { error: 'Failed to delete variante', details: error.message },
      { status: 500 }
    );
  }
}
