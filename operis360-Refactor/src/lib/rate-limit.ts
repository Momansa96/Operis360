import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Vérifier que les variables d'environnement sont présentes
if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
  throw new Error("UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN must be set in environment variables");
}

// Créer le client Redis
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

// Rate limiter pour les tentatives de login
// 5 requêtes par minute par IP
export const loginLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 m"),
  analytics: true,
  prefix: "ratelimit:login",
});

// Rate limiter pour les inscriptions (signup)
// 3 requêtes toutes les 10 minutes par IP
export const signupLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, "10 m"),
  analytics: true,
  prefix: "ratelimit:signup",
});

// Rate limiter pour les demandes de réinitialisation de mot de passe
// 3 requêtes toutes les 5 minutes par IP
export const forgotPasswordLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, "5 m"),
  analytics: true,
  prefix: "ratelimit:forgot-password",
});

// Rate limiter général pour les autres routes d'authentification
// 10 requêtes par minute par IP
export const authGeneralLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, "1 m"),
  analytics: true,
  prefix: "ratelimit:auth-general",
});

/**
 * Vérifie le rate limit pour un identifiant donné avec un limiter spécifique
 * @param identifier - L'identifiant unique (généralement une IP)
 * @param limiter - Le rate limiter à utiliser
 * @returns Un objet contenant le résultat de la vérification
 */
export async function checkRateLimit(
  identifier: string,
  limiter: Ratelimit
): Promise<{
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}> {
  const { success, limit, remaining, reset } = await limiter.limit(identifier);

  return {
    success,
    limit,
    remaining,
    reset,
  };
}
