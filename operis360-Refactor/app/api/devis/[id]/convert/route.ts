import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { withCsrfProtection } from '@/lib/csrf-middleware';

// Fonction pour générer un numéro de facture unique
async function generateFactureNumero(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `FAC-${year}-`;

  const lastFacture = await prisma.facture.findFirst({
    where: {
      numero: {
        startsWith: prefix,
      },
    },
    orderBy: {
      created_date: 'desc',
    },
  });

  let nextNumber = 1;
  if (lastFacture?.numero) {
    const lastNumber = parseInt(lastFacture.numero.split('-')[2]) || 0;
    nextNumber = lastNumber + 1;
  }

  return `${prefix}${nextNumber.toString().padStart(4, '0')}`;
}

type RouteParams = {
  params: Promise<{
    id: string;
  }>;
};

// POST /api/devis/[id]/convert - Convertir un devis en facture
export const POST = withCsrfProtection(async (
  request: NextRequest,
  { params }: RouteParams
) => {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Non authentifié' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    // Récupérer le devis
    const devis = await prisma.devis.findFirst({
      where: {
        id,
        created_by: session.user.id,
      },
    });

    if (!devis) {
      return NextResponse.json(
        { error: 'Devis non trouvé' },
        { status: 404 }
      );
    }

    // Vérifier que le devis n'est pas déjà converti
    if (devis.statut === 'Converti' || devis.facture_id) {
      return NextResponse.json(
        { error: 'Ce devis a déjà été converti en facture' },
        { status: 400 }
      );
    }

    // Validation de la date d'échéance
    if (!body.date_echeance) {
      return NextResponse.json(
        { error: "La date d'échéance est requise" },
        { status: 400 }
      );
    }

    // Générer le numéro de facture
    const numeroFacture = await generateFactureNumero();

    // Créer la facture
    const facture = await prisma.facture.create({
      data: {
        numero: numeroFacture,
        client_id: devis.client_id,
        date_emission: new Date(),
        date_echeance: new Date(body.date_echeance),
        montant_total: devis.montant_total,
        montant_paye: 0,
        statut: 'Non payée',
        notes: devis.notes,
        items: devis.items,
        created_by: session.user.id,
      },
    });

    // Mettre à jour le devis
    await prisma.devis.update({
      where: { id },
      data: {
        statut: 'Converti',
        facture_id: facture.id,
      },
    });

    return NextResponse.json({
      success: true,
      message: `Devis ${devis.numero} converti en facture ${facture.numero} avec succès`,
      facture,
      devis: {
        ...devis,
        statut: 'Converti',
        facture_id: facture.id,
      },
    }, { status: 201 });

  } catch (error: any) {
    console.error('Erreur lors de la conversion du devis:', error);
    return NextResponse.json(
      { error: 'Erreur lors de la conversion du devis', details: error.message },
      { status: 500 }
    );
  }
});
