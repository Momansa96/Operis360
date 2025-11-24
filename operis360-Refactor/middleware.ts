import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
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

  // Vérifier si l'utilisateur est authentifié
  if (!req.auth) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};