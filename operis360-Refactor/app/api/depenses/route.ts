import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/depenses - Liste tous les depenses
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

    const data = await prisma.depense.findMany({
      where,
      orderBy: { created_date: 'desc' },
      include: {
        paiements: {
          orderBy: { date_paiement: 'desc' }
        }
      }
    });

    return NextResponse.json(data);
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
