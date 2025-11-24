import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/devis/[id] - Récupérer un devis par ID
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

    const data = await prisma.devis.findUnique({
      where: { id },
    });

    if (!data) {
      return NextResponse.json({ error: 'devis not found' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching devis:', error);
    return NextResponse.json(
      { error: 'Failed to fetch devis', details: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/devis/[id] - Mettre à jour un devis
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

    const data = await prisma.devis.update({
      where: { id },
      data: {
        numero: body.numero || null,
        client_id: body.client_id || null,
        date_emission: body.date_emission,
        date_validite: body.date_validite,
        montant_total: body.montant_total || null,
        statut: body.statut || null,
        notes: body.notes || null,
        items: body.items,
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error updating devis:', error);
    return NextResponse.json(
      { error: 'Failed to update devis', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/devis/[id] - Supprimer un devis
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

    await prisma.devis.delete({
      where: { id },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error('Error deleting devis:', error);
    return NextResponse.json(
      { error: 'Failed to delete devis', details: error.message },
      { status: 500 }
    );
  }
}
