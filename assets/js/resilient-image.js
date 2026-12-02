/**
 * Les images dynamiques sont servies par le Worker Cloudflare. Pendant une
 * propagation de déploiement, un colo peut encore répondre 404 : on réessaie
 * avec un paramètre qui contourne le cache, puis on laisse l'état d'erreur.
 */
export function retryOnError(img, attempts = 2) {
  if (!img) return;
  let tries = 0;
  img.addEventListener('error', () => {
    if (tries >= attempts) return;
    tries++;
    const url = new URL(img.src, location.href);
    url.searchParams.set('retry', `${Date.now()}-${tries}`);
    img.src = url.toString();
  });
}

export function retryAll(root, attempts = 2) {
  root?.querySelectorAll('img').forEach((img) => retryOnError(img, attempts));
}
