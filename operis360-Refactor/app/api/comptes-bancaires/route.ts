import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/comptes-bancaires - Liste tous les comptes bancaires
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await prisma.compteBancaire.findMany({
      where: {
        created_by: { in: [session.user.id, session.user.email] },
      },
      orderBy: [
        { est_principal: 'desc' },
        { nom: 'asc' },
      ],
      include: {
        _count: {
          select: { transactions: true, releves: true },
        },
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching comptes bancaires:', error);
    return NextResponse.json(
      { error: 'Failed to fetch comptes bancaires', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/comptes-bancaires - Créer un nouveau compte bancaire
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Si est_principal est true, mettre les autres à false
    if (body.est_principal) {
      await prisma.compteBancaire.updateMany({
        where: {
          created_by: { in: [session.user.id, session.user.email] },
        },
        data: { est_principal: false },
      });
    }

    const soldeInitial = parseFloat(body.solde_initial) || 0;

    const data = await prisma.compteBancaire.create({
      data: {
        nom: body.nom,
        numero_compte: body.numero_compte || null,
        banque: body.banque || null,
        iban: body.iban || null,
        bic: body.bic || null,
        solde_initial: soldeInitial,
        solde_actuel: soldeInitial,
        devise: body.devise || 'FCFA',
        est_principal: body.est_principal || false,
        actif: body.actif !== undefined ? body.actif : true,
        couleur: body.couleur || '#3B82F6',
        created_by: session.user.id,
      },
    });

    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    console.error('Error creating compte bancaire:', error);
    return NextResponse.json(
      { error: 'Failed to create compte bancaire', details: error.message },
      { status: 500 }
    );
  }
}

