/**
 * Route API pour la gestion des tokens CSRF
 *
 * GET /api/csrf - Génère et retourne un nouveau token CSRF
 *
 * Cette route est appelée automatiquement au montage de l'application
 * et chaque fois qu'un token doit être rafraîchi (après expiration ou erreur 403)
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateCsrfToken, createCsrfCookieOptions } from '@/lib/csrf';
import { CSRF_COOKIE_NAME } from '@/lib/csrf-constants';

/**
 * GET /api/csrf
 *
 * Génère un nouveau token CSRF, le stocke dans un cookie httpOnly
 * et le retourne au client pour inclusion dans les futurs headers
 *
 * @returns JSON avec le token CSRF
 *
 * @example
 * // Côté client
 * const response = await fetch('/api/csrf');
 * const { token } = await response.json();
 * // Le cookie est automatiquement défini par le navigateur
 */
export async function GET(request: NextRequest) {
  try {
    // Vérifier s'il existe déjà un token valide dans les cookies
    let token = request.cookies.get(CSRF_COOKIE_NAME)?.value;

    // Si pas de token, en générer un nouveau
    if (!token) {
      token = generateCsrfToken();
    }

    // Créer la réponse avec le token
    const response = NextResponse.json(
      {
        token,
        expiresIn: 60 * 60 * 24, // 24 heures en secondes
        message: 'CSRF token generated successfully',
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, must-revalidate',
          Pragma: 'no-cache',
        },
      }
    );

    // Définir le cookie dans la réponse
    response.cookies.set(CSRF_COOKIE_NAME, token, createCsrfCookieOptions());

    return response;
  } catch (error: any) {
    console.error('[CSRF] Error generating token:', error);

    return NextResponse.json(
      {
        error: 'Failed to generate CSRF token',
        details: error.message,
      },
      { status: 500 }
    );
  }
}

/**
 * POST /api/csrf
 *
 * Force le renouvellement du token CSRF
 * Utile après une déconnexion ou pour invalider un token potentiellement compromis
 *
 * @returns JSON avec le nouveau token CSRF
 *
 * @example
 * // Côté client - renouveler le token
 * const response = await fetch('/api/csrf', { method: 'POST' });
 * const { token } = await response.json();
 */
export async function POST(request: NextRequest) {
  try {
    // Toujours générer un nouveau token
    const token = generateCsrfToken();

    // Créer la réponse avec le token
    const response = NextResponse.json(
      {
        token,
        expiresIn: 60 * 60 * 24,
        message: 'CSRF token renewed successfully',
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store, must-revalidate',
          Pragma: 'no-cache',
        },
      }
    );

    // Définir le cookie dans la réponse
    response.cookies.set(CSRF_COOKIE_NAME, token, createCsrfCookieOptions());

    return response;
  } catch (error: any) {
    console.error('[CSRF] Error renewing token:', error);

    return NextResponse.json(
      {
        error: 'Failed to renew CSRF token',
        details: error.message,
      },
      { status: 500 }
    );
  }
}
