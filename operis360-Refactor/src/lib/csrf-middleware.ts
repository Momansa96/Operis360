/**
 * Middleware de protection CSRF pour les routes API Next.js
 *
 * Fournit un Higher-Order Function (HOC) pour protéger les routes API
 * contre les attaques CSRF en validant le token dans chaque requête.
 *
 * @module csrf-middleware
 */

import { NextRequest, NextResponse } from 'next/server';
import { validateCsrfToken, requiresCsrfProtection } from './csrf';
import { CSRF_HEADER_NAME, CSRF_COOKIE_NAME } from './csrf-constants';

/**
 * Type pour un handler de route API Next.js
 */
type ApiRouteHandler = (
  request: NextRequest,
  context?: { params: Record<string, string> }
) => Promise<NextResponse> | NextResponse;

/**
 * Chemins exemptés de la protection CSRF
 * Ces routes gèrent leur propre sécurité ou sont publiques
 */
const CSRF_EXEMPT_PATHS = [
  '/api/auth/', // NextAuth gère sa propre sécurité
  '/api/csrf', // Route de génération de token
];

/**
 * Vérifie si un chemin est exempté de la protection CSRF
 *
 * @param pathname - Le chemin de la requête
 * @returns true si le chemin est exempté
 */
function isExemptPath(pathname: string): boolean {
  return CSRF_EXEMPT_PATHS.some((exemptPath) => pathname.startsWith(exemptPath));
}

/**
 * Higher-Order Function qui enveloppe un handler de route API
 * et ajoute la validation CSRF
 *
 * @param handler - Le handler de route API à protéger
 * @returns Un nouveau handler avec protection CSRF
 *
 * @example
 * // Dans une route API (app/api/clients/route.ts)
 * export const POST = withCsrfProtection(
 *   async (request: NextRequest) => {
 *     const body = await request.json();
 *     // ... logique métier
 *     return NextResponse.json({ success: true });
 *   }
 * );
 *
 * @example
 * // Pour les routes avec params (app/api/clients/[id]/route.ts)
 * export const PUT = withCsrfProtection(
 *   async (request: NextRequest, { params }: { params: { id: string } }) => {
 *     const body = await request.json();
 *     // ... logique métier avec params.id
 *     return NextResponse.json({ success: true });
 *   }
 * );
 */
export function withCsrfProtection(handler: ApiRouteHandler): ApiRouteHandler {
  return async (request: NextRequest, context?: { params: Record<string, string> }) => {
    const { method, nextUrl } = request;
    const pathname = nextUrl.pathname;

    // Exemptions : ne pas valider CSRF pour certains chemins
    if (isExemptPath(pathname)) {
      return handler(request, context);
    }

    // Ne valider que les méthodes qui modifient les données
    if (!requiresCsrfProtection(method)) {
      return handler(request, context);
    }

    // Récupérer le token depuis le header
    const headerToken = request.headers.get(CSRF_HEADER_NAME);

    // Récupérer le token depuis le cookie
    const cookieToken = request.cookies.get(CSRF_COOKIE_NAME)?.value;

    // Valider le token CSRF
    if (!validateCsrfToken(headerToken, cookieToken)) {
      console.warn(`[CSRF] Token validation failed for ${method} ${pathname}`, {
        hasHeaderToken: !!headerToken,
        hasCookieToken: !!cookieToken,
        headerTokenPreview: headerToken?.substring(0, 8),
        cookieTokenPreview: cookieToken?.substring(0, 8),
      });

      return NextResponse.json(
        {
          error: 'CSRF token validation failed',
          message: 'Invalid or missing CSRF token. Please refresh the page and try again.',
          code: 'CSRF_TOKEN_INVALID',
        },
        { status: 403 }
      );
    }

    // Token valide, exécuter le handler original
    return handler(request, context);
  };
}

/**
 * Middleware alternatif qui peut être utilisé dans middleware.ts
 * pour une protection globale au niveau de Next.js
 *
 * NOTE: Actuellement non utilisé car nous préférons une approche
 * par route pour plus de flexibilité
 *
 * @param request - La requête Next.js
 * @returns La réponse Next.js
 *
 * @example
 * // Dans middleware.ts
 * export async function middleware(request: NextRequest) {
 *   // Vérifier l'authentification
 *   // ...
 *
 *   // Vérifier CSRF
 *   const csrfResponse = await csrfMiddleware(request);
 *   if (csrfResponse) return csrfResponse;
 *
 *   return NextResponse.next();
 * }
 */
export async function csrfMiddleware(
  request: NextRequest
): Promise<NextResponse | null> {
  const { method, nextUrl } = request;
  const pathname = nextUrl.pathname;

  // Ne protéger que les routes API
  if (!pathname.startsWith('/api/')) {
    return null;
  }

  // Exemptions
  if (isExemptPath(pathname)) {
    return null;
  }

  // Ne valider que les méthodes mutantes
  if (!requiresCsrfProtection(method)) {
    return null;
  }

  // Récupérer les tokens
  const headerToken = request.headers.get(CSRF_HEADER_NAME);
  const cookieToken = request.cookies.get(CSRF_COOKIE_NAME)?.value;

  // Valider
  if (!validateCsrfToken(headerToken, cookieToken)) {
    return NextResponse.json(
      {
        error: 'CSRF token validation failed',
        message: 'Invalid or missing CSRF token',
        code: 'CSRF_TOKEN_INVALID',
      },
      { status: 403 }
    );
  }

  // Token valide, continuer
  return null;
}

/**
 * Utilitaire pour ajouter des exemptions CSRF dynamiquement
 * Utile pour les webhooks ou intégrations tierces
 *
 * @param paths - Chemins à exempter
 *
 * @example
 * // Exempter les webhooks FedaPay
 * addCsrfExemption(['/api/webhooks/fedapay', '/api/webhooks/stripe']);
 */
export function addCsrfExemption(paths: string[]): void {
  CSRF_EXEMPT_PATHS.push(...paths);
}
