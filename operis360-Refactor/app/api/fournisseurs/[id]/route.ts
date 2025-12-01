import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/fournisseurs/[id] - Récupérer un fournisseur par ID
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
    const data = await prisma.fournisseur.findUnique({
      where: { id },
    });

    if (!data) {
      return NextResponse.json({ error: 'fournisseur not found' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching fournisseur:', error);
    return NextResponse.json(
      { error: 'Failed to fetch fournisseur', details: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/fournisseurs/[id] - Mettre à jour un fournisseur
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

    const data = await prisma.fournisseur.update({
      where: { id },
      data: {
        nom: body.nom || null,
        email: body.email || null,
        telephone: body.telephone || null,
        adresse: body.adresse || null,
        // Nouveaux champs Phase 1
        ville: body.ville !== undefined ? body.ville : undefined,
        pays: body.pays !== undefined ? body.pays : undefined,
        rccm: body.rccm !== undefined ? body.rccm : undefined,
        ifu: body.ifu !== undefined ? body.ifu : undefined,
        site_web: body.site_web !== undefined ? body.site_web : undefined,
        notes: body.notes !== undefined ? body.notes : undefined,
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error updating fournisseur:', error);
    return NextResponse.json(
      { error: 'Failed to update fournisseur', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/fournisseurs/[id] - Supprimer un fournisseur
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
    await prisma.fournisseur.delete({
      where: { id },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error('Error deleting fournisseur:', error);
    return NextResponse.json(
      { error: 'Failed to delete fournisseur', details: error.message },
      { status: 500 }
    );
  }
}
