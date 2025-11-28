import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/paiements - Liste tous les paiements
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

    const data = await prisma.paiement.findMany({
      where,
      orderBy: { created_date: 'desc' },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching paiements:', error);
    return NextResponse.json(
      { error: 'Failed to fetch paiements', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/paiements - Créer un nouveau paiement
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    const data = await prisma.paiement.create({
      data: {
        facture_id: body.facture_id || null,
        montant: body.montant || null,
        date_paiement: body.date_paiement,
        mode_paiement: body.mode_paiement || null,
        reference: body.reference || null,
        notes: body.notes || null,
        created_by: session.user.id,
      },
    });

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error('Error creating paiement:', error);
    return NextResponse.json(
      { error: 'Failed to create paiement', details: error.message },
      { status: 500 }
    );
  }
}
