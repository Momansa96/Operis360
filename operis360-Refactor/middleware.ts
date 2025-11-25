import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Pages publiques (sans authentification requise)
  const publicPaths = [
    '/login',
    '/signup',
    '/forgot-password',
    '/api/auth',
    '/home-page',
    '/pending-activation',
    '/checkout',
    '/payment-success',
    '/pricing',
    '/', // Page d'accueil racine
  ];

  const isPublicPath = publicPaths.some(path => pathname === path || pathname.startsWith(path + '/'));

  if (isPublicPath) {
    return NextResponse.next();
  }

  // Vérifier si l'utilisateur est authentifié via le cookie de session
  const token = req.cookies.get('authjs.session-token') ||
                req.cookies.get('__Secure-authjs.session-token');

  if (!token) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};