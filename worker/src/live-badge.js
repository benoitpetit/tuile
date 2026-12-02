/** Endpoint de badges dynamiques de style shields.io, rendu par le moteur tuile. */
import { renderBadge } from '../../assets/js/tile-engine.js';
import { liveConfig } from './live-config.js';

export const NAMED_COLORS = {
  green: '#22c55e', brightgreen: '#4ade80', red: '#ef4444', orange: '#f97316',
  yellow: '#eab308', blue: '#3b82f6', cyan: '#06b6d4', purple: '#8b5cf6',
  pink: '#ec4899', grey: '#6b7280', gray: '#6b7280', white: '#e5e7eb'
};

const decodePart = (value) => decodeURIComponent(value)
  .replace(/--/g, '\u0000').replace(/_/g, ' ').replace(/\u0000/g, '-');

/** /badge/label-message-color → { label, message, color } */
export function parseBadgePath(pathname) {
  const raw = String(pathname || '').replace(/^\/badge\/?/, '').split('/')[0];
  if (!raw) return null;
  const last = raw.lastIndexOf('-');
  const before = raw.lastIndexOf('-', last - 1);
  if (last < 1 || before < 1) return null;
  try {
    return {
      label: decodePart(raw.slice(0, before)),
      message: decodePart(raw.slice(before + 1, last)),
      color: decodePart(raw.slice(last + 1))
    };
  } catch {
    return null;
  }
}

export function renderDynamicBadge(params, theme = 'dark') {
  const cfg = liveConfig(params);
  const fromPath = parseBadgePath(params.get('path') || '');
  const label = String(params.get('label') || fromPath?.label || 'badge').slice(0, 28) || 'badge';
  const message = String(params.get('message') || fromPath?.message || '').slice(0, 28);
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
    style: cfg.finish,
    theme
  });
}
