import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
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
    console.log('🔍 Variables FedaPay disponibles:');
    console.log('  - NEXT_PUBLIC_FEDAPAY_PUBLIC_KEY:', process.env.NEXT_PUBLIC_FEDAPAY_PUBLIC_KEY ? '✅ Définie' : '❌ Non définie');
    console.log('  - FEDAPAY_WEBHOOK_SECRET:', process.env.FEDAPAY_WEBHOOK_SECRET ? '✅ Définie' : '❌ Non définie');
    console.log('  - FEDAPAY_MODE:', process.env.FEDAPAY_MODE || 'sandbox (par défaut)');
    
    // Vérifier l'authentification
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Non authentifié' },
        { status: 401 }
      );
    }

    const userId = session.user.id;
    const body: CreateCheckoutRequest = await req.json();
    const { plan } = body;

    // Valider le plan
    if (!plan || !isValidPlan(plan)) {
      return NextResponse.json(
        { error: 'Plan invalide. Choisissez "monthly", "annual" ou "fixed".' },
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

    if (pendingTransaction && pendingTransaction.fedapayCheckoutUrl) {
      // Retourner la transaction en cours
      return NextResponse.json({
        transactionId: pendingTransaction.id,
        amount: pendingTransaction.amount,
        currency: pendingTransaction.currency,
        checkoutUrl: pendingTransaction.fedapayCheckoutUrl,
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

    console.log('✅ Transaction créée en DB:', dbTransaction.id);

    // Créer la transaction FedaPay côté serveur
    const callbackUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/payment-success?transaction_id=${dbTransaction.id}`;
    
    console.log('🚀 Création de la transaction FedaPay...');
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

    console.log('✅ Transaction FedaPay créée:', fedapayTransaction.transaction.id);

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

    // Retourner l'URL de paiement FedaPay
    const response: CreateCheckoutResponse = {
      transactionId: dbTransaction.id,
      amount,
      currency: 'XOF',
      checkoutUrl: fedapayTransaction.url,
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
