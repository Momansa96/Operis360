import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  try {
    // Vérifier l'authentification et le rôle admin
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    // Vérifier si l'utilisateur est admin
    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { error: 'Accès refusé - Admin uniquement' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    
    // Pagination
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    // Filtres
    const status = searchParams.get('status');
    const search = searchParams.get('search'); // Recherche par email ou nom

    // Construire la requête
    const where: any = {};
    if (status) {
      where.status = status;
    }
    if (search) {
      where.user = {
        OR: [
          { email: { contains: search, mode: 'insensitive' } },
          { name: { contains: search, mode: 'insensitive' } },
        ],
      };
    }

    // Récupérer les transactions avec les infos utilisateur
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
          fedapayReference: true,
          fedapayTransactionId: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              subscriptionStatus: true,
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),
      prisma.transaction.count({ where }),
    ]);

    // Statistiques
    const stats = await prisma.transaction.groupBy({
      by: ['status'],
      _count: { status: true },
      _sum: { amount: true },
    });

    return NextResponse.json({
      transactions,
      total,
      page,
      limit,
      stats,
    });
  } catch (error: any) {
    console.error('Erreur récupération transactions admin:', error);
    return NextResponse.json(
      { error: 'Erreur serveur', details: error.message },
      { status: 500 }
    );
  }
}
