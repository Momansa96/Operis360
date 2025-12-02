/**
 * Wrapper fetch avec gestion automatique de la protection CSRF
 *
 * Remplace l'utilisation standard de `fetch` dans l'application
 * en ajoutant automatiquement le token CSRF dans les headers
 * pour toutes les requêtes mutantes (POST, PUT, DELETE, PATCH)
 *
 * @module fetch-with-csrf
 */

import { CSRF_HEADER_NAME } from './csrf-constants';

/**
 * Cache en mémoire du token CSRF
 * Évite d'avoir à rappeler /api/csrf à chaque requête
 */
let csrfTokenCache: string | null = null;

/**
 * Flag pour éviter les appels multiples simultanés à /api/csrf
 */
let fetchingToken = false;

/**
 * Promise pour les appels en attente de token
 */
let tokenPromise: Promise<string> | null = null;

/**
 * Récupère le token CSRF depuis le serveur
 * Implémente un cache en mémoire et évite les appels redondants
 *
 * @param forceRefresh - Force le rafraîchissement du token même s'il existe en cache
 * @returns Le token CSRF
 *
 * @throws Error si impossible de récupérer le token
 */
async function getCsrfToken(forceRefresh = false): Promise<string> {
  // Si on a déjà un token en cache et qu'on ne force pas le refresh, le retourner
  if (csrfTokenCache && !forceRefresh) {
    return csrfTokenCache;
  }

  // Si un autre appel est déjà en train de récupérer le token, attendre
  if (fetchingToken && tokenPromise) {
    return tokenPromise;
  }

  // Marquer qu'on est en train de récupérer le token
  fetchingToken = true;

  // Créer la promise de récupération
  tokenPromise = (async () => {
    try {
      const response = await fetch('/api/csrf', {
        method: forceRefresh ? 'POST' : 'GET',
        credentials: 'same-origin', // Inclure les cookies
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to fetch CSRF token: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      if (!data.token) {
        throw new Error('CSRF token not found in response');
      }

      // Mettre à jour le cache
      csrfTokenCache = data.token;

      return data.token;
    } catch (error) {
      console.error('[CSRF] Error fetching token:', error);
      // Réinitialiser le cache en cas d'erreur
      csrfTokenCache = null;
      throw error;
    } finally {
      fetchingToken = false;
      tokenPromise = null;
    }
  })();

  return tokenPromise;
}

/**
 * Vérifie si une méthode HTTP nécessite un token CSRF
 *
 * @param method - La méthode HTTP
 * @returns true si la méthode nécessite CSRF
 */
function requiresCsrfToken(method: string): boolean {
  const mutatingMethods = ['POST', 'PUT', 'DELETE', 'PATCH'];
  return mutatingMethods.includes(method.toUpperCase());
}

/**
 * Vérifie si une URL est exemptée de la protection CSRF
 *
 * @param url - L'URL de la requête
 * @returns true si l'URL est exemptée
 */
function isExemptUrl(url: string): boolean {
  const exemptPaths = [
    '/api/auth/',
    '/api/csrf',
  ];

  return exemptPaths.some((path) => url.includes(path));
}

/**
 * Wrapper autour de fetch qui ajoute automatiquement le token CSRF
 *
 * Utilisation identique à fetch standard, mais avec protection CSRF automatique
 *
 * @param input - URL ou Request object
 * @param init - Options de la requête fetch
 * @returns Promise de la Response
 *
 * @example
 * // Remplacer fetch par fetchWithCsrf
 * const response = await fetchWithCsrf('/api/clients', {
 *   method: 'POST',
 *   headers: { 'Content-Type': 'application/json' },
 *   body: JSON.stringify({ nom: 'Nouveau client' })
 * });
 *
 * @example
 * // Les requêtes GET ne sont pas affectées
 * const response = await fetchWithCsrf('/api/clients');
 */
export async function fetchWithCsrf(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
  const method = init?.method || 'GET';

  // Si la requête ne nécessite pas de token CSRF, utiliser fetch standard
  if (!requiresCsrfToken(method) || isExemptUrl(url)) {
    return fetch(input, init);
  }

  try {
    // Récupérer le token CSRF
    const token = await getCsrfToken();
    console.log('[CSRF] Adding token to request:', {
      url,
      method,
      tokenPreview: token.substring(0, 8)
    });

    // Ajouter le token aux headers
    const headers = new Headers(init?.headers);
    headers.set(CSRF_HEADER_NAME, token);

    // Exécuter la requête avec le token
    const response = await fetch(input, {
      ...init,
      headers,
      credentials: 'same-origin', // Important : envoyer les cookies
    });

    // Si on reçoit un 403, c'est peut-être que le token a expiré
    // Essayer une fois de rafraîchir le token et réessayer
    if (response.status === 403) {
      const errorData = await response.json().catch(() => ({}));

      // Vérifier si c'est bien une erreur CSRF
      if (errorData.code === 'CSRF_TOKEN_INVALID') {
        console.warn('[CSRF] Token expired or invalid, refreshing and retrying...');

        // Rafraîchir le token
        const newToken = await getCsrfToken(true);

        // Réessayer avec le nouveau token
        headers.set(CSRF_HEADER_NAME, newToken);

        return fetch(input, {
          ...init,
          headers,
          credentials: 'same-origin', // Important : envoyer les cookies
        });
      }

      // Si ce n'est pas une erreur CSRF, retourner la réponse 403 originale
      return new Response(JSON.stringify(errorData), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return response;
  } catch (error) {
    console.error('[CSRF] Error in fetchWithCsrf:', error);
    throw error;
  }
}

/**
 * Invalide le cache du token CSRF
 * Utile après déconnexion ou pour forcer un rafraîchissement
 *
 * @example
 * // Après déconnexion
 * invalidateCsrfCache();
 */
export function invalidateCsrfCache(): void {
  csrfTokenCache = null;
  tokenPromise = null;
  fetchingToken = false;
}

/**
 * Pré-charge le token CSRF
 * Utile au montage de l'application pour éviter le délai de la première requête
 *
 * @example
 * // Au montage de l'application
 * useEffect(() => {
 *   preloadCsrfToken();
 * }, []);
 */
export async function preloadCsrfToken(): Promise<void> {
  try {
    await getCsrfToken();
    console.log('[CSRF] Token preloaded successfully');
  } catch (error) {
    console.error('[CSRF] Failed to preload token:', error);
  }
}
