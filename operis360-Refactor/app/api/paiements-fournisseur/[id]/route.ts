import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/paiements-fournisseur/[id] - Récupérer un paiementFournisseur par ID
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

    const data = await prisma.paiementFournisseur.findUnique({
      where: { id },
    });

    if (!data) {
      return NextResponse.json({ error: 'paiementFournisseur not found' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching paiementFournisseur:', error);
    return NextResponse.json(
      { error: 'Failed to fetch paiementFournisseur', details: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/paiements-fournisseur/[id] - Mettre à jour un paiementFournisseur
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

    const data = await prisma.paiementFournisseur.update({
      where: { id },
      data: {
        achat_id: body.achat_id || null,
        montant: body.montant || null,
        date_paiement: body.date_paiement,
        mode_paiement: body.mode_paiement || null,
        reference: body.reference || null,
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error updating paiementFournisseur:', error);
    return NextResponse.json(
      { error: 'Failed to update paiementFournisseur', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/paiements-fournisseur/[id] - Supprimer un paiementFournisseur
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

    await prisma.paiementFournisseur.delete({
      where: { id },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error('Error deleting paiementFournisseur:', error);
    return NextResponse.json(
      { error: 'Failed to delete paiementFournisseur', details: error.message },
      { status: 500 }
    );
  }
}
