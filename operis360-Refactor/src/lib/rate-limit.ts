import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Vérifier si les variables d'environnement sont présentes
const hasUpstashConfig = !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);

// Créer le client Redis seulement si les variables sont définies
const redis = hasUpstashConfig ? new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
}) : null;

// Rate limiter pour les tentatives de login
// 5 requêtes par minute par IP
export const loginLimiter = redis ? new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 m"),
  analytics: true,
  prefix: "ratelimit:login",
}) : null;

// Rate limiter pour les inscriptions (signup)
// 3 requêtes toutes les 10 minutes par IP
export const signupLimiter = redis ? new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, "10 m"),
  analytics: true,
  prefix: "ratelimit:signup",
}) : null;

// Rate limiter pour les demandes de réinitialisation de mot de passe
// 3 requêtes toutes les 5 minutes par IP
export const forgotPasswordLimiter = redis ? new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, "5 m"),
  analytics: true,
  prefix: "ratelimit:forgot-password",
}) : null;

// Rate limiter général pour les autres routes d'authentification
// 10 requêtes par minute par IP
export const authGeneralLimiter = redis ? new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, "1 m"),
  analytics: true,
  prefix: "ratelimit:auth-general",
}) : null;

/**
 * Vérifie le rate limit pour un identifiant donné avec un limiter spécifique
 * @param identifier - L'identifiant unique (généralement une IP)
 * @param limiter - Le rate limiter à utiliser (peut être null si non configuré)
 * @returns Un objet contenant le résultat de la vérification
 */
export async function checkRateLimit(
  identifier: string,
  limiter: Ratelimit | null
): Promise<{
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}> {
  // Si le rate limiter n'est pas configuré, toujours autoriser
  if (!limiter) {
    console.warn('Rate limiting désactivé - Variables Upstash non configurées');
    return {
      success: true,
      limit: 0,
      remaining: 0,
      reset: 0,
    };
  }

  const { success, limit, remaining, reset } = await limiter.limit(identifier);

  return {
    success,
    limit,
    remaining,
    reset,
  };
}
