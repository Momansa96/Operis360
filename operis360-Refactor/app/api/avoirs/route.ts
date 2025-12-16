import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';
import { withCsrfProtection } from '@/lib/csrf-middleware';

// GET /api/avoirs - Liste tous les avoirs
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const created_by = session.user.id;
    const search = searchParams.get('search');

    const where: any = { created_by };
    if (search) {
      where.OR = [
        { numero: { contains: search, mode: 'insensitive' } },
        { motif: { contains: search, mode: 'insensitive' } },
      ];
    }

    const avoirs = await prisma.avoir.findMany({
      where,
      include: {
        facture: {
          select: {
            numero: true,
          },
        },
        client: {
          select: {
            nom: true,
          },
        },
      },
      orderBy: { created_date: 'desc' },
    });

    return NextResponse.json(avoirs);
  } catch (error: any) {
    console.error('Error fetching avoirs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch avoirs', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/avoirs - Créer un nouvel avoir
export const POST = withCsrfProtection(async (request: NextRequest) => {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { facture_id, montant_total, motif, items, notes } = body;

    if (!facture_id || !montant_total || !items) {
      return NextResponse.json(
        { error: 'Facture ID, montant et articles requis' },
        { status: 400 }
      );
    }

    // Vérifier que la facture existe et appartient à l'utilisateur
    const facture = await prisma.facture.findFirst({
      where: {
        id: facture_id,
        created_by: session.user.id,
      },
    });

    if (!facture) {
      return NextResponse.json(
        { error: 'Facture non trouvée' },
        { status: 404 }
      );
    }

    // Générer le numéro d'avoir
    const lastAvoir = await prisma.avoir.findFirst({
      where: { created_by: session.user.id },
      orderBy: { created_date: 'desc' },
    });

    const currentYear = new Date().getFullYear();
    let numeroAvoir: string;

    if (lastAvoir && lastAvoir.numero.includes(`AV-${currentYear}-`)) {
      const lastNumber = parseInt(lastAvoir.numero.split('-')[2]);
      numeroAvoir = `AV-${currentYear}-${String(lastNumber + 1).padStart(4, '0')}`;
    } else {
      numeroAvoir = `AV-${currentYear}-0001`;
    }

    // Créer l'avoir
    const avoir = await prisma.avoir.create({
      data: {
        numero: numeroAvoir,
        facture_id,
        client_id: facture.client_id,
        montant_total: parseFloat(montant_total),
        motif: motif || null,
        items: typeof items === 'string' ? items : JSON.stringify(items),
        notes: notes || null,
        statut: 'Émis',
        created_by: session.user.id,
      },
      include: {
        facture: {
          select: {
            numero: true,
          },
        },
        client: {
          select: {
            nom: true,
          },
        },
      },
    });

    return NextResponse.json(avoir, { status: 201 });
  } catch (error: any) {
    console.error('Error creating avoir:', error);
    return NextResponse.json(
      { error: 'Failed to create avoir', details: error.message },
      { status: 500 }
    );
  }
});
