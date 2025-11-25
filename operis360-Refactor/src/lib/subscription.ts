import { auth } from "./auth";
import { NextResponse } from "next/server";

/**
 * Vérifie si l'utilisateur a un abonnement actif
 * À utiliser dans les API routes
 */
export async function requireActiveSubscription() {
  const session = await auth();

  if (!session?.user) {
    return NextResponse.json(
      { error: "Non authentifié" },
      { status: 401 }
    );
  }

  const subscriptionStatus = session.user.subscriptionStatus;

  if (subscriptionStatus !== 'active') {
    return NextResponse.json(
      {
        error: "Abonnement requis",
        message: "Votre compte doit être activé pour accéder à cette fonctionnalité",
        subscriptionStatus
      },
      { status: 403 }
    );
  }

  return null; // Pas d'erreur, l'utilisateur peut continuer
}

/**
 * Helper pour vérifier le statut côté client
 */
export function isSubscriptionActive(status: string | null | undefined): boolean {
  return status === 'active';
}

/**
 * Messages selon le statut
 */
export function getSubscriptionStatusMessage(status: string): string {
  switch (status) {
    case 'pending':
      return 'Votre compte est en attente d\'activation. Veuillez procéder au paiement.';
    case 'active':
      return 'Votre abonnement est actif';
    case 'suspended':
      return 'Votre abonnement a été suspendu. Veuillez contacter le support.';
    case 'cancelled':
      return 'Votre abonnement a été annulé. Réactivez-le pour continuer à utiliser la plateforme.';
    default:
      return 'Statut d\'abonnement inconnu';
  }
}
