import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Vérifier l'authentification
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    // Récupérer l'ID utilisateur depuis l'email
    const userFromEmail = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true },
    });

    if (!userFromEmail) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }

    const userId = userFromEmail.id;
    const transactionId = params.id;

    // Récupérer la transaction
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
      select: {
        id: true,
        userId: true,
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
    });

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction non trouvée' },
        { status: 404 }
      );
    }

    // Vérifier que la transaction appartient à l'utilisateur
    if (transaction.userId !== userId) {
      return NextResponse.json(
        { error: 'Accès refusé' },
        { status: 403 }
      );
    }

    return NextResponse.json(transaction);
  } catch (error: any) {
    console.error('Erreur récupération transaction:', error);
    return NextResponse.json(
      { error: 'Erreur serveur', details: error.message },
      { status: 500 }
    );
  }
}
