import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

/**
 * GET /api/admin/payments
 * Récupérer l'historique de tous les paiements (admin uniquement)
 */
export async function GET(req: NextRequest) {
  try {
    // Vérifier l'authentification et les droits admin
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    // Vérifier si l'utilisateur est admin
    const user = await prisma.user.findUnique({
      where: { email: session.user.email! },
      select: { role: true },
    });

    if (user?.role !== 'admin') {
      return NextResponse.json(
        { error: 'Accès refusé. Droits administrateur requis.' },
        { status: 403 }
      );
    }

    // Paramètres de pagination
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');
    const status = searchParams.get('status');
    const userId = searchParams.get('userId');

    const skip = (page - 1) * limit;

    // Construire le filtre
    const where: any = {};
    if (status) {
      where.status = status;
    }
    if (userId) {
      where.userId = userId;
    }

    // Récupérer les transactions avec les informations utilisateur
    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              companyName: true,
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

    // Calculer les statistiques
    const stats = await prisma.transaction.groupBy({
      by: ['status'],
      _sum: {
        amount: true,
      },
      _count: {
        id: true,
      },
    });

    return NextResponse.json({
      transactions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      stats: {
        total: stats.reduce((acc, s) => acc + (s._sum.amount || 0), 0),
        completed: stats.find(s => s.status === 'completed')?._sum.amount || 0,
        pending: stats.find(s => s.status === 'pending')?._sum.amount || 0,
        failed: stats.find(s => s.status === 'failed')?._sum.amount || 0,
        countCompleted: stats.find(s => s.status === 'completed')?._count.id || 0,
        countPending: stats.find(s => s.status === 'pending')?._count.id || 0,
        countFailed: stats.find(s => s.status === 'failed')?._count.id || 0,
      },
    });
  } catch (error: any) {
    console.error('Erreur récupération paiements admin:', error);
    return NextResponse.json(
      { error: 'Erreur serveur', details: error.message },
      { status: 500 }
    );
  }
}
