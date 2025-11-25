import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Pages publiques (sans authentification requise)
  const publicPaths = [
    '/login',
    '/signup',
    '/forgot-password',
    '/api/auth',
    '/home-page',
    '/cgu',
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

  // Vérifier l'authentification via le cookie JWT
  const token = req.cookies.get('authjs.session-token')?.value || req.cookies.get('__Secure-authjs.session-token')?.value;

  if (!token) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    // Décoder le JWT pour obtenir les informations utilisateur
    const secret = new TextEncoder().encode(process.env.AUTH_SECRET);
    const { payload } = await jwtVerify(token, secret);

    const userRole = payload.role as string | undefined;
    const subscriptionStatus = payload.subscriptionStatus as string | undefined;

    // Les administrateurs ont toujours accès complet
    if (userRole === 'admin') {
      return NextResponse.next();
    }

    // Si le compte n'est pas actif (pending, suspended, cancelled)
    if (subscriptionStatus !== 'active') {
      // Autoriser l'accès aux pages de paiement/activation
      if (isRestrictedAccessPath) {
        return NextResponse.next();
      }

      // Rediriger vers la page d'activation pour toutes les autres routes
      const pendingUrl = new URL('/pending-activation', req.url);
      return NextResponse.redirect(pendingUrl);
    }

    // Compte actif : accès complet
    return NextResponse.next();
  } catch (error) {
    // Token invalide, rediriger vers login
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};