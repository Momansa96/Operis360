import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { withCsrfProtection } from '@/lib/csrf-middleware';

// GET /api/factures/[id] - Récupérer un facture par ID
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

    const data = await prisma.facture.findUnique({
      where: { id },
    });

    if (!data) {
      return NextResponse.json({ error: 'facture not found' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching facture:', error);
    return NextResponse.json(
      { error: 'Failed to fetch facture', details: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/factures/[id] - Mettre à jour un facture
export const PUT = withCsrfProtection(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const body = await request.json();

    // Ne mettre à jour que les champs fournis
    const updateData: any = {};
    if (body.numero !== undefined) updateData.numero = body.numero;
    if (body.client_id !== undefined) updateData.client_id = body.client_id;
    if (body.date_emission !== undefined) updateData.date_emission = body.date_emission;
    if (body.date_echeance !== undefined) updateData.date_echeance = body.date_echeance;
    if (body.montant_total !== undefined) updateData.montant_total = body.montant_total;
    if (body.montant_paye !== undefined) updateData.montant_paye = body.montant_paye;
    if (body.statut !== undefined) updateData.statut = body.statut;
    if (body.notes !== undefined) updateData.notes = body.notes;
    if (body.items !== undefined) updateData.items = body.items;

    const data = await prisma.facture.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error updating facture:', error);
    return NextResponse.json(
      { error: 'Failed to update facture', details: error.message },
      { status: 500 }
    );
  }
});

// DELETE /api/factures/[id] - Supprimer un facture
export const DELETE = withCsrfProtection(async (
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) => {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    await prisma.facture.delete({
      where: { id },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error('Error deleting facture:', error);
    return NextResponse.json(
      { error: 'Failed to delete facture', details: error.message },
      { status: 500 }
    );
  }
});
