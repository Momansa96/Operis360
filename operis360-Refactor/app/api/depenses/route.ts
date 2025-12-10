import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// Fonction utilitaire pour calculer le statut de paiement
function calculateStatutPaiement(depense: any): string {
  const montantPaye = depense.paiements?.reduce((sum: number, p: any) => sum + p.montant, 0) || 0;
  const montantTotal = depense.montant;

  if (montantPaye >= montantTotal) {
    return "Payé";
  } else if (montantPaye > 0) {
    return "Partiellement payé";
  } else {
    // Vérifier si en retard
    if (depense.date_echeance && new Date(depense.date_echeance) < new Date()) {
      return "En retard";
    } else {
      return "Non payé";
    }
  }
}

// GET /api/depenses - Liste tous les depenses
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    // Sécurité : seuls les admins peuvent filtrer par created_by
    const requestedUserId = searchParams.get('created_by');
    const created_by = (session.user.role === 'admin' && requestedUserId) 
      ? requestedUserId 
      : session.user.id;

    const where: any = {};
    if (created_by) where.created_by = created_by;

    const data = await prisma.depense.findMany({
      where,
      orderBy: { created_date: 'desc' },
      include: {
        paiements: {
          orderBy: { date_paiement: 'desc' }
        }
      }
    });

    // Recalculer le statut pour chaque dépense
    const dataWithCorrectStatus = data.map(depense => ({
      ...depense,
      statut_paiement: calculateStatutPaiement(depense)
    }));

    return NextResponse.json(dataWithCorrectStatus);
  } catch (error: any) {
    console.error('Error fetching depenses:', error);
    return NextResponse.json(
      { error: 'Failed to fetch depenses', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/depenses - Créer un nouveau depense
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    const data = await prisma.depense.create({
      data: {
        designation: body.designation,
        fournisseur: body.fournisseur,
        quantite: parseFloat(body.quantite),
        prix_unitaire: parseFloat(body.prix_unitaire),
        montant: parseFloat(body.montant),
        categorie: body.categorie || null,
        classification_abc: body.classification_abc || null,
        date: new Date(body.date),
        mode_paiement: body.mode_paiement || null,
        notes: body.notes || null,
        created_by: session.user.id,
      },
    });

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error('Error creating depense:', error);
    return NextResponse.json(
      { error: 'Failed to create depense', details: error.message },
      { status: 500 }
    );
  }
}
