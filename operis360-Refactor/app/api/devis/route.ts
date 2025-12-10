import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/devis - Liste tous les devis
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

    const data = await prisma.devis.findMany({
      where,
      orderBy: { created_date: 'desc' },
      include: {
        facture: {
          select: {
            id: true,
            numero: true,
            statut: true,
          },
        },
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching devis:', error);
    return NextResponse.json(
      { error: 'Failed to fetch devis', details: error.message },
      { status: 500 }
    );
  }
}

// Fonction pour générer un numéro de devis unique
async function generateDevisNumero(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `DEV-${year}-`;

  // Récupérer le dernier devis de l'année
  const lastDevis = await prisma.devis.findFirst({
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
  if (lastDevis?.numero) {
    // Extraire le numéro du dernier devis
    const lastNumber = parseInt(lastDevis.numero.split('-')[2]) || 0;
    nextNumber = lastNumber + 1;
  }

  // Formater avec des zéros (ex: DEV-2025-0001)
  return `${prefix}${nextNumber.toString().padStart(4, '0')}`;
}

// POST /api/devis - Créer un nouveau devis
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Générer automatiquement le numéro de devis si non fourni
    let numero = body.numero;
    if (!numero) {
      numero = await generateDevisNumero();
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

    const data = await prisma.devis.create({
      data: {
        numero: numero,
        client_id: body.client_id,
        date_emission: new Date(body.date_emission),
        date_validite: body.date_validite ? new Date(body.date_validite) : null,
        montant_total: parseFloat(body.montant_total) || 0,
        statut: 'En cours', // Par défaut toujours "En cours"
        notes: body.notes || null,
        items: itemsStr,
        created_by: session.user.id,
      },
    });

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error('Error creating devis:', error);
    return NextResponse.json(
      { error: 'Failed to create devis', details: error.message },
      { status: 500 }
    );
  }
}
