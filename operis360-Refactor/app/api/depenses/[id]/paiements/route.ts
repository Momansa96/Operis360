import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// Fonction utilitaire pour recalculer le statut de paiement
async function updateStatutPaiement(depenseId: string) {
  const depense = await prisma.depense.findUnique({
    where: { id: depenseId },
    include: { paiements: true }
  });

  if (!depense) return;

  const montantPaye = depense.paiements.reduce((sum, p) => sum + p.montant, 0);
  const montantTotal = depense.montant;

  let statut: string;
  if (montantPaye >= montantTotal) {
    statut = "Payé";
  } else if (montantPaye > 0) {
    statut = "Partiellement payé";
  } else {
    // Vérifier si en retard
    if (depense.date_echeance && new Date(depense.date_echeance) < new Date()) {
      statut = "En retard";
    } else {
      statut = "Non payé";
    }
  }

  await prisma.depense.update({
    where: { id: depenseId },
    data: { statut_paiement: statut }
  });
}

// GET /api/depenses/[id]/paiements - Liste les paiements d'une dépense
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const depense = await prisma.depense.findUnique({
      where: { id },
      include: {
        paiements: {
          orderBy: { date_paiement: 'desc' }
        }
      }
    });

    if (!depense) {
      return NextResponse.json({ error: 'Dépense non trouvée' }, { status: 404 });
    }

    // Vérifier que l'utilisateur a le droit de voir cette dépense
    if (depense.created_by !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json(depense.paiements);
  } catch (error: any) {
    console.error('Error fetching paiements:', error);
    return NextResponse.json(
      { error: 'Failed to fetch paiements', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/depenses/[id]/paiements - Ajouter un paiement
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Vérifier que la dépense existe et appartient à l'utilisateur
    const depense = await prisma.depense.findUnique({
      where: { id },
      include: { paiements: true }
    });

    if (!depense) {
      return NextResponse.json({ error: 'Dépense non trouvée' }, { status: 404 });
    }

    if (depense.created_by !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Vérifier que le montant du paiement ne dépasse pas le reste à payer
    const montantPaye = depense.paiements.reduce((sum, p) => sum + p.montant, 0);
    const resteAPayer = depense.montant - montantPaye;

    if (parseFloat(body.montant) > resteAPayer) {
      return NextResponse.json(
        { error: `Le montant du paiement (${body.montant}) dépasse le reste à payer (${resteAPayer})` },
        { status: 400 }
      );
    }

    // Créer le paiement et mettre à jour le statut dans une transaction
    const result = await prisma.$transaction(async (tx) => {
      // Créer le paiement
      const paiement = await tx.paiementDepense.create({
        data: {
          depense_id: id,
          montant: parseFloat(body.montant),
          date_paiement: body.date_paiement ? new Date(body.date_paiement) : new Date(),
          mode_paiement: body.mode_paiement,
          reference: body.reference || null,
          notes: body.notes || null,
          created_by: session.user.id,
        }
      });

      // Recalculer et mettre à jour le statut
      await updateStatutPaiement(id);

      // Récupérer la dépense mise à jour
      const depenseUpdated = await tx.depense.findUnique({
        where: { id },
        include: {
          paiements: {
            orderBy: { date_paiement: 'desc' }
          }
        }
      });

      return { paiement, depense: depenseUpdated };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error: any) {
    console.error('Error creating paiement:', error);
    return NextResponse.json(
      { error: 'Failed to create paiement', details: error.message },
      { status: 500 }
    );
  }
}
