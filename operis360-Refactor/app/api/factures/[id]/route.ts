import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { withCsrfProtection } from '@/lib/csrf-middleware';
import { calculateFactureStatut } from '@/lib/facture-utils';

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
      include: {
        client: true,
        paiements: {
          orderBy: { date_paiement: 'desc' },
        },
        devis: {
          select: {
            id: true,
            numero: true,
          },
        },
      },
    });

    if (!data) {
      return NextResponse.json({ error: 'facture not found' }, { status: 404 });
    }

    // Recalculer le statut
    const statut = calculateFactureStatut({
      montant_total: data.montant_total,
      montant_paye: data.montant_paye || 0,
      date_echeance: data.date_echeance,
    });

    return NextResponse.json({
      ...data,
      statut,
      montant_restant: data.montant_total - (data.montant_paye || 0),
    });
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

    // Récupérer la facture actuelle
    const factureActuelle = await prisma.facture.findUnique({
      where: { id },
    });

    if (!factureActuelle) {
      return NextResponse.json({ error: 'Facture non trouvée' }, { status: 404 });
    }

    // Bloquer la modification si la facture est payée
    if (factureActuelle.statut === 'Payée') {
      return NextResponse.json(
        { error: 'Impossible de modifier une facture déjà payée intégralement' },
        { status: 403 }
      );
    }

    // Ne mettre à jour que les champs autorisés (pas montant_paye ni statut)
    const updateData: any = {};
    if (body.client_id !== undefined) updateData.client_id = body.client_id;
    if (body.date_emission !== undefined) updateData.date_emission = new Date(body.date_emission);
    if (body.date_echeance !== undefined) updateData.date_echeance = new Date(body.date_echeance);
    if (body.montant_total !== undefined) updateData.montant_total = parseFloat(body.montant_total);
    if (body.notes !== undefined) updateData.notes = body.notes;
    if (body.items !== undefined) {
      updateData.items = typeof body.items === 'string' ? body.items : JSON.stringify(body.items);
    }

    const data = await prisma.facture.update({
      where: { id },
      data: updateData,
      include: {
        paiements: true,
        devis: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Facture mise à jour avec succès',
      facture: data,
    });
  } catch (error: any) {
    console.error('Error updating facture:', error);
    return NextResponse.json(
      { error: 'Failed to update facture', details: error.message },
      { status: 500 }
    );
  }
});

// DELETE /api/factures/[id] - Supprimer une facture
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

    // Vérifier que la facture existe
    const facture = await prisma.facture.findUnique({
      where: { id },
      include: {
        paiements: true,
        devis: true,
      },
    });

    if (!facture) {
      return NextResponse.json({ error: 'Facture non trouvée' }, { status: 404 });
    }

    // Bloquer la suppression si la facture a des paiements
    if (facture.paiements && facture.paiements.length > 0) {
      return NextResponse.json(
        { error: 'Impossible de supprimer une facture ayant des paiements enregistrés' },
        { status: 403 }
      );
    }

    // Si la facture est liée à un devis, réinitialiser le devis
    if (facture.devis) {
      await prisma.devis.update({
        where: { id: facture.devis.id },
        data: {
          statut: 'En cours',
          facture_id: null,
        },
      });
    }

    // Supprimer la facture
    await prisma.facture.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: 'Facture supprimée avec succès',
    });
  } catch (error: any) {
    console.error('Error deleting facture:', error);
    return NextResponse.json(
      { error: 'Failed to delete facture', details: error.message },
      { status: 500 }
    );
  }
});
