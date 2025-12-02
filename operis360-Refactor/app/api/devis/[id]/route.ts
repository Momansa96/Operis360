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
      include: {
        facture: {
          select: {
            id: true,
            numero: true,
            statut: true,
            montant_total: true,
            montant_paye: true,
          },
        },
      },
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

    // Récupérer le devis actuel
    const devisActuel = await prisma.devis.findUnique({
      where: { id },
    });

    if (!devisActuel) {
      return NextResponse.json({ error: 'Devis non trouvé' }, { status: 404 });
    }

    // Bloquer la modification si le devis est déjà converti
    if (devisActuel.statut === 'Converti' || devisActuel.facture_id) {
      return NextResponse.json(
        { error: 'Impossible de modifier un devis déjà converti en facture' },
        { status: 403 }
      );
    }

    // Préparer les données de mise à jour (seulement les champs fournis)
    const updateData: any = {};
    if (body.client_id) updateData.client_id = body.client_id;
    if (body.date_emission) updateData.date_emission = new Date(body.date_emission);
    if (body.date_validite) updateData.date_validite = new Date(body.date_validite);
    if (body.montant_total !== undefined) updateData.montant_total = parseFloat(body.montant_total);
    if (body.notes !== undefined) updateData.notes = body.notes;
    if (body.items) updateData.items = typeof body.items === 'string' ? body.items : JSON.stringify(body.items);

    const data = await prisma.devis.update({
      where: { id },
      data: updateData,
      include: {
        facture: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Devis mis à jour avec succès',
      devis: data,
    });
  } catch (error: any) {
    console.error('Error updating devis:', error);
    return NextResponse.json(
      { error: 'Failed to update devis', details: error.message },
      { status: 500 }
    );
  }
}


// DELETE /api/devis/[id] - Supprimer un devis (uniquement si Brouillon)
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

    // Vérifier le statut du devis avant suppression
    const devis = await prisma.devis.findUnique({
      where: { id },
    });

    if (!devis) {
      return NextResponse.json({ error: 'Devis non trouvé' }, { status: 404 });
    }

    // Bloquer la suppression si le devis est converti
    if (devis.statut === 'Converti' || devis.facture_id) {
      return NextResponse.json(
        { error: 'Impossible de supprimer un devis converti en facture' },
        { status: 403 }
      );
    }

    await prisma.devis.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: 'Devis supprimé avec succès' }, { status: 200 });
  } catch (error: any) {
    console.error('Error deleting devis:', error);
    return NextResponse.json(
      { error: 'Failed to delete devis', details: error.message },
      { status: 500 }
    );
  }
}
