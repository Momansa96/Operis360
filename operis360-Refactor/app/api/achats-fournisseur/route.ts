import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/achats-fournisseur - Liste tous les achats-fournisseur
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

    const data = await prisma.achatFournisseur.findMany({
      where,
      orderBy: { created_date: 'desc' },
      include: {
        fournisseur: true,
        paiements: true,
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching achats-fournisseur:', error);
    return NextResponse.json(
      { error: 'Failed to fetch achats-fournisseur', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/achats-fournisseur - Créer un nouveau achatFournisseur
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    const data = await prisma.achatFournisseur.create({
      data: {
        fournisseur_id: body.fournisseur_id || null,
        numero: body.numero || null,
        date_achat: body.date_achat,
        montant_total: body.montant_total || null,
        statut: body.statut || null,
        items: body.items,
        created_by: session.user.id,
      },
    });

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error('Error creating achatFournisseur:', error);
    return NextResponse.json(
      { error: 'Failed to create achatFournisseur', details: error.message },
      { status: 500 }
    );
  }
}
