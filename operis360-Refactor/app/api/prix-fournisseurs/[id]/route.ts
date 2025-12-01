import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/prix-fournisseurs/[id] - Récupérer un prix fournisseur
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

    const data = await prisma.prixFournisseur.findUnique({
      where: { id },
      include: {
        produit: true,
        fournisseur: true,
      },
    });

    if (!data) {
      return NextResponse.json({ error: 'Prix fournisseur not found' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching prix fournisseur:', error);
    return NextResponse.json(
      { error: 'Failed to fetch prix fournisseur', details: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/prix-fournisseurs/[id] - Mettre à jour un prix fournisseur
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

    const data = await prisma.prixFournisseur.update({
      where: { id },
      data: {
        prix_unitaire: body.prix_unitaire,
        devise: body.devise || 'FCFA',
        quantite_min: body.quantite_min || 1,
        delai_livraison: body.delai_livraison || null,
        date_validite: body.date_validite ? new Date(body.date_validite) : null,
        notes: body.notes || null,
        est_actif: body.est_actif !== undefined ? body.est_actif : true,
      },
      include: {
        produit: true,
        fournisseur: true,
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error updating prix fournisseur:', error);
    return NextResponse.json(
      { error: 'Failed to update prix fournisseur', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/prix-fournisseurs/[id] - Supprimer un prix fournisseur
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

    await prisma.prixFournisseur.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting prix fournisseur:', error);
    return NextResponse.json(
      { error: 'Failed to delete prix fournisseur', details: error.message },
      { status: 500 }
    );
  }
}
