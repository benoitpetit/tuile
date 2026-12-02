import {
  decodeHashConfig, normalizeBadge, normalizeConfig, renderBadge, renderTile
} from '../../assets/js/tile-engine.js';

const MAX_CONFIG_LENGTH = 8192;

/**
 * Rend une vignette à partir des paramètres d'une URL publique.
 * Le codage `c` est exactement celui des liens de partage du configurateur.
 * @param {URLSearchParams} params
 * @returns {{svg: string, isBadge: boolean, theme: string} | null}
 */
export function renderFromSearchParams(params) {
  const encoded = params.get('c');
  if (!encoded || encoded.length > MAX_CONFIG_LENGTH) return null;

  const raw = decodeHashConfig(encoded);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;

  const isBadge = typeof raw.label === 'string' && typeof raw.title !== 'string';
  const theme = params.get('theme') === 'light' ? 'light' : 'dark';
  const config = isBadge
    ? normalizeBadge({ ...raw, theme })
    : normalizeConfig({ ...raw, theme });
  const svg = isBadge ? renderBadge(config) : renderTile(config);

  return { svg, isBadge, theme };
}
