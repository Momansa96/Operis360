// Types pour le système de paiement

export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'refunded' | 'expired';
export type PaymentMethod = 'mobile_money' | 'card';
export type PaymentProvider = 'fedapay';
export type SubscriptionPlan = 'monthly' | 'annual';

export interface CreateCheckoutRequest {
  plan: SubscriptionPlan;
}

export interface CreateCheckoutResponse {
  transactionId: string;
  amount: number;
  currency: string;
  checkoutUrl: string;
  message?: string;
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paymentMethod?: PaymentMethod;
  provider: PaymentProvider;
  
  // FedaPay
  fedapayTransactionId?: string;
  fedapayReference?: string;
  fedapayCustomerId?: string;
  fedapayCheckoutUrl?: string;
  
  // Abonnement
  subscriptionPlan: SubscriptionPlan;
  subscriptionStart?: Date;
  subscriptionEnd?: Date;
  
  // Metadata
  metadata?: any;
  failureReason?: string;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export interface TransactionHistory {
  transactions: Transaction[];
  total: number;
  page: number;
  limit: number;
}

export interface WebhookEvent {
  id: string;
  type: string;
  created_at: string;
  data: {
    transaction: {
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
    };
  };
}

export interface PlanDetails {
  id: SubscriptionPlan;
  name: string;
  amount: number;
  currency: string;
  duration: number;
  durationUnit: 'month';
  features: string[];
  popular?: boolean;
}

export const PLAN_FEATURES = {
  monthly: [
    'Accès complet à toutes les fonctionnalités',
    'Gestion des clients illimitée',
    'Devis et factures illimités',
    'Gestion du stock en temps réel',
    'Rapports et statistiques',
    'Support technique prioritaire',
  ],
  annual: [
    'Accès complet à toutes les fonctionnalités',
    'Gestion des clients illimitée',
    'Devis et factures illimités',
    'Gestion du stock en temps réel',
    'Rapports et statistiques',
    'Support technique prioritaire',
    '💰 Économisez 17% sur l\'année',
    '🎁 2 mois offerts',
  ],
} as const;
