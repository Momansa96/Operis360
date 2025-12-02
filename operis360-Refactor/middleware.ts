import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  loginLimiter,
  signupLimiter,
  forgotPasswordLimiter,
  authGeneralLimiter,
} from "@/lib/rate-limit";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // ==================== RATE LIMITING ====================
  // Routes d'authentification à protéger (uniquement les APIs, pas les pages)
  const authRoutes = {
    login: ['/api/auth/signin', '/api/auth/callback/credentials'],
    signup: ['/api/auth/signup'],
    forgotPassword: ['/api/auth/forgot-password'],
    authGeneral: ['/api/auth/reset-password', '/api/auth/verify-email'],
  };

  // Vérifier si la route actuelle nécessite un rate limiting
  let shouldRateLimit = false;
  let limiter: typeof authGeneralLimiter = authGeneralLimiter;
  let rateLimitResult: { success: boolean; limit: number; remaining: number; reset: number } | null = null;

  // Déterminer quel limiter appliquer
  if (authRoutes.login.some(route => pathname.startsWith(route))) {
    shouldRateLimit = true;
    limiter = loginLimiter;
  } else if (authRoutes.signup.some(route => pathname.startsWith(route))) {
    shouldRateLimit = true;
    limiter = signupLimiter;
  } else if (authRoutes.forgotPassword.some(route => pathname.startsWith(route))) {
    shouldRateLimit = true;
    limiter = forgotPasswordLimiter;
  } else if (authRoutes.authGeneral.some(route => pathname.startsWith(route))) {
    shouldRateLimit = true;
    limiter = authGeneralLimiter;
  }

  // Appliquer le rate limiting si nécessaire
  if (shouldRateLimit && limiter) {
    // Extraire l'IP de la requête
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      req.ip ||
      '127.0.0.1';

    try {
      const result = await limiter.limit(ip);
      rateLimitResult = result;

      // Si la limite est dépassée, rediriger vers la page d'erreur
      if (!result.success) {
        const retryAfter = Math.floor((result.reset - Date.now()) / 1000);
        const finalRetryAfter = retryAfter > 0 ? retryAfter : 60;

        // Rediriger vers la page d'erreur avec les informations nécessaires
        const rateLimitUrl = new URL('/rate-limit-exceeded', req.url);
        rateLimitUrl.searchParams.set('retryAfter', finalRetryAfter.toString());
        rateLimitUrl.searchParams.set('callbackUrl', pathname);

        const response = NextResponse.redirect(rateLimitUrl);
        response.headers.set('X-RateLimit-Limit', result.limit.toString());
        response.headers.set('X-RateLimit-Remaining', result.remaining.toString());
        response.headers.set('X-RateLimit-Reset', result.reset.toString());
        response.headers.set('Retry-After', finalRetryAfter.toString());

        return response;
      }
    } catch (error) {
      console.error('Rate limiting error:', error);
      // En cas d'erreur avec Redis, laisser passer la requête
      // pour ne pas bloquer complètement l'application
    }
  } else if (shouldRateLimit && !limiter) {
    console.warn('Rate limiting désactivé - Upstash non configuré');
  }
  // ==================== FIN RATE LIMITING ====================

  // Pages publiques (sans authentification requise)
  const publicPaths = [
    '/login',
    '/signup',
    '/forgot-password',
    '/reset-password',
    '/verify-email',
    '/api/auth',
    '/api/csrf',
    '/home-page',
    '/cgu',
    '/mentions-legales',
    '/rate-limit-exceeded',
    '/',
  ];

  // Pages accessibles pour les comptes non actifs (pending/suspended)
  const restrictedAccessPaths = [
    '/pending-activation',
    '/checkout',
    '/payment-success',
    '/pricing',
  ];

  const isPublicPath = publicPaths.some(path => pathname === path || pathname.startsWith(path + '/'));
  const isRestrictedAccessPath = restrictedAccessPaths.some(path => pathname === path || pathname.startsWith(path + '/'));

  // Créer la réponse
  let response: NextResponse;

  // Autoriser les pages publiques
  if (isPublicPath) {
    response = NextResponse.next();
  } else {
    // Vérifier la présence d'un cookie de session
    const sessionToken =
      req.cookies.get('__Secure-authjs.session-token')?.value ||
      req.cookies.get('authjs.session-token')?.value ||
      req.cookies.get('next-auth.session-token')?.value ||
      req.cookies.get('__Secure-next-auth.session-token')?.value;

    if (!sessionToken) {
      const loginUrl = new URL('/login', req.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Si un cookie de session existe, laisser passer
    response = NextResponse.next();
  }

  // Ajouter les headers de rate limit si applicable
  if (rateLimitResult) {
    response.headers.set('X-RateLimit-Limit', rateLimitResult.limit.toString());
    response.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString());
    response.headers.set('X-RateLimit-Reset', rateLimitResult.reset.toString());
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};