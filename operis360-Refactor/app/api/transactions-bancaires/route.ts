import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@/lib/auth';

// GET /api/transactions-bancaires - Liste toutes les transactions bancaires de l'utilisateur
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Récupérer toutes les transactions bancaires des comptes de l'utilisateur
    const transactions = await prisma.transactionBancaire.findMany({
      where: {
        created_by: session.user.id
      },
      orderBy: {
        date_operation: 'desc'
      }
    });

    return NextResponse.json(transactions);
  } catch (error: any) {
    console.error('Error fetching transactions bancaires:', error);
    return NextResponse.json(
      { error: 'Failed to fetch transactions bancaires', details: error.message },
      { status: 500 }
    );
  }
}
