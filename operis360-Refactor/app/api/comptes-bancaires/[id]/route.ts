import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/comptes-bancaires/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const data = await prisma.compteBancaire.findUnique({
      where: { id },
      include: {
        transactions: {
          orderBy: { date_operation: 'desc' },
          take: 50,
        },
        releves: {
          orderBy: { date_fin: 'desc' },
          take: 10,
        },
      },
    });

    if (!data) {
      return NextResponse.json({ error: 'Compte bancaire not found' }, { status: 404 });
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error fetching compte bancaire:', error);
    return NextResponse.json(
      { error: 'Failed to fetch compte bancaire', details: error.message },
      { status: 500 }
    );
  }
}

// PUT /api/comptes-bancaires/[id]
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    // Si est_principal est true, mettre les autres à false
    if (body.est_principal) {
      await prisma.compteBancaire.updateMany({
        where: {
          created_by: { in: [session.user.id, session.user.email] },
          id: { not: id },
        },
        data: { est_principal: false },
      });
    }

    const data = await prisma.compteBancaire.update({
      where: { id },
      data: {
        nom: body.nom,
        numero_compte: body.numero_compte || null,
        banque: body.banque || null,
        iban: body.iban || null,
        bic: body.bic || null,
        devise: body.devise || 'FCFA',
        est_principal: body.est_principal,
        actif: body.actif,
        couleur: body.couleur,
      },
    });

    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Error updating compte bancaire:', error);
    return NextResponse.json(
      { error: 'Failed to update compte bancaire', details: error.message },
      { status: 500 }
    );
  }
}

// DELETE /api/comptes-bancaires/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    await prisma.compteBancaire.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Error deleting compte bancaire:', error);
    return NextResponse.json(
      { error: 'Failed to delete compte bancaire', details: error.message },
      { status: 500 }
    );
  }
}

