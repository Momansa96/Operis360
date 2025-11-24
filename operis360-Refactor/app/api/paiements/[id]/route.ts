import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/paiements/[id] - Récupérer un paiement par ID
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

    const data = await prisma.paiement.findUnique({
      where: { id },
    });

    if (!data) {
      return NextResponse.json({ error: 'paiement not found' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching paiement:', error);
    return NextResponse.json(
      { error: 'Failed to fetch paiement', details: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/paiements/[id] - Mettre à jour un paiement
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

    const data = await prisma.paiement.update({
      where: { id },
      data: {
        facture_id: body.facture_id || null,
        montant: body.montant || null,
        date_paiement: body.date_paiement,
        mode_paiement: body.mode_paiement || null,
        reference: body.reference || null,
        notes: body.notes || null,
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error updating paiement:', error);
    return NextResponse.json(
      { error: 'Failed to update paiement', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/paiements/[id] - Supprimer un paiement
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

    await prisma.paiement.delete({
      where: { id },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error('Error deleting paiement:', error);
    return NextResponse.json(
      { error: 'Failed to delete paiement', details: error.message },
      { status: 500 }
    );
  }
}
