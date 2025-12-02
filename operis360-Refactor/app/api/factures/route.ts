import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { withCsrfProtection } from '@/lib/csrf-middleware';
import { calculateFactureStatut } from '@/lib/facture-utils';

// GET /api/factures - Liste tous les factures
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const created_by = searchParams.get('created_by') || session.user.id;

    const where: any = {};
    if (created_by) where.created_by = created_by;

    const data = await prisma.facture.findMany({
      where,
      orderBy: { created_date: 'desc' },
      include: {
        paiements: {
          orderBy: { date_paiement: 'desc' },
          take: 1, // Dernier paiement seulement
        },
        devis: {
          select: {
            id: true,
            numero: true,
          },
        },
      },
    });

    // Recalculer les statuts pour chaque facture
    const facturesWithStatut = data.map((facture) => {
      const statut = calculateFactureStatut({
        montant_total: facture.montant_total,
        montant_paye: facture.montant_paye || 0,
        date_echeance: facture.date_echeance,
      });

      return {
        ...facture,
        statut, // Statut recalculé
        montant_restant: facture.montant_total - (facture.montant_paye || 0),
      };
    });

    return NextResponse.json(facturesWithStatut);
  } catch (error: any) {
    console.error('Error fetching factures:', error);
    return NextResponse.json(
      { error: 'Failed to fetch factures', details: error.message },
      { status: 500 }
    );
  }
}

// Fonction pour générer un numéro de facture unique
async function generateFactureNumero(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `FAC-${year}-`;

  // Récupérer la dernière facture de l'année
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
    // Extraire le numéro de la dernière facture
    const lastNumber = parseInt(lastFacture.numero.split('-')[2]) || 0;
    nextNumber = lastNumber + 1;
  }

  // Formater avec des zéros (ex: FAC-2025-0001)
  return `${prefix}${nextNumber.toString().padStart(4, '0')}`;
}

// POST /api/factures - Créer un nouveau facture
export const POST = withCsrfProtection(async (request: NextRequest) => {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Générer automatiquement le numéro de facture si non fourni
    let numero = body.numero;
    if (!numero) {
      numero = await generateFactureNumero();
    }

    // Convertir items/lignes en JSON string si c'est un objet/array
    let itemsStr = body.items || body.lignes;
    if (typeof itemsStr === 'object') {
      itemsStr = JSON.stringify(itemsStr);
    }
    // Si items/lignes n'est pas fourni, créer un tableau vide
    if (!itemsStr) {
      itemsStr = '[]';
    }

    const data = await prisma.facture.create({
      data: {
        numero: numero,
        client_id: body.client_id,
        date_emission: new Date(body.date_emission),
        date_echeance: body.date_echeance ? new Date(body.date_echeance) : null,
        montant_total: parseFloat(body.montant_total) || 0,
        montant_paye: 0, // Toujours 0 à la création
        statut: 'Non payée', // Par défaut toujours "Non payée"
        notes: body.notes || null,
        items: itemsStr,
        created_by: session.user.id,
      },
    });

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error('Error creating facture:', error);
    return NextResponse.json(
      { error: 'Failed to create facture', details: error.message },
      { status: 500 }
    );
  }
});
