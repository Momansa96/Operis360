import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/mouvements-stock/[id] - Récupérer un mouvementStock par ID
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

    const data = await prisma.mouvementStock.findUnique({
      where: { id },
    });

    if (!data) {
      return NextResponse.json({ error: 'mouvementStock not found' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching mouvementStock:', error);
    return NextResponse.json(
      { error: 'Failed to fetch mouvementStock', details: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/mouvements-stock/[id] - Mettre à jour un mouvementStock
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

    const data = await prisma.mouvementStock.update({
      where: { id },
      data: {
        produit_id: body.produit_id || null,
        type: body.type || null,
        quantite: body.quantite || null,
        date: body.date,
        motif: body.motif || null,
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error updating mouvementStock:', error);
    return NextResponse.json(
      { error: 'Failed to update mouvementStock', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/mouvements-stock/[id] - Supprimer un mouvementStock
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

    await prisma.mouvementStock.delete({
      where: { id },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error('Error deleting mouvementStock:', error);
    return NextResponse.json(
      { error: 'Failed to delete mouvementStock', details: error.message },
      { status: 500 }
    );
  }
}
