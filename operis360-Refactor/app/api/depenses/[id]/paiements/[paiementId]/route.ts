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

// DELETE /api/depenses/[id]/paiements/[paiementId] - Supprimer un paiement
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; paiementId: string }> }
) {
  try {
    const { id, paiementId } = await params;
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Vérifier que le paiement existe
    const paiement = await prisma.paiementDepense.findUnique({
      where: { id: paiementId },
      include: { depense: true }
    });

    if (!paiement) {
      return NextResponse.json({ error: 'Paiement non trouvé' }, { status: 404 });
    }

    // Vérifier que la dépense appartient à l'utilisateur
    if (paiement.depense.created_by !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Vérifier que le paiement appartient bien à cette dépense
    if (paiement.depense_id !== id) {
      return NextResponse.json({ error: 'Paiement non associé à cette dépense' }, { status: 400 });
    }

    // Supprimer le paiement et recalculer le statut dans une transaction
    const result = await prisma.$transaction(async (tx) => {
      // Supprimer le paiement
      await tx.paiementDepense.delete({
        where: { id: paiementId }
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

      return { depense: depenseUpdated };
    });

    return NextResponse.json({
      message: 'Paiement supprimé avec succès',
      ...result
    });
  } catch (error: any) {
    console.error('Error deleting paiement:', error);
    return NextResponse.json(
      { error: 'Failed to delete paiement', details: error.message },
      { status: 500 }
    );
  }
}
