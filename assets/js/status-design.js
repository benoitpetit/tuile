import { BADGE_STYLES, FONTS, renderBadge } from './tile-engine.js';

// Meaning stays consistent across sources, themes and badge finishes.
export const STATUS_COLORS = {
  green: '#22c55e', blue: '#3b82f6', yellow: '#eab308',
  orange: '#f97316', red: '#ef4444', grey: '#6b7280'
};
const TONES = {
  good: ['green', 'check', 'none'],
  info: ['blue', 'tag', 'none'],
  active: ['blue', 'bolt', 'pulse'],
  waiting: ['yellow', 'clock', 'breath'],
  warning: ['yellow', 'eye', 'none'],
  degraded: ['orange', 'eye', 'none'],
  bad: ['red', 'eye', 'none'],
  neutral: ['grey', 'eye', 'none']
};

export function statusState(label, message, tone = 'neutral', detail = {}) {
  const [color, icon, animation] = TONES[tone];
  return { label, message, color, icon, animation, detail,
    cacheTTL: tone === 'active' || tone === 'waiting' ? 30 : 300 };
}

export function renderStatusBadge(state, params, theme) {
  const color = STATUS_COLORS[state.color] || STATUS_COLORS.grey;
  const accent = params.get('accent');
  const split = params.get('layout') !== 'inline';
  const finish = params.get('finish') || params.get('style');
  const font = params.get('font');
  return renderBadge({
    label: params.get('title') || params.get('label') || state.label,
    message: state.message,
    messageColor: color,
    segmentColor: split ? color : '',
    surfaceTint: params.get('accent2'),
    accent: /^#[0-9a-f]{6}$/i.test(accent || '') ? accent : color,
    icon: params.get('icon') || params.get('logo') || state.icon,
    style: BADGE_STYLES.includes(finish) ? finish : 'chip',
    font: Object.hasOwn(FONTS, font) ? font : 'sans',
    animation: params.get('animation') || state.animation,
    speed: Number(params.get('speed')) || 1,
    theme
  });
}
