import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/depenses/[id] - Récupérer un depense par ID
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

    const data = await prisma.depense.findUnique({
      where: { id },
    });

    if (!data) {
      return NextResponse.json({ error: 'depense not found' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching depense:', error);
    return NextResponse.json(
      { error: 'Failed to fetch depense', details: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/depenses/[id] - Mettre à jour un depense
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

    const data = await prisma.depense.update({
      where: { id },
      data: {
        designation: body.designation || body.libelle || '',
        fournisseur: body.fournisseur || '',
        quantite: body.quantite || 1,
        prix_unitaire: body.prix_unitaire || body.montant || 0,
        montant: body.montant || 0,
        categorie: body.categorie || null,
        classification_abc: body.classification_abc || null,
        date: body.date ? new Date(body.date) : new Date(),
        mode_paiement: body.mode_paiement || null,
        notes: body.notes || null,
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error updating depense:', error);
    return NextResponse.json(
      { error: 'Failed to update depense', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/depenses/[id] - Supprimer un depense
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

    await prisma.depense.delete({
      where: { id },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error('Error deleting depense:', error);
    return NextResponse.json(
      { error: 'Failed to delete depense', details: error.message },
      { status: 500 }
    );
  }
}
