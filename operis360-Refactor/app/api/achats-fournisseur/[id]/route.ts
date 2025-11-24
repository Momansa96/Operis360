import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/achats-fournisseur/[id] - Récupérer un achatFournisseur par ID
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

    const data = await prisma.achatFournisseur.findUnique({
      where: { id },
    });

    if (!data) {
      return NextResponse.json({ error: 'achatFournisseur not found' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching achatFournisseur:', error);
    return NextResponse.json(
      { error: 'Failed to fetch achatFournisseur', details: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/achats-fournisseur/[id] - Mettre à jour un achatFournisseur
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

    const data = await prisma.achatFournisseur.update({
      where: { id },
      data: {
        fournisseur_id: body.fournisseur_id || null,
        numero: body.numero || null,
        date_achat: body.date_achat,
        montant_total: body.montant_total || null,
        statut: body.statut || null,
        items: body.items,
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error updating achatFournisseur:', error);
    return NextResponse.json(
      { error: 'Failed to update achatFournisseur', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/achats-fournisseur/[id] - Supprimer un achatFournisseur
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

    await prisma.achatFournisseur.delete({
      where: { id },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error('Error deleting achatFournisseur:', error);
    return NextResponse.json(
      { error: 'Failed to delete achatFournisseur', details: error.message },
      { status: 500 }
    );
  }
}
