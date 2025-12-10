import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/transactions-tresorerie - Liste toutes les transactions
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
    const type = searchParams.get('type'); // "Entrée" ou "Sortie"
    const canal = searchParams.get('canal'); // "Banque", "Caisse", "Mobile Money"

    const where: any = {};
    if (created_by) where.created_by = created_by;
    if (type) where.type = type;
    if (canal) where.canal = canal;

    const transactions = await prisma.transactionTresorerie.findMany({
      where,
      orderBy: { date_transaction: 'desc' },
    });

    return NextResponse.json(transactions);
  } catch (error: any) {
    console.error('Error fetching transactions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch transactions', details: error.message },
      { status: 500 }
    );
  }
}

// POST /api/transactions-tresorerie - Créer une nouvelle transaction
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    // Validation
    if (!body.type || !['Entrée', 'Sortie'].includes(body.type)) {
      return NextResponse.json(
        { error: 'Type doit être "Entrée" ou "Sortie"' },
        { status: 400 }
      );
    }

    if (!body.canal || !['Banque', 'Caisse', 'Mobile Money'].includes(body.canal)) {
      return NextResponse.json(
        { error: 'Canal doit être "Banque", "Caisse" ou "Mobile Money"' },
        { status: 400 }
      );
    }

    if (!body.montant || body.montant <= 0) {
      return NextResponse.json(
        { error: 'Montant doit être supérieur à 0' },
        { status: 400 }
      );
    }

    if (!body.origine) {
      return NextResponse.json(
        { error: 'Origine est requise' },
        { status: 400 }
      );
    }

    const transaction = await prisma.transactionTresorerie.create({
      data: {
        type: body.type,
        origine: body.origine,
        canal: body.canal,
        montant: parseFloat(body.montant),
        date_transaction: body.date_transaction ? new Date(body.date_transaction) : new Date(),
        reference: body.reference || null,
        description: body.description || null,
        beneficiaire: body.beneficiaire || null,
        notes: body.notes || null,
        created_by: session.user.id,
      },
    });

    return NextResponse.json(
      {
        message: 'Transaction créée avec succès',
        transaction,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error creating transaction:', error);
    return NextResponse.json(
      { error: 'Failed to create transaction', details: error.message },
      { status: 500 }
    );
  }
}
