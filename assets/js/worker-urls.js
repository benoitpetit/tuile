/**
 * Résolution des URLs du service de rendu.
 *
 * En production, les liens pointent vers le Worker déployé. En mode local
 * (`?local=1` sur une page locale), ils pointent vers une instance locale de
 * Wrangler, pour tester sans conserver le quota du Worker de production.
 *
 * Si `?local=1` est ajouté à la main sur une page de production, le mode local
 * est bloqué : les pages retombent sur le Worker de production, et le
 * configurateur remplace les liens publics par un badge de secours explicatif.
 */
export const PROD_WORKER_BASE = 'https://tuile-svg.devbyben.workers.dev';
export const LOCAL_WORKER_BASE = 'http://127.0.0.1:8787';
export const PROD_PAGES_BASE = 'https://benoitpetit.github.io/tuile/';
export const FALLBACK_BADGE_PATH = 'assets/fallback/local-mode-fallback.svg';

const LOCAL_HOSTNAMES = new Set(['localhost', '127.0.0.1', '::1', '[::1]']);

export function localWorkerMode() {
  if (typeof location === 'undefined') return false;
  try {
    return new URLSearchParams(location.search).has('local');
  } catch {
    return false;
  }
}

export function isLocalHost() {
  if (typeof location === 'undefined') return false;
  return LOCAL_HOSTNAMES.has(location.hostname);
}

/** `?local=1` présent, mais sur un hôte qui ne peut pas servir le Worker local. */
export function localWorkerBlocked() {
  return localWorkerMode() && !isLocalHost();
}

function localWorkerUsable() {
  return localWorkerMode() && isLocalHost();
}

export function workerBase(path = '/') {
  const base = localWorkerUsable() ? LOCAL_WORKER_BASE : PROD_WORKER_BASE;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

export function publicBase() {
  if (typeof location === 'undefined') return PROD_PAGES_BASE;
  if (localWorkerUsable()) return `${location.origin}/`;
  if (location.hostname === 'benoitpetit.github.io') return PROD_PAGES_BASE;
  return `${location.origin}/`;
}

export function fallbackBadgeUrl(base) {
  return `${base.replace(/\/?$/, '/')}${FALLBACK_BADGE_PATH}`;
}