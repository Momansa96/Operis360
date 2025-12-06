import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyWebhookSignature, getTransaction } from '@/lib/fedapay';
import { sendAccountActivationEmail } from '@/lib/email';
import type { WebhookEvent } from '@/types/payment';

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get('x-fedapay-signature') || '';
    const webhookSecret = process.env.FEDAPAY_WEBHOOK_SECRET || '';

    // Vérifier la signature du webhook
    if (!verifyWebhookSignature(body, signature, webhookSecret)) {
      console.error('Signature webhook invalide');
      return NextResponse.json(
        { error: 'Signature invalide' },
        { status: 401 }
      );
    }

    // Parser l'événement
    const event: WebhookEvent = JSON.parse(body);
    const fedapayTransaction = event.data.transaction;

    console.log('Webhook reçu:', {
      type: event.type,
      transactionId: fedapayTransaction.id,
      status: fedapayTransaction.status,
      reference: fedapayTransaction.reference,
    });

    // Trouver la transaction dans notre base de données
    const transaction = await prisma.transaction.findFirst({
      where: {
        OR: [
          { fedapayTransactionId: fedapayTransaction.id.toString() },
          { fedapayReference: fedapayTransaction.reference },
        ],
      },
      include: {
        user: true,
      },
    });

    if (!transaction) {
      console.error('Transaction non trouvée:', fedapayTransaction.reference);
      return NextResponse.json(
        { error: 'Transaction non trouvée' },
        { status: 404 }
      );
    }

    // Traiter l'événement selon le statut
    if (fedapayTransaction.status === 'approved') {
      // Paiement réussi
      await handleSuccessfulPayment(transaction);
    } else if (fedapayTransaction.status === 'canceled') {
      // Paiement annulé
      await prisma.transaction.update({
        where: { id: transaction.id },
        data: {
          status: 'failed',
          failureReason: 'Paiement annulé par l\'utilisateur',
        },
      });
    } else if (fedapayTransaction.status === 'declined') {
      // Paiement refusé
      await prisma.transaction.update({
        where: { id: transaction.id },
        data: {
          status: 'failed',
          failureReason: 'Paiement refusé',
        },
      });
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Erreur traitement webhook:', error);
    return NextResponse.json(
      { error: 'Erreur serveur', details: error.message },
      { status: 500 }
    );
  }
}

/**
 * Gérer un paiement réussi
 */
async function handleSuccessfulPayment(transaction: any) {
  try {
    const now = new Date();
    const subscriptionStart = now;
    const subscriptionEnd = transaction.subscriptionEnd || new Date();

    // Mettre à jour la transaction
    await prisma.transaction.update({
      where: { id: transaction.id },
      data: {
        status: 'completed',
        completedAt: now,
        subscriptionStart,
        paymentMethod: 'mobile_money', // Par défaut, FedaPay utilise surtout Mobile Money
      },
    });

    // Activer l'abonnement de l'utilisateur
    await prisma.user.update({
      where: { id: transaction.userId },
      data: {
        subscriptionStatus: 'active',
        subscriptionPlan: transaction.subscriptionPlan,
        subscriptionDate: subscriptionStart,
        subscriptionExpiry: subscriptionEnd,
      },
    });

    // Marquer la conversion de l'affiliation si l'utilisateur a été parrainé
    await prisma.referral.updateMany({
      where: {
        referredId: transaction.userId,
        status: 'pending',
      },
      data: {
        status: 'converted',
        convertedAt: now,
      },
    }).catch((error) => {
      console.error('Erreur mise à jour referral:', error);
    });

    // Envoyer l'email de confirmation
    try {
      await sendAccountActivationEmail(
        transaction.user.email,
        transaction.user.name || 'Utilisateur',
        subscriptionEnd
      );
    } catch (emailError) {
      console.error('Erreur envoi email confirmation:', emailError);
      // Ne pas bloquer si l'email échoue
    }

    console.log('Abonnement activé pour l\'utilisateur:', transaction.userId);
  } catch (error) {
    console.error('Erreur activation abonnement:', error);
    throw error;
  }
}
