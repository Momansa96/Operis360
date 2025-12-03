import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/emprunts/[id] - Récupérer un emprunt par ID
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

    const data = await prisma.emprunt.findUnique({
      where: { id },
    });

    if (!data) {
      return NextResponse.json({ error: 'emprunt not found' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching emprunt:', error);
    return NextResponse.json(
      { error: 'Failed to fetch emprunt', details: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/emprunts/[id] - Mettre à jour un emprunt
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

    // Construire l'objet de mise à jour uniquement avec les champs fournis
    const updateData: any = {};

    if (body.libelle !== undefined) updateData.libelle = body.libelle;
    if (body.preteur !== undefined) updateData.preteur = body.preteur || null;
    if (body.montant_initial !== undefined) updateData.montant_initial = parseFloat(body.montant_initial);
    if (body.montant_restant !== undefined) updateData.montant_restant = parseFloat(body.montant_restant);
    if (body.montant_rembourse !== undefined) updateData.montant_rembourse = parseFloat(body.montant_rembourse);
    if (body.taux_interet !== undefined) updateData.taux_interet = body.taux_interet ? parseFloat(body.taux_interet) : null;
    if (body.duree_mois !== undefined) updateData.duree_mois = body.duree_mois ? parseInt(body.duree_mois) : null;
    if (body.date_debut !== undefined) updateData.date_debut = new Date(body.date_debut);
    if (body.statut !== undefined) updateData.statut = body.statut;

    // Gérer les paiements (JSON stringifié)
    if (body.paiements !== undefined) {
      updateData.paiements = typeof body.paiements === 'string'
        ? body.paiements
        : JSON.stringify(body.paiements);
    }

    const data = await prisma.emprunt.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error updating emprunt:', error);
    return NextResponse.json(
      { error: 'Failed to update emprunt', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/emprunts/[id] - Supprimer un emprunt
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

    await prisma.emprunt.delete({
      where: { id },
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error: any) {
    console.error('Error deleting emprunt:', error);
    return NextResponse.json(
      { error: 'Failed to delete emprunt', details: error.message },
      { status: 500 }
    );
  }
}
