/** Hôtes Gitea/Forgejo suggérés ; toute autre instance publique est acceptée. */
export const GITEA_HOST_PRESETS = ['gitea.com', 'codeberg.org'];

/**
 * Normalise un hôte saisi (nom d'hôte ou URL https) vers `host[:port]`.
 * Retourne '' pour toute cible privée, avec identifiants, ou non-HTTPS.
 */
export function normalizeGiteaHost(value) {
  let raw = String(value ?? '').trim();
  if (!raw) return '';
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) {
    if (!/^https:\/\//i.test(raw)) return '';
    let url;
    try { url = new URL(raw); } catch { return ''; }
    if (url.username || url.password || url.pathname !== '/' || url.search || url.hash) return '';
    raw = url.host;
  }
  if (!/^[A-Za-z0-9][A-Za-z0-9.-]*(?::\d{1,5})?$/.test(raw)) return '';
  const [name, port] = raw.split(':');
  if (port && (Number(port) < 1 || Number(port) > 65535)) return '';
  const host = name.replace(/\.+$/, '').toLowerCase();
  if (!host || host.startsWith('[') || /^[\d.]+$/.test(host) || host.length > 253
    || host === 'localhost' || host.endsWith('.localhost')
    || host.endsWith('.local') || host.endsWith('.internal')) return '';
  return port ? `${host}:${port}` : host;
}