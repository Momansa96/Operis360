import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    // Vérifier l'authentification
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const body = await req.json();
    const { transactionId, fedapayTransactionId, fedapayReference, status } = body;

    console.log('💾 Mise à jour transaction:', {
      transactionId,
      fedapayTransactionId,
      fedapayReference,
      status,
    });

    // Vérifier que la transaction appartient à l'utilisateur
    const transaction = await prisma.transaction.findUnique({
      where: { id: transactionId },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaction non trouvée' },
        { status: 404 }
      );
    }

    if (transaction.userId !== userId) {
      return NextResponse.json(
        { error: 'Accès refusé' },
        { status: 403 }
      );
    }

    // Mettre à jour la transaction avec les infos FedaPay
    const updateData: any = {
      fedapayTransactionId: fedapayTransactionId?.toString(),
      fedapayReference,
    };

    // Si le statut FedaPay est "approved", marquer comme complété
    if (status === 'approved') {
      const now = new Date();
      updateData.status = 'completed';
      updateData.completedAt = now;
      updateData.subscriptionStart = now;
      updateData.paymentMethod = 'mobile_money';

      // Activer l'abonnement de l'utilisateur
      await prisma.user.update({
        where: { id: userId },
        data: {
          subscriptionStatus: 'active',
          subscriptionPlan: transaction.subscriptionPlan,
          subscriptionDate: now,
          subscriptionExpiry: transaction.subscriptionEnd,
        },
      });

      console.log('✅ Abonnement activé pour l\'utilisateur:', userId);
    }

    // Mettre à jour la transaction
    const updatedTransaction = await prisma.transaction.update({
      where: { id: transactionId },
      data: updateData,
    });

    console.log('✅ Transaction mise à jour:', updatedTransaction.id);

    return NextResponse.json({
      success: true,
      transaction: updatedTransaction,
    });
  } catch (error: any) {
    console.error('❌ Erreur mise à jour transaction:', error);
    return NextResponse.json(
      { error: 'Erreur serveur', details: error.message },
      { status: 500 }
    );
  }
}
