import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {
  createTransaction,
  isValidPlan,
  getPlanAmount,
  getPlanDetails,
  calculateExpiryDate,
} from '@/lib/fedapay';
import type { CreateCheckoutRequest, CreateCheckoutResponse } from '@/types/payment';

export async function POST(req: NextRequest) {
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
    const body: CreateCheckoutRequest = await req.json();
    const { plan } = body;

    // Valider le plan
    if (!plan || !isValidPlan(plan)) {
      return NextResponse.json(
        { error: 'Plan invalide. Choisissez "monthly" ou "annual".' },
        { status: 400 }
      );
    }

    // Récupérer l'utilisateur
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        subscriptionStatus: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }

    // Vérifier si l'utilisateur n'a pas déjà un paiement en cours
    const pendingTransaction = await prisma.transaction.findFirst({
      where: {
        userId,
        status: 'pending',
      },
    });

    if (pendingTransaction) {
      // Retourner la transaction en cours si elle existe toujours
      return NextResponse.json({
        checkoutUrl: pendingTransaction.fedapayCheckoutUrl || '',
        transactionId: pendingTransaction.id,
        amount: pendingTransaction.amount,
        currency: pendingTransaction.currency,
        message: 'Vous avez déjà un paiement en cours',
      } as CreateCheckoutResponse);
    }

    // Obtenir les détails du plan
    const planDetails = getPlanDetails(plan);
    const amount = getPlanAmount(plan);
    const subscriptionEnd = calculateExpiryDate(plan);

    // Créer une transaction dans la base de données
    const dbTransaction = await prisma.transaction.create({
      data: {
        userId,
        amount,
        currency: 'XOF',
        status: 'pending',
        subscriptionPlan: plan,
        subscriptionEnd,
        provider: 'fedapay',
      },
    });

    // Créer la transaction FedaPay
    const callbackUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/payment/callback?transaction_id=${dbTransaction.id}`;
    
    const fedapayTransaction = await createTransaction({
      amount,
      currency: 'XOF',
      description: `Abonnement ${planDetails.name} - Operis360`,
      customer: {
        firstname: user.name || 'Utilisateur',
        email: user.email,
      },
      callback_url: callbackUrl,
    });

    // Mettre à jour la transaction avec les informations FedaPay
    await prisma.transaction.update({
      where: { id: dbTransaction.id },
      data: {
        fedapayTransactionId: fedapayTransaction.transaction.id.toString(),
        fedapayReference: fedapayTransaction.transaction.reference,
        fedapayCheckoutUrl: fedapayTransaction.url,
        fedapayCustomerId: fedapayTransaction.transaction.customer_id?.toString(),
      },
    });

    // Retourner l'URL de checkout
    const response: CreateCheckoutResponse = {
      checkoutUrl: fedapayTransaction.url,
      transactionId: dbTransaction.id,
      amount,
      currency: 'XOF',
    };

    return NextResponse.json(response);
  } catch (error: any) {
    console.error('Erreur création checkout:', error);
    return NextResponse.json(
      { 
        error: 'Erreur lors de la création du checkout',
        details: error.message 
      },
      { status: 500 }
    );
  }
}
