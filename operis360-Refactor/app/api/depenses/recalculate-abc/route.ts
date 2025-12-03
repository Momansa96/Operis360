import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

/**
 * POST /api/depenses/recalculate-abc
 * Recalcule la classification ABC pour toutes les dépenses de l'utilisateur
 */
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non autorisé' }, { status: 401 });
    }

    // Récupérer toutes les dépenses de l'utilisateur
    const depenses = await prisma.depense.findMany({
      where: { created_by: session.user.id },
      orderBy: { montant: 'desc' }, // Tri par montant décroissant
    });

    if (depenses.length === 0) {
      return NextResponse.json({ message: 'Aucune dépense à classifier', count: 0 });
    }

    // Calculer le total
    const total = depenses.reduce((sum, d) => sum + d.montant, 0);

    // Calculer la classification pour chaque dépense
    let cumulative = 0;
    const updates = [];

    for (const depense of depenses) {
      cumulative += depense.montant;
      const percentage = (cumulative / total) * 100;

      let classification: 'A' | 'B' | 'C';
      if (percentage <= 80) {
        classification = 'A';
      } else if (percentage <= 95) {
        classification = 'B';
      } else {
        classification = 'C';
      }

      // Ajouter à la liste des mises à jour
      updates.push(
        prisma.depense.update({
          where: { id: depense.id },
          data: { classification_abc: classification },
        })
      );
    }

    // Exécuter toutes les mises à jour en parallèle
    await prisma.$transaction(updates);

    return NextResponse.json({
      success: true,
      message: 'Classifications ABC recalculées avec succès',
      count: depenses.length,
    });
  } catch (error: any) {
    console.error('Error recalculating ABC:', error);
    return NextResponse.json(
      { error: 'Failed to recalculate ABC', details: error.message },
      { status: 500 }
    );
  }
}