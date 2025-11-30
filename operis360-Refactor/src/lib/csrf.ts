/**
 * Module de protection CSRF (Cross-Site Request Forgery)
 *
 * Implémente le pattern "Double Submit Cookie" :
 * - Un cookie httpOnly contient le token CSRF
 * - Le client envoie le même token dans un header X-CSRF-Token
 * - Le serveur compare les deux pour valider la requête
 *
 * ATTENTION: Ce module utilise `cookies()` de Next.js et ne peut être utilisé
 * QUE côté serveur (API routes, Server Components)
 *
 * @module csrf
 */

import { cookies } from 'next/headers';
import { CSRF_COOKIE_NAME, CSRF_HEADER_NAME, CSRF_COOKIE_MAX_AGE } from './csrf-constants';

// Ré-exporter les constantes pour compatibilité
export { CSRF_COOKIE_NAME, CSRF_HEADER_NAME };

/**
 * Génère un token CSRF cryptographiquement sécurisé
 * Utilise crypto.randomUUID() qui est disponible dans Node.js 14.17.0+
 *
 * @returns Un token CSRF unique et sécurisé
 *
 * @example
 * const token = generateCsrfToken();
 * // => "550e8400-e29b-41d4-a716-446655440000"
 */
export function generateCsrfToken(): string {
  // crypto.randomUUID() génère un UUID v4 cryptographiquement sécurisé
  // Format: xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx
  return crypto.randomUUID();
}

/**
 * Valide un token CSRF en le comparant avec le token du cookie
 * Utilise une comparaison constant-time pour prévenir les attaques par timing
 *
 * @param headerToken - Token reçu dans le header X-CSRF-Token
 * @param cookieToken - Token stocké dans le cookie
 * @returns true si les tokens correspondent, false sinon
 *
 * @example
 * const isValid = validateCsrfToken(
 *   request.headers.get('X-CSRF-Token'),
 *   cookies().get('csrf-token')?.value
 * );
 */
export function validateCsrfToken(
  headerToken: string | null | undefined,
  cookieToken: string | null | undefined
): boolean {
  // Vérifier que les deux tokens sont présents
  if (!headerToken || !cookieToken) {
    return false;
  }

  // Vérifier que les tokens ont la même longueur (prérequis pour comparaison constant-time)
  if (headerToken.length !== cookieToken.length) {
    return false;
  }

  // Comparaison constant-time pour éviter les timing attacks
  // On compare chaque caractère même si on trouve une différence
  let result = 0;
  for (let i = 0; i < headerToken.length; i++) {
    result |= headerToken.charCodeAt(i) ^ cookieToken.charCodeAt(i);
  }

  return result === 0;
}

/**
 * Crée un cookie CSRF avec les bonnes options de sécurité
 *
 * @param token - Le token CSRF à stocker dans le cookie
 * @returns Les options du cookie pour Next.js
 *
 * @example
 * const cookieOptions = createCsrfCookie('my-token');
 * cookies().set(CSRF_COOKIE_NAME, 'my-token', cookieOptions);
 */
export function createCsrfCookieOptions() {
  return {
    httpOnly: true, // Pas accessible via JavaScript côté client (sécurité XSS)
    sameSite: 'lax' as const, // Protection CSRF de base (reste lax pour UX)
    secure: process.env.NODE_ENV === 'production', // HTTPS uniquement en production
    path: '/', // Valide pour toute l'application
    maxAge: CSRF_COOKIE_MAX_AGE, // Expire après 24h
  };
}

/**
 * Définit un nouveau token CSRF dans les cookies
 *
 * @param token - Le token CSRF à définir (optionnel, généré automatiquement si absent)
 * @returns Le token qui a été défini
 *
 * @example
 * const token = await setCsrfCookie();
 * // Le cookie est automatiquement défini dans la réponse
 */
export async function setCsrfCookie(token?: string): Promise<string> {
  const csrfToken = token || generateCsrfToken();
  const cookieStore = await cookies();

  cookieStore.set(CSRF_COOKIE_NAME, csrfToken, createCsrfCookieOptions());

  return csrfToken;
}

/**
 * Récupère le token CSRF depuis les cookies
 *
 * @returns Le token CSRF ou undefined s'il n'existe pas
 *
 * @example
 * const token = await getCsrfCookie();
 * if (!token) {
 *   // Générer un nouveau token
 * }
 */
export async function getCsrfCookie(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(CSRF_COOKIE_NAME)?.value;
}

/**
 * Vérifie si une méthode HTTP nécessite une protection CSRF
 * Les méthodes de lecture (GET, HEAD, OPTIONS) sont exemptées
 *
 * @param method - La méthode HTTP à vérifier
 * @returns true si la méthode nécessite une protection CSRF
 *
 * @example
 * if (requiresCsrfProtection(request.method)) {
 *   // Valider le token CSRF
 * }
 */
export function requiresCsrfProtection(method: string): boolean {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
  return !safeMethods.includes(method.toUpperCase());
}
