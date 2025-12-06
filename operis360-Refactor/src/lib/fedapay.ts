// Import du SDK FedaPay (CommonJS)
const { FedaPay } = require('fedapay');

// Configuration FedaPay
const FEDAPAY_API_KEY = process.env.FEDAPAY_API_KEY || process.env.NEXT_PUBLIC_FEDAPAY_API_KEY || '';
const FEDAPAY_MODE = process.env.FEDAPAY_MODE || 'sandbox';

console.log('🔧 Initialisation FedaPay SDK...');
console.log('  - FEDAPAY_API_KEY:', FEDAPAY_API_KEY ? `✅ Définie (${FEDAPAY_API_KEY.substring(0, 15)}...)` : '❌ Non définie');
console.log('  - FEDAPAY_MODE:', FEDAPAY_MODE);
console.log('  - FedaPay object:', typeof FedaPay);
console.log('  - FedaPay.Transaction:', typeof FedaPay?.Transaction);
console.log('  - Clés de FedaPay:', Object.keys(FedaPay || {}));

// Initialiser FedaPay
if (FEDAPAY_API_KEY) {
  try {
    FedaPay.setApiKey(FEDAPAY_API_KEY);
    FedaPay.setEnvironment(FEDAPAY_MODE as 'sandbox' | 'live');
    console.log('✅ FedaPay SDK initialisé avec succès');
    console.log('  - FedaPay.Transaction après init:', typeof FedaPay.Transaction);
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation de FedaPay:', error);
  }
} else {
  console.error('❌ FEDAPAY_API_KEY non définie ! Le SDK ne peut pas fonctionner.');
}

/**
 * Vérifier si FedaPay est configuré
 */
export function isFedaPayConfigured(): boolean {
  return !!FEDAPAY_API_KEY;
}

// Types
export interface CreateTransactionParams {
  amount: number;
  currency?: string;
  description: string;
  customer: {
    firstname: string;
    lastname?: string;
    email: string;
    phone_number?: {
      number: string;
      country: string;
    };
  };
  callback_url?: string;
}

export interface FedaPayTransaction {
  id: number;
  reference: string;
  amount: number;
  status: string;
  customer_id: number;
  currency: {
    iso: string;
  };
  mode: string;
  operation: string;
  description: string;
  callback_url: string;
  approved_at: string | null;
  canceled_at: string | null;
  created_at: string;
  updated_at: string;
}

// Plans d'abonnement
export const SUBSCRIPTION_PLANS = {
  monthly: {
    id: 'monthly',
    name: 'Abonnement Mensuel',
    amount: 5000, // 5 000 FCFA
    currency: 'XOF',
    duration: 1,
    durationUnit: 'month' as const,
  },
  annual: {
    id: 'annual',
    name: 'Abonnement Annuel',
    amount: 50000, // 50 000 FCFA
    currency: 'XOF',
    duration: 12,
    durationUnit: 'month' as const,
  },
  fixed: {
    id: 'fixed',
    name: 'Abonnement Annuel',
    amount: 24000, // 24 000 FCFA (prix promotionnel)
    currency: 'XOF',
    duration: 12,
    durationUnit: 'month' as const,
  },
} as const;

export type SubscriptionPlanId = keyof typeof SUBSCRIPTION_PLANS;

/**
 * Créer une transaction FedaPay
 */
export async function createTransaction(
  params: CreateTransactionParams
): Promise<{ transaction: FedaPayTransaction; token: string; url: string }> {
  // Vérifier que FedaPay est configuré
  if (!FEDAPAY_API_KEY) {
    throw new Error(
      'Les clés API FedaPay ne sont pas configurées. ' +
      'Veuillez définir FEDAPAY_API_KEY dans votre fichier .env'
    );
  }

  console.log('🔍 Debug createTransaction:');
  console.log('  - FedaPay:', typeof FedaPay);
  console.log('  - FedaPay.Transaction:', typeof FedaPay?.Transaction);
  console.log('  - Toutes les clés:', Object.keys(FedaPay || {}));

  if (!FedaPay || !FedaPay.Transaction) {
    throw new Error(
      'Le SDK FedaPay n\'est pas correctement chargé. ' +
      'FedaPay.Transaction est undefined. ' +
      'Disponible: ' + Object.keys(FedaPay || {}).join(', ')
    );
  }

  try {
    const transaction = await FedaPay.Transaction.create({
      amount: params.amount,
      currency: params.currency || 'XOF',
      description: params.description,
      customer: params.customer,
      callback_url: params.callback_url,
    });

    const token = await transaction.generateToken();

    return {
      transaction: transaction as any,
      token: token.token,
      url: token.url,
    };
  } catch (error: any) {
    console.error('Erreur création transaction FedaPay:', error);
    throw new Error(error.message || 'Erreur lors de la création de la transaction');
  }
}

/**
 * Récupérer une transaction par son ID
 */
export async function getTransaction(transactionId: string): Promise<FedaPayTransaction> {
  try {
    const transaction = await FedaPay.Transaction.retrieve(transactionId);
    return transaction as any;
  } catch (error: any) {
    console.error('Erreur récupération transaction FedaPay:', error);
    throw new Error(error.message || 'Erreur lors de la récupération de la transaction');
  }
}

/**
 * Calculer la date d'expiration selon le plan
 */
export function calculateExpiryDate(plan: SubscriptionPlanId): Date {
  const now = new Date();
  const planData = SUBSCRIPTION_PLANS[plan];
  
  if (planData.durationUnit === 'month') {
    now.setMonth(now.getMonth() + planData.duration);
  }
  
  return now;
}

/**
 * Obtenir le montant d'un plan
 */
export function getPlanAmount(plan: SubscriptionPlanId): number {
  return SUBSCRIPTION_PLANS[plan].amount;
}

/**
 * Obtenir les détails d'un plan
 */
export function getPlanDetails(plan: SubscriptionPlanId) {
  return SUBSCRIPTION_PLANS[plan];
}

/**
 * Vérifier si un plan est valide
 */
export function isValidPlan(plan: string): plan is SubscriptionPlanId {
  return plan in SUBSCRIPTION_PLANS;
}

/**
 * Vérifier la signature d'un webhook FedaPay
 */
export function verifyWebhookSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const crypto = require('crypto');
  const hmac = crypto.createHmac('sha256', secret);
  hmac.update(payload);
  const calculatedSignature = hmac.digest('hex');
  
  return signature === calculatedSignature;
}

export default FedaPay;
