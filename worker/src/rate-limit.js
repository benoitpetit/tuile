/**
 * Quotas par client sur les endpoints qui appellent des fournisseurs tiers.
 * Compteur à fenêtre fixe dans un KV dédié : simple, bon marché, et fail-open
 * si le KV est indisponible (un badge ne doit jamais casser un README).
 */
const WINDOW_SECONDS = 60;
const EXTRA_TTL = 30;
const encoder = new TextEncoder();

export const RATE_LIMITS = { stats: 30, chart: 30, status: 120, dynamic: 30, raster: 30 };

export function clientAddress(request) {
  return String(
    request.headers.get('CF-Connecting-IP')
    || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || 'local'
  );
}

async function fingerprint(address) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(address));
  return [...new Uint8Array(digest)].slice(0, 8)
    .map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * @returns {{allowed: boolean, retryAfter?: number}}
 */
export async function checkRateLimit(request, env, family, now = Date.now()) {
  const limit = RATE_LIMITS[family];
  if (!limit || !env?.TUILE_RATE_LIMIT) return { allowed: true };

  const seconds = Math.floor(now / 1000);
  const window = Math.floor(seconds / WINDOW_SECONDS);
  const key = `rl:${family}:${window}:${await fingerprint(clientAddress(request))}`;

  try {
    const count = Number(await env.TUILE_RATE_LIMIT.get(key)) || 0;
    if (count >= limit) {
      return {
        allowed: false,
        retryAfter: Math.max(1, (window + 1) * WINDOW_SECONDS - seconds)
      };
    }
    await env.TUILE_RATE_LIMIT.put(key, String(count + 1), {
      expirationTtl: WINDOW_SECONDS + EXTRA_TTL
    });
    return { allowed: true };
  } catch {
    // KV outage or eviction: serve the badge rather than break the README.
    return { allowed: true };
  }
}
