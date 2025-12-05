import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import type { TransactionHistory } from '@/types/payment';

export async function GET(req: NextRequest) {
  try {
    // Vérifier l'authentification
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    const userId = session.user.id as string;
    const { searchParams } = new URL(req.url);
    
    // Pagination
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    // Filtres
    const status = searchParams.get('status');

    // Construire la requête
    const where: any = { userId };
    if (status) {
      where.status = status;
    }

    // Récupérer les transactions
    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        select: {
          id: true,
          amount: true,
          currency: true,
          status: true,
          paymentMethod: true,
          subscriptionPlan: true,
          subscriptionStart: true,
          subscriptionEnd: true,
          failureReason: true,
          createdAt: true,
          completedAt: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.transaction.count({ where }),
    ]);

    const response: TransactionHistory = {
      transactions: transactions as any[],
      total,
      page,
      limit,
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Erreur récupération historique:', error);
    return NextResponse.json(
      { error: 'Erreur serveur', details: error.message },
      { status: 500 }
    );
  }
}
