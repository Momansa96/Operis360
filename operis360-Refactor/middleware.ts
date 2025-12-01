import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Pages publiques (sans authentification requise)
  const publicPaths = [
    '/login',
    '/signup',
    '/forgot-password',
    '/reset-password',
    '/verify-email',
    '/api/auth',
    '/home-page',
    '/cgu',
    '/mentions-legales',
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

  // Autoriser les pages publiques
  if (isPublicPath) {
    return NextResponse.next();
  }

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
  // La vérification du rôle et du statut d'abonnement se fera côté serveur
  // via les composants qui utilisent useSession()
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};