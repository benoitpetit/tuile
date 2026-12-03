/**
 * Options partagées par les vignettes live (stats, charts) et le
 * configurateur : mêmes polices, mêmes couleurs hex, même convention
 * d'animation (classe `<u>-anim` respectant prefers-reduced-motion).
 */
import { FONTS, ICONS } from '../../assets/js/tile-engine.js';
import { BRAND_ICONS } from '../../assets/js/brand-icons.js';

const ANIMATIONS = ['none', 'pulse', 'blink', 'shimmer', 'float', 'trace', 'breath', 'orbit', 'wobble', 'spin'];
const ANIM_ALIASES = { scan: 'shimmer' };
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const hex = (value) => /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : '';

export const LIVE_FIELD_LIMITS = { title: 42, subtitle: 80 };

/** Champs tronqués par les bornes de rendu, pour un en-tête explicite. */
export function truncatedLiveFields(params) {
  return Object.entries(LIVE_FIELD_LIMITS)
    .filter(([field, max]) => String(params.get(field) || '').length > max)
    .map(([field]) => field);
}

export function liveConfig(params) {
  const font = String(params.get('font') || '');
  const animation = String(params.get('animation') || '');
  const icon = String(params.get('icon') || '');
  const speed = Number(params.get('speed'));
  const chips = String(params.get('chips') || '').split(',')
    .map((chip) => chip.trim()).filter(Boolean).slice(0, 4);

  return {
    accent: hex(String(params.get('accent') || '').trim()),
    accent2: hex(String(params.get('accent2') || '').trim()),
    font: FONTS[font] ? font : 'sans',
    animation: Object.hasOwn(ANIM_ALIASES, animation) ? ANIM_ALIASES[animation]
      : (ANIMATIONS.includes(animation) ? animation : 'none'),
    speed: Number.isFinite(speed) && speed > 0 ? clamp(speed, .25, 4) : 1,
    title: String(params.get('title') || '').slice(0, LIVE_FIELD_LIMITS.title),
    metric: params.get('metric') || '',
    subtitle: String(params.get('subtitle') || '').slice(0, LIVE_FIELD_LIMITS.subtitle),
    chips,
    icon: (ICONS[icon] || BRAND_ICONS[icon]) ? icon : '',
    finish: ['chip', 'soft', 'outline', 'flat'].includes(String(params.get('finish') || ''))
      ? params.get('finish') : 'chip'
  };
}

export const fontFamily = (name) => FONTS[name] || FONTS.sans;

/** Même rendu d'icône que le moteur : logos pleins, icônes génériques au trait. */
export function iconMarkup(cfg, x, y, size, color) {
  if (!cfg.icon) return '';
  const brand = !!BRAND_ICONS[cfg.icon];
  const path = brand ? `<path d="${BRAND_ICONS[cfg.icon].path}"/>` : ICONS[cfg.icon];
  if (!path) return '';
  const attrs = brand
    ? `fill="${color}"`
    : `fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"`;
  return `<g transform="translate(${Math.round((x - size / 2) * 100) / 100} ${Math.round((y - size / 2) * 100) / 100}) scale(${Math.round(size / 24 * 100) / 100})" ${attrs}>${path}</g>`;
}

export function palette(base, cfg) {
  return {
    ...base,
    accent: cfg.accent || base.accent,
    accent2: cfg.accent2 || base.accent2 || base.accent
  };
}

export const speedSeconds = (cfg, seconds) =>
  Math.round(seconds / cfg.speed * 100) / 100;

export function animationClass(u, cfg) {
  return cfg.animation && cfg.animation !== 'none' ? `${u}-${cfg.animation} ${u}-anim` : '';
}

/** Feuille de style d'animation, avec la même règle reduced-motion que le moteur. */
export function animationCss(u, cfg) {
  const css = [];
  const d = (seconds) => speedSeconds(cfg, seconds);
  if (cfg.animation === 'pulse') {
    css.push(`@keyframes ${u}-pulse{0%,100%{opacity:.55}50%{opacity:1}}`);
    css.push(`.${u}-pulse{animation:${u}-pulse ${d(2)}s ease-in-out infinite}`);
  } else if (cfg.animation === 'blink') {
    css.push(`@keyframes ${u}-blink{0%,49%{opacity:1}50%,100%{opacity:.2}}`);
    css.push(`.${u}-blink{animation:${u}-blink ${d(1.2)}s steps(1) infinite}`);
  } else if (cfg.animation === 'shimmer') {
    css.push(`@keyframes ${u}-shimmer{0%,100%{opacity:.4}50%{opacity:1}}`);
    css.push(`.${u}-shimmer{animation:${u}-shimmer ${d(2.4)}s ease-in-out infinite}`);
  } else if (cfg.animation === 'float') {
    css.push(`@keyframes ${u}-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}`);
    css.push(`.${u}-float{animation:${u}-float ${d(4)}s ease-in-out infinite;transform-box:fill-box;transform-origin:center}`);
  } else if (cfg.animation === 'breath') {
    css.push(`@keyframes ${u}-breath{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}`);
    css.push(`.${u}-breath{animation:${u}-breath ${d(3)}s ease-in-out infinite;transform-box:fill-box;transform-origin:center}`);
  } else if (cfg.animation === 'trace') {
    css.push(`@keyframes ${u}-trace{to{stroke-dashoffset:-32}}`);
    css.push(`.${u}-trace{stroke-dasharray:8 10;animation:${u}-trace ${d(2)}s linear infinite}`);
  } else if (cfg.animation === 'orbit') {
    css.push(`@keyframes ${u}-orbit{to{transform:rotate(360deg)}}`);
    css.push(`.${u}-orbit{animation:${u}-orbit ${d(12)}s linear infinite;transform-box:fill-box;transform-origin:center}`);
  } else if (cfg.animation === 'wobble') {
    css.push(`@keyframes ${u}-wobble{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}`);
    css.push(`.${u}-wobble{animation:${u}-wobble ${d(3)}s ease-in-out infinite;transform-box:fill-box;transform-origin:center}`);
  } else if (cfg.animation === 'spin') {
    css.push(`@keyframes ${u}-spin{to{transform:rotate(360deg)}}`);
    css.push(`.${u}-spin{animation:${u}-spin ${d(4)}s linear infinite;transform-box:fill-box;transform-origin:center}`);
  }
  css.push(`@media(prefers-reduced-motion:reduce){.${u}-anim{animation:none!important}}`);
  return css;
}
