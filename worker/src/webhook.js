/** Webhook GitHub → état stocké dans KV pour un affichage immédiat. */
import { mapBuildState } from './status.js';

const encoder = new TextEncoder();

const toHex = (buffer) => [...new Uint8Array(buffer)]
  .map((byte) => byte.toString(16).padStart(2, '0')).join('');

function equal(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Vérifie X-Hub-Signature-256 (HMAC-SHA256) avant de croire au payload. */
export async function verifySignature(body, header, secret) {
  if (!header || !secret || !header.startsWith('sha256=')) return false;
  const key = await crypto.subtle.importKey(
    'raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(body));
  return equal(header, `sha256=${toHex(signature)}`);
}

export const statusKey = (user, repo) =>
  `status:${String(user).toLowerCase()}/${String(repo).toLowerCase()}`;

export const secretKey = (user, repo) =>
  `secret:${String(user).toLowerCase()}/${String(repo).toLowerCase()}`;

/** Un secret par dépôt : plus besoin de partager un secret global entre projets. */
export async function writeSecret(kv, user, repo, secret) {
  if (!kv || !secret) return false;
  await kv.put(secretKey(user, repo), String(secret));
  return true;
}

export async function readSecret(kv, user, repo) {
  if (!kv) return null;
  return await kv.get(secretKey(user, repo));
}

/** Repli sur le secret global pour les webhooks déjà configurés. */
export async function resolveSecret(env, user, repo) {
  return (await readSecret(env.BUILD_STATE, user, repo)) || env.BUILD_TOKEN || null;
}

export async function storeStatus(kv, user, repo, state) {
  if (!kv) return false;
  await kv.put(statusKey(user, repo), JSON.stringify({ ...state, at: Date.now() }), {
    expirationTtl: 60 * 60 * 24 * 7
  });
  return true;
}

export async function readStatus(kv, user, repo) {
  if (!kv) return null;
  const raw = await kv.get(statusKey(user, repo));
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Événement workflow_run : on garde l'instant précis du changement d'état. */
export function stateFromWebhook(payload) {
  const run = payload?.workflow_run;
  if (!run) return null;
  return {
    ...mapBuildState(run),
    source: 'webhook',
    at: Date.now(),
    detail: {
      sha: run.head_sha,
      branch: run.head_branch,
      url: run.html_url,
      startedAt: run.run_started_at || run.created_at,
      concludedAt: run.updated_at
    }
  };
}
