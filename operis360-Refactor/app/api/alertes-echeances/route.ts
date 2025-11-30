import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/alertes-echeances - Liste toutes les alertes d'échéance
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const statut = searchParams.get('statut');
    const type = searchParams.get('type');

    const where: any = {
      created_by: { in: [session.user.id, session.user.email] },
    };

    if (statut) where.statut = statut;
    if (type) where.type = type;

    const data = await prisma.alerteEcheance.findMany({
      where,
      orderBy: [
        { statut: 'asc' },
        { date_echeance: 'asc' },
      ],
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching alertes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch alertes', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/alertes-echeances - Créer une nouvelle alerte
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    const data = await prisma.alerteEcheance.create({
      data: {
        type: body.type,
        reference_id: body.reference_id || null,
        titre: body.titre,
        description: body.description || null,
        montant: body.montant || null,
        date_echeance: new Date(body.date_echeance),
        jours_avant: body.jours_avant || 7,
        statut: body.statut || 'Active',
        priorite: body.priorite || 'Normale',
        created_by: session.user.id,
      },
    });

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error('Error creating alerte:', error);
    return NextResponse.json(
      { error: 'Failed to create alerte', details: error.message },
      { status: 500 }
    );
  }
}

