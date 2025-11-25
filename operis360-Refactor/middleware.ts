import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

export default auth(async (req) => {
  const { pathname } = req.nextUrl;

  // Pages publiques (sans authentification requise)
  const publicPaths = [
    '/login',
    '/signup',
    '/forgot-password',
    '/api/auth',
    '/home-page',
    '/cgu', // Conditions générales d'utilisation
    '/', // Page d'accueil racine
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

  // Vérifier si l'utilisateur est authentifié
  if (!req.auth) {
    const loginUrl = new URL('/login', req.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Vérifier le rôle et le statut d'abonnement
  const userRole = req.auth.user?.role;
  const subscriptionStatus = req.auth.user?.subscriptionStatus;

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
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};