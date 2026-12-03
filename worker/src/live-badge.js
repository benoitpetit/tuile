/** Endpoint de badges dynamiques de style shields.io, rendu par le moteur tuile. */
import { renderBadge } from '../../assets/js/tile-engine.js';
import { liveConfig } from './live-config.js';

export const NAMED_COLORS = {
  green: '#22c55e', brightgreen: '#4ade80', red: '#ef4444', orange: '#f97316',
  yellow: '#eab308', blue: '#3b82f6', cyan: '#06b6d4', purple: '#8b5cf6',
  pink: '#ec4899', grey: '#6b7280', gray: '#6b7280', white: '#e5e7eb'
};

// Shields escape rules: `--` is a literal hyphen, `_` a space, `__` an
// underscore. Mask the escaped hyphen BEFORE splitting on separators.
const HYPHEN = '\u0001';
const UNDERSCORE = '\u0002';
export const BADGE_FIELD_LIMITS = { label: 28, message: 28 };

function decodePart(value) {
  let out = String(value ?? '');
  // Some agents double-encode spaces (%2520): decode at most twice, never loop forever.
  for (let i = 0; i < 2; i++) {
    try {
      const next = decodeURIComponent(out);
      if (next === out) break;
      out = next;
    } catch {
      break;
    }
  }
  return out.split('__').join(UNDERSCORE)
    .replace(/_/g, ' ')
    .split(UNDERSCORE).join('_')
    .split(HYPHEN).join('-');
}

const maskHyphens = (raw) => raw.split('--').join(HYPHEN).replace(/%2d/ig, HYPHEN);

const colorValue = (value) => {
  const raw = String(value || '').trim().toLowerCase();
  return /^#[0-9a-f]{6}$/.test(raw) ? raw : (NAMED_COLORS[raw] || '');
};

/** /badge/label-message-color → { label, message, color } */
export function parseBadgePath(pathname) {
  const raw = String(pathname || '').replace(/^\/badge\/?/, '').split('/')[0].replace(/\.png$/i, '');
  if (!raw) return null;
  const masked = maskHyphens(raw);
  const last = masked.lastIndexOf('-');
  const before = masked.lastIndexOf('-', last - 1);
  if (last < 1 || before < 1) return null;
  return {
    label: decodePart(masked.slice(0, before)),
    message: decodePart(masked.slice(before + 1, last)),
    color: decodePart(masked.slice(last + 1))
  };
}

/** Champs tronqués par les limites de rendu, pour un en-tête explicite. */
export function truncatedBadgeFields(params) {
  const fromPath = parseBadgePath(params.get('path') || '');
  const values = {
    label: String(params.get('label') ?? fromPath?.label ?? ''),
    message: String(params.get('message') ?? fromPath?.message ?? '')
  };
  return Object.entries(BADGE_FIELD_LIMITS)
    .filter(([field, max]) => values[field].length > max)
    .map(([field]) => field);
}

export function renderDynamicBadge(params, theme = 'dark') {
  const cfg = liveConfig(params);
  const fromPath = parseBadgePath(params.get('path') || '');
  const label = String(params.get('label') || fromPath?.label || 'badge')
    .slice(0, BADGE_FIELD_LIMITS.label) || 'badge';
  const message = String(params.get('message') || fromPath?.message || '')
    .slice(0, BADGE_FIELD_LIMITS.message);
  const color = String(params.get('color') || fromPath?.color || '').trim();
  const accent = /^#[0-9a-f]{6}$/i.test(color)
    ? color.toLowerCase()
    : (NAMED_COLORS[color.toLowerCase()] || '');

  return renderBadge({
    ...cfg,
    label,
    message,
    icon: params.get('logo') || cfg.icon,
    accent: accent || cfg.accent,
    labelColor: colorValue(params.get('labelColor') || params.get('colorA')),
    logoColor: colorValue(params.get('logoColor')),
    messageColor: colorValue(params.get('messageColor')),
    style: String(params.get('style') || cfg.finish),
    theme
  });
}
