/**
 * Constantes CSRF partagées entre client et serveur
 *
 * Ce fichier ne contient que des constantes (pas de code serveur)
 * et peut être importé partout (client et serveur)
 */

/**
 * Nom du cookie contenant le token CSRF
 */
export const CSRF_COOKIE_NAME = 'csrf-token';

/**
 * Nom du header HTTP contenant le token CSRF
 */
export const CSRF_HEADER_NAME = 'X-CSRF-Token';

/**
 * Durée de vie du cookie CSRF (24 heures en secondes)
 */
export const CSRF_COOKIE_MAX_AGE = 60 * 60 * 24;
