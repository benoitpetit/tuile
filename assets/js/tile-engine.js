/**
 * tuile — moteur de rendu SVG.
 *
 * Fonction pure, sans DOM : utilisable dans le navigateur (configurateur)
 * et dans Node (génération des tuiles statiques de la galerie).
 */
import { BRAND_ICONS } from './brand-icons.js';

/** Tracé d'une icône, générique ou logo d'une marque (simple-icons). */
export function iconPath(key) {
  if (Object.prototype.hasOwnProperty.call(ICONS, key)) return ICONS[key];
  const brand = BRAND_ICONS[key];
  return brand ? `<path d="${brand.path}"/>` : '';
}

export function isIcon(key) {
  return Object.prototype.hasOwnProperty.call(ICONS, key) || Object.prototype.hasOwnProperty.call(BRAND_ICONS, key);
}

export const PALETTES = {
  dark: {
    bg: '#0d1117', bg2: '#161c26', surface: '#151b25', surface2: '#222b39',
    text: '#f3f6fa', muted: '#93a1b3', border: '#2c3748', line: '#32322f', grid: '#ffffff',
    accent: '#e08a63', accent2: '#f3bd75', onAccent: '#17100c'
  },
  light: {
    bg: '#fbf7f3', bg2: '#f0e7de', surface: '#ffffff', surface2: '#f6ede4',
    text: '#1d1b19', muted: '#6d645c', border: '#e2d5c8', line: '#d4d4ce', grid: '#c2663f',
    accent: '#c2663f', accent2: '#e2a15e', onAccent: '#ffffff'
  }
};

export const FONTS = {
  sans: "system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif",
  mono: "ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace",
  serif: "Georgia,'Times New Roman',serif"
};

/** Icônes vectorielles dessinées à la main : pas de police externe, pas d'emoji. */
export const ICONS = {
  none: '',
  tile: '<path d="M3 9.5 12 4l9 5.5-9 5.5-9-5.5Z"/><path d="m3 14.5 9 5.5 9-5.5"/>',
  spark: '<path d="M12 2.5 14.6 9l6.4 2.6-6.4 2.6L12 20.5 9.4 14.2 3 11.6 9.4 9 12 2.5Z"/>',
  code: '<path d="m8.5 7-5 5 5 5M15.5 7l5 5-5 5M13.5 4l-3 16"/>',
  terminal: '<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="m6.5 9 3 3-3 3M12 15h5"/>',
  rocket: '<path d="M12 2.5c3.7 2 6 5.7 6 10.2L12 17l-6-4.3C6 8.2 8.3 4.5 12 2.5Z"/><circle cx="12" cy="10" r="2"/><path d="m8 16-2 4 4-1.5M16 16l2 4-4-1.5"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/>',
  bolt: '<path d="M13.5 2.5 5 13h6l-1.5 8.5L19 11h-6l.5-8.5Z"/>',
  heart: '<path d="M12 20.5 4.2 12.8a4.8 4.8 0 0 1 6.8-6.8l1 1 1-1a4.8 4.8 0 0 1 6.8 6.8L12 20.5Z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.4 4 5.4 4 9s-1.4 6.6-4 9c-2.6-2.4-4-5.4-4-9s1.4-6.6 4-9Z"/>',
  cube: '<path d="m12 2.8 8 4.6v9.2l-8 4.6-8-4.6V7.4l8-4.6Z"/><path d="m4 7.4 8 4.6 8-4.6M12 12v9.2"/>',
  branch: '<circle cx="7" cy="5.5" r="2.5"/><circle cx="17" cy="8" r="2.5"/><circle cx="7" cy="18.5" r="2.5"/><path d="M7 8v8M9.5 6.7c3.5.6 5 1.1 5 1.3"/>',
  chart: '<path d="M3 20.5h18M6 17V9m6 8V4m6 13v-6"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  book: '<path d="M12 6.5C9.5 4.7 6.5 4 3 4v15c3.5 0 6.5.7 9 2.5 2.5-1.8 5.5-2.5 9-2.5V4c-3.5 0-6.5.7-9 2.5Z"/><path d="M12 6.5v15"/>',
  shield: '<path d="M12 3 4.5 6v6c0 4.6 3 8 7.5 9.5 4.5-1.5 7.5-4.9 7.5-9.5V6L12 3Z"/><path d="m9 12 2 2 4-4"/>',
  eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
  database: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6M4 11.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
  server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
  cloud: '<path d="M7 18h10a4.5 4.5 0 0 0 .3-9A6 6 0 0 0 6 10.2 4 4 0 0 0 7 18Z"/>',
  browser: '<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M2.5 9h19M6 6.5h.01M9 6.5h.01"/>',
  mobile: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18h1.5a2 2 0 0 0 1.4-3.4 2 2 0 0 1 1.4-3.4H18a3 3 0 0 0 3-3A9 9 0 0 0 12 3Z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
  wrench: '<path d="M20 6.5a5 5 0 0 1-6.4 6.4L6 20.5 3.5 18l7.6-7.6A5 5 0 0 1 17.5 4l-3 3 2.5 2.5 3-3Z"/>',
  flag: '<path d="M5 21V4m0 1c3-2 5 2 8 0s5-2 6-1v10c-1-1-3-1-6 1s-5-2-8 0"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
  tag: '<path d="M3 11.5 11.5 3H20v8.5L11.5 20 3 11.5Z"/><circle cx="16" cy="8" r="1.4"/>',
  package: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5v-9Z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9M7.5 5.2l9 4.6"/>',
  circle: '<circle cx="12" cy="12" r="8.5"/>',
  square: '<rect x="4" y="4" width="16" height="16" rx="2"/>',
  triangle: '<path d="M12 3.5 21 19.5H3L12 3.5Z"/>',
  warning: '<path d="M12 3 21 20H3L12 3Z"/><path d="M12 9v5"/><path d="M12 17.5v.01"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  link: '<path d="M10 13.5a4 4 0 0 0 5.7 0l2.3-2.3a4 4 0 1 0-5.7-5.7L11 7"/><path d="M14 10.5a4 4 0 0 0-5.7 0L6 12.8a4 4 0 1 0 5.7 5.7l1.3-1.3"/>',
  download: '<path d="M12 3v12m0 0 4-4m-4 4-4-4M4 19h16"/>',
  upload: '<path d="M12 21V9m0 0 4 4m-4-4-4 4M4 5h16"/>'
};

export const STYLE_IDS = ['solstice', 'terminal', 'neon', 'paper', 'stack', 'orbit', 'progress', 'bars', 'trace', 'agent', 'metrics', 'status', 'spark', 'heatmap'];
/** Uniquement des boucles continues : aucune animation d'entrée. */
export const ANIMATIONS = ['shimmer', 'pulse', 'float', 'orbit', 'scan', 'blink', 'trace', 'none'];
const ANIM_ALIASES = {
  typing: 'scan', reveal: 'shimmer', draw: 'pulse', pop: 'float', grow: 'shimmer',
  wobble: 'float', spin: 'orbit', breath: 'pulse'
};
/** Animations rendues nativement par chaque style ; les autres passent par genericAnimations. */
export const STYLE_ANIMATIONS = {
  solstice: ['shimmer', 'float'],
  terminal: ['scan', 'blink'],
  neon: ['pulse'],
  paper: ['float'],
  stack: ['float'],
  orbit: ['orbit', 'pulse'],
  progress: ['shimmer', 'pulse'],
  bars: ['float', 'pulse'],
  trace: ['trace'],
  agent: ['pulse', 'trace', 'orbit'],
  metrics: ['pulse', 'float'],
  status: ['pulse', 'blink', 'shimmer'],
  spark: ['pulse', 'float'],
  heatmap: ['shimmer', 'pulse']
};

/** Formats uniques du catalogue : aucune tuile ne change de dimensions. */
export const HEADER_SIZE = { width: 960, height: 200, radius: 6 };
export const BADGE_SIZE = { height: 34, radius: 4 };

export const DEFAULTS = {
  style: 'solstice',
  title: 'My Project',
  subtitle: 'Built with care, shared freely',
  theme: 'dark',
  font: 'sans',
  accent: '',
  accent2: '',
  icon: 'tile',
  customIcon: '',
  chips: ['v1.0', 'MIT'],
  progress: 72,
  animation: 'shimmer',
  speed: 1,
  width: HEADER_SIZE.width,
  height: HEADER_SIZE.height,
  radius: HEADER_SIZE.radius
};

const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const num = (n) => Math.round(Number(n) * 100) / 100;
const clamp = (n, a, b) => Math.min(b, Math.max(a, Number(n) || a));

/**
 * Largeur approximative mais réaliste d'une chaîne dans la police système.
 * Une estimation uniforme (0.58 em par lettre) surdimensionne les libellés
 * contenant des chiffres, des points ou des espaces — et laisse alors un
 * vide plus grand à droite qu'à gauche dans la vignette.
 */
const ADVANCES = {
  a: .57, b: .62, c: .58, d: .62, e: .59, f: .39, g: .63, h: .61, i: .26,
  j: .26, k: .57, l: .30, m: .90, n: .61, o: .61, p: .62, q: .62, r: .40,
  s: .55, t: .35, u: .61, v: .59, w: .84, x: .57, y: .59, z: .57,
  A: .73, B: .66, C: .74, D: .72, E: .61, F: .59, G: .75, H: .75, I: .28,
  J: .58, K: .70, L: .57, M: .92, N: .76, O: .77, P: .65, Q: .77, R: .65,
  S: .65, T: .66, U: .74, V: .73, W: 1.02, X: .72, Y: .71, Z: .65,
  '0': .66, '1': .42, '2': .62, '3': .64, '4': .67, '5': .61, '6': .64,
  '7': .58, '8': .64, '9': .64,
  ' ': .25, '.': .32, ',': .28, ':': .28, ';': .28, '!': .32, "'": .20,
  '"': .42, '-': .36, '_': .50, '/': .40, '+': .62, '#': .66
};

function measureText(str, size, mono = false) {
  if (mono) return str.length * size * .6;
  let em = 0;
  for (const ch of String(str)) {
    if (ADVANCES[ch] !== undefined) { em += ADVANCES[ch]; continue; }
    const base = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    em += ADVANCES[base] ?? (/[A-Z]/.test(ch) ? .70 : /[a-z]/.test(ch) ? .60 : .50);
  }
  return em * size;
}

function shade(hex, amount) {
  let h = String(hex).replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(h)) return hex;
  const v = parseInt(h, 16);
  const parts = [(v >> 16) + amount, ((v >> 8) & 255) + amount, (v & 255) + amount];
  return '#' + parts.map((x) => clamp(x, 0, 255).toString(16).padStart(2, '0')).join('');
}

function composite(fg, bg, alpha) {
  const a = toRgb(fg), b = toRgb(bg);
  return '#' + a.map((v, i) => Math.round(v * alpha + b[i] * (1 - alpha)).toString(16).padStart(2, '0')).join('');
}
function toRgb(hex) {
  let h = String(hex).replace('#', '');
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
function luminance(hex) {
  const [r, g, b] = toRgb(hex).map((v) => {
    const s = v / 255;
    return s <= .03928 ? s / 12.92 : Math.pow((s + .055) / 1.055, 2.4);
  });
  return .2126 * r + .7152 * g + .0722 * b;
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + .05) / (lo + .05);
}
/** Renvoie une variante lisible sur `bg`, en assombrissant ou en éclaircissant. */
function readable(hex, bg, min = 4.5) {
  if (contrast(hex, bg) >= min) return hex;
  for (let amount = 5; amount <= 160; amount += 5) {
    const dark = shade(hex, -amount);
    if (contrast(dark, bg) >= min) return dark;
    const light = shade(hex, amount);
    if (contrast(light, bg) >= min) return light;
  }
  return luminance(bg) > .5 ? '#101010' : '#ffffff';
}
/** Assombrit assez pour que du texte blanc garde un contraste suffisant. */
function darkForWhite(hex) {
  for (let amount = 0; amount <= 180; amount += 5) {
    const dark = shade(hex, -amount);
    if (contrast('#ffffff', dark) >= 4.5) return dark;
  }
  return '#0d1117';
}

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}

/** Suite pseudo-aléatoire déterministe : même titre, même dessin. */
function seededRandom(s) {
  let state = parseInt(hashStr(s), 36) >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/** Remet une config brute dans des bornes sûres. */
export function normalizeConfig(input = {}) {
  const c = { ...DEFAULTS, ...input };
  const styleAliases = { papier: 'paper', orbite: 'orbit', progression: 'progress' };
  c.style = Object.hasOwn(styleAliases, c.style) ? styleAliases[c.style]
    : (STYLE_IDS.includes(c.style) ? c.style : DEFAULTS.style);
  c.theme = c.theme === 'light' ? 'light' : 'dark';
  c.font = FONTS[c.font] ? c.font : 'sans';
  c.icon = isIcon(c.icon) ? c.icon : 'none';
  c.customIcon = String(c.customIcon || '').replace(/[^MmLlHhVvCcSsQqTtAaZz0-9.,\s\-+]/g, '').slice(0, 400);
  c.animation = Object.hasOwn(ANIM_ALIASES, c.animation) ? ANIM_ALIASES[c.animation]
    : (ANIMATIONS.includes(c.animation) ? c.animation : 'none');
  c.title = String(c.title || '').slice(0, 42) || DEFAULTS.title;
  c.subtitle = String(c.subtitle || '').slice(0, 80);
  c.accent = /^#[0-9a-f]{6}$/i.test(c.accent || '') ? c.accent.toLowerCase() : '';
  c.accent2 = /^#[0-9a-f]{6}$/i.test(c.accent2 || '') ? c.accent2.toLowerCase() : '';
  c.chips = (Array.isArray(c.chips) ? c.chips : []).slice(0, 4).map((x) => String(x).slice(0, 12));
  c.progress = clamp(c.progress, 0, 100);
  c.speed = clamp(c.speed, 0.25, 4);
  // Dimensions verrouillées : toute la bibliothèque garde le même format.
  c.width = HEADER_SIZE.width;
  c.height = HEADER_SIZE.height;
  c.radius = HEADER_SIZE.radius;
  return c;
}

const STYLES = {};

/* ------------------------------------------------------------------ */
/* Solstice — dégradé chaud, reflets et motif de tuiles                 */
/* ------------------------------------------------------------------ */
STYLES.solstice = (ctx) => {
  const { cfg, p, accent, accent2, W, H, u, d, css, on, iconSvg } = ctx;
  const ty = H / 2 - 5;
  const sy = H / 2 + 22;
  const defs = `
    <linearGradient id="${u}-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${darkForWhite(accent)}"/>
      <stop offset=".55" stop-color="${darkForWhite(accent)}"/>
      <stop offset="1" stop-color="${darkForWhite(accent2)}"/>
    </linearGradient>
    <radialGradient id="${u}-orb"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <linearGradient id="${u}-shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;

  if (on && cfg.animation === 'shimmer') {
    css.push(`@keyframes ${u}-shimmer{0%{transform:translateX(${-W}px)}100%{transform:translateX(${2 * W}px)}}`);
    css.push(`.${u}-shimmer{animation:${u}-shimmer ${d(4)}s linear infinite}`);
  }
  if (on && cfg.animation === 'float') {
    css.push(`@keyframes ${u}-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}`);
    css.push(`.${u}-float{animation:${u}-float ${d(5)}s ease-in-out infinite;transform-box:fill-box;transform-origin:center}`);
  }

  const shimmer = on && cfg.animation === 'shimmer'
    ? `<rect x="${-W}" y="0" width="${W}" height="${H}" fill="url(#${u}-shine)" class="${u}-shimmer ${u}-anim" transform="rotate(18 ${W / 2} ${H / 2})"/>`
    : '';

  const floatCls = on && cfg.animation === 'float' ? `${u}-float ${u}-anim` : '';
  const revealCls = '';

  return { defs, body: `
    <rect width="${W}" height="${H}" fill="url(#${u}-bg)"/>
    <circle cx="${W - 150}" cy="${num(H * .12)}" r="${num(H * .95)}" fill="url(#${u}-orb)" class="${floatCls}"/>
    <circle cx="${W - 320}" cy="${num(H * .95)}" r="${num(H * .7)}" fill="url(#${u}-orb)" class="${floatCls}" style="animation-delay:-2.5s"/>
    ${shimmer}
    <g opacity=".92" class="${floatCls}">
      <rect x="${W - 208}" y="${num(H / 2 - 48)}" width="172" height="96" rx="18" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-opacity=".22"/>
      <rect x="${W - 184}" y="${num(H / 2 - 36)}" width="172" height="96" rx="18" fill="#fff" fill-opacity=".14" stroke="#fff" stroke-opacity=".28"/>
      <rect x="${W - 160}" y="${num(H / 2 - 24)}" width="172" height="96" rx="18" fill="#fff" fill-opacity=".2" stroke="#fff" stroke-opacity=".38"/>
      ${ctx.iconAt(W - 122, num(H / 2 + 2), 34, '#fff')}
    </g>
    <g class="${revealCls}">
      <text x="38" y="${ty}" font-family="${FONTS[cfg.font]}" font-size="30" font-weight="700" fill="#fff" letter-spacing="-.6">${esc(cfg.title)}</text>
      <text x="38" y="${sy}" font-family="${FONTS[cfg.font]}" font-size="15.5" fill="#fff" fill-opacity=".82">${esc(cfg.subtitle)}</text>
      <rect x="38" y="${num(sy + 12)}" width="54" height="3" rx="1.5" fill="#fff" fill-opacity=".85"/>
    </g>` };
};

/* ------------------------------------------------------------------ */
/* Terminal — fenêtre code, frappe et curseur                          */
/* ------------------------------------------------------------------ */
STYLES.terminal = (ctx) => {
  const { cfg, p, accent, accent2, W, H, u, d, css, on } = ctx;
  const bar = Math.min(38, H * .24);
  const titleY = bar + (H - bar) / 2 + 4;
  const size = H < 130 ? 24 : 28;
  const cursorX = 56 + cfg.title.length * size * 0.62 + 6;

  if (on && cfg.animation === 'scan') {
    css.push(`@keyframes ${u}-scan{0%{transform:translateY(0)}100%{transform:translateY(${2 * H}px)}}`);
    css.push(`.${u}-scan{animation:${u}-scan ${d(5)}s linear infinite}`);
  }
  if (on && cfg.animation === 'blink') {
    css.push(`@keyframes ${u}-blink{0%,49%{opacity:1}50%,100%{opacity:0}}`);
    css.push(`.${u}-blink{animation:${u}-blink ${d(1.1)}s step-end infinite}`);
  }

  const revealCls = '';
  const scan = on && cfg.animation === 'scan'
    ? `<rect x="0" y="${-H}" width="${W}" height="60" fill="${accent}" fill-opacity=".05" class="${u}-scan ${u}-anim"/>`
    : '';

  return { defs: '', body: `
    <rect width="${W}" height="${H}" fill="${p.bg}"/>
    <rect width="${W}" height="${bar}" fill="${p.surface2}"/>
    <circle cx="24" cy="${bar / 2}" r="4.5" fill="${accent}" fill-opacity=".9"/>
    <circle cx="42" cy="${bar / 2}" r="4.5" fill="${accent2}" fill-opacity=".7"/>
    <circle cx="60" cy="${bar / 2}" r="4.5" fill="${p.muted}" fill-opacity=".6"/>
    ${ctx.iconAt(74, bar / 2, 14, p.muted)}
    <text x="${ctx.iconSvg ? 90 : 86}" y="${bar / 2 + 4}" font-family="${FONTS.mono}" font-size="12" fill="${p.muted}">~/projects / tuile</text>
    ${scan}
    <g class="${revealCls}">
      <text x="30" y="${titleY}" font-family="${FONTS.mono}" font-size="${size}" fill="${accent}">&gt;</text>
      <text x="56" y="${titleY}" font-family="${FONTS.mono}" font-size="${size}" font-weight="600" fill="${p.text}">${esc(cfg.title)}</text>
      <rect x="${cursorX}" y="${num(titleY - size * .82)}" width="9" height="${num(size * 1.05)}" rx="1" fill="${accent}"${on && cfg.animation === 'blink' ? ` class="${u}-blink ${u}-anim"` : ''}/>
    </g>
    <text x="30" y="${num(titleY + 30)}" font-family="${FONTS.mono}" font-size="14" fill="${p.muted}">${esc(cfg.subtitle)}</text>` };
};

/* ------------------------------------------------------------------ */
/* Neon — surface sobre, barre d'accent pulsée */
STYLES.neon = (ctx) => {
  const { cfg, p, accent, accent2, W, H, u, d, css, on } = ctx;
  const ty = H / 2 + 2;
  const sy = H / 2 + 31;
  const tx = ctx.iconSvg ? 80 : 38;

  if (on && cfg.animation === 'pulse') {
    css.push(`@keyframes ${u}-pulse{0%,100%{transform:scaleY(.86);opacity:.7}50%{transform:scaleY(1);opacity:1}}`);
    css.push(`.${u}-pulse{animation:${u}-pulse ${d(2.4)}s ease-in-out infinite;transform-origin:center}`);
  }

  return { defs: '', body: `
    <rect width="${W}" height="${H}" fill="${p.bg}"/>
    <rect x="0" y="0" width="4" height="${H}" fill="${accent}"${on && cfg.animation === 'pulse' ? ` class="${u}-pulse ${u}-anim"` : ''}/>
    ${ctx.iconAt(55, ty - 8, 26, accent)}
    <text x="${tx}" y="${ty}" font-family="${FONTS[cfg.font]}" font-size="30" font-weight="650" fill="${p.text}">${esc(cfg.title)}</text>
    <text x="${tx}" y="${sy}" font-family="${FONTS[cfg.font]}" font-size="15" fill="${p.muted}">${esc(cfg.subtitle)}</text>
    <path d="M${tx} ${num(sy + 14)}H${num(tx + 150)}" stroke="${accent2}" stroke-width="2" stroke-linecap="round" stroke-opacity=".7"/>
    <text x="${W - 30}" y="30" text-anchor="end" font-family="${FONTS.mono}" font-size="11" letter-spacing="2" fill="${p.muted}">TUILE / NEON</text>` };
};

/* Papier — minimalisme éditorial                                      */
/* ------------------------------------------------------------------ */
STYLES.paper = (ctx) => {
  const { cfg, p, accent, W, H, u, d, css, on } = ctx;
  const ty = H / 2 - 2;
  const sy = H / 2 + 25;
  const tx = ctx.iconSvg ? 78 : 50;

  if (on && cfg.animation === 'float') {
    css.push(`@keyframes ${u}-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}`);
    css.push(`.${u}-float{animation:${u}-float ${d(6)}s ease-in-out infinite;transform-box:fill-box;transform-origin:center}`);
  }

  const floatCls = on && cfg.animation === 'float' ? `${u}-float ${u}-anim` : '';
  return { defs: '', body: `
    <rect width="${W}" height="${H}" fill="${p.bg2}"/>
    <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${cfg.radius}" fill="${p.surface}" stroke="${p.border}"/>
    <rect x="30" y="${num(H / 2 - 31)}" width="4" height="62" rx="2" fill="${accent}" class="${floatCls}"/>
    ${ctx.iconAt(58, ty - 8, 24, accent)}
    <text x="${tx}" y="${ty}" font-family="${FONTS[cfg.font]}" font-size="28" font-weight="650" fill="${p.text}">${esc(cfg.title)}</text>
    <text x="${tx}" y="${sy}" font-family="${FONTS[cfg.font]}" font-size="15" fill="${p.muted}">${esc(cfg.subtitle)}</text>
    <path d="M${tx} ${num(sy + 13)}H${tx + 160}" stroke="${accent}" stroke-width="2" stroke-linecap="round" class="${floatCls}"/>
    <text x="${W - 30}" y="30" text-anchor="end" font-family="${FONTS.mono}" font-size="11" letter-spacing="2" fill="${p.muted}">TUILE / 01</text>` };
};

/* ------------------------------------------------------------------ */
/* Stack — puces de technologies                                       */
/* ------------------------------------------------------------------ */
STYLES.stack = (ctx) => {
  const { cfg, p, accent, accent2, W, H, u, d, css, on } = ctx;
  const chips = cfg.chips.length ? cfg.chips : ['v1.0'];
  const sizes = chips.map((c) => Math.max(58, c.length * 9.5 + 30));
  const total = sizes.reduce((a, b) => a + b, 0) + (chips.length - 1) * 10;
  let x = W - 34 - total;
  const tx = ctx.iconSvg ? 70 : 34;
  const titleEnd = tx + cfg.title.length * 15;
  if (x < titleEnd) x = titleEnd;
  const ty = H / 2 - 4;
  const sy = H / 2 + 24;

  if (on && cfg.animation === 'float') {
    css.push(`@keyframes ${u}-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}`);
    css.push(`.${u}-float{animation:${u}-float ${d(5)}s ease-in-out infinite;transform-box:fill-box;transform-origin:center}`);
  }

  const chipNodes = chips.map((label, i) => {
    const w = sizes[i];
    const cx = x;
    x += w + 10;
    const cls = on && cfg.animation === 'float' ? `${u}-float ${u}-anim` : '';
    const delay = on ? ` style="animation-delay:${num(i * .12)}s${cfg.animation === 'float' ? `,${num(i * -.4)}s` : ''}"` : '';
    return `<g class="${cls}"${delay}><rect x="${num(cx)}" y="${num(H / 2 - 18)}" width="${num(w)}" height="36" rx="11" fill="${p.surface}" stroke="${p.border}"/><circle cx="${num(cx + 13)}" cy="${num(H / 2)}" r="3.5" fill="${i % 2 ? accent2 : accent}"/><text x="${num(cx + 24)}" y="${num(H / 2 + 5)}" font-family="${FONTS.mono}" font-size="13" fill="${p.text}">${esc(label)}</text></g>`;
  }).join('');

  return { defs: '', body: `
    <rect width="${W}" height="${H}" fill="${p.bg}"/>
    <circle cx="${W - 60}" cy="0" r="160" fill="${accent}" fill-opacity=".07"/>
    ${ctx.iconAt(50, ty - 8, 24, accent)}
    <text x="${tx}" y="${ty}" font-family="${FONTS[cfg.font]}" font-size="27" font-weight="700" fill="${p.text}">${esc(cfg.title)}</text>
    <text x="${tx}" y="${sy}" font-family="${FONTS[cfg.font]}" font-size="14.5" fill="${p.muted}">${esc(cfg.subtitle)}</text>
    ${chipNodes}` };
};

/* ------------------------------------------------------------------ */
/* Orbite — emblème central et satellites                              */
/* ------------------------------------------------------------------ */
STYLES.orbit = (ctx) => {
  const { cfg, p, accent, accent2, W, H, u, d, css, on, iconSvg } = ctx;
  const cx = 86, cy = H / 2;
  const ty = cy - 2, sy = cy + 27;
  const defs = `<linearGradient id="${u}-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${accent}"/><stop offset="1" stop-color="${accent2}"/></linearGradient>`;

  if (on && cfg.animation === 'orbit') {
    css.push(`@keyframes ${u}-spin{to{transform:rotate(360deg)}}`);
    css.push(`.${u}-spin{animation:${u}-spin ${d(9)}s linear infinite;transform-origin:${cx}px ${cy}px}`);
  }
  if (on && cfg.animation === 'pulse') {
    css.push(`@keyframes ${u}-pulse{0%,100%{opacity:.55;transform:scale(.96)}50%{opacity:1;transform:scale(1.04)}}`);
    css.push(`.${u}-pulse{animation:${u}-pulse ${d(3)}s ease-in-out infinite;transform-box:fill-box;transform-origin:center}`);
  }

  const orbit = [0, 120, 240].map((a, i) => {
    const r = (a * Math.PI) / 180;
    return `<circle cx="${num(cx + 74 * Math.cos(r))}" cy="${num(cy + 74 * Math.sin(r))}" r="${i === 0 ? 6 : 4}" fill="${i === 0 ? accent2 : accent}"/>`;
  }).join('');

  return { defs, body: `
    <rect width="${W}" height="${H}" fill="${p.bg2}"/>
    <circle cx="${cx}" cy="${cy}" r="72" fill="none" stroke="${p.border}" stroke-dasharray="3 6"/>
    <g class="${on && cfg.animation === 'orbit' ? `${u}-spin ${u}-anim` : ''}">${orbit}</g>
    <circle cx="${cx}" cy="${cy}" r="43" fill="url(#${u}-bg)" class="${on && cfg.animation === 'pulse' ? `${u}-pulse ${u}-anim` : ''}"/>
    ${iconSvg ? `<g transform="translate(${cx - 13} ${cy - 13}) scale(1.08)" fill="none" stroke="${p.onAccent}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${iconSvg}</g>` : `<text x="${cx}" y="${num(cy + 12)}" text-anchor="middle" font-family="${FONTS.mono}" font-size="34" font-weight="700" fill="${p.onAccent}">${esc((cfg.title[0] || 'T').toUpperCase())}</text>`}
    <text x="182" y="${ty}" font-family="${FONTS[cfg.font]}" font-size="28" font-weight="700" fill="${p.text}">${esc(cfg.title)}</text>
    <text x="182" y="${sy}" font-family="${FONTS[cfg.font]}" font-size="15" fill="${p.muted}">${esc(cfg.subtitle)}</text>` };
};

/* ------------------------------------------------------------------ */
/* Progression — barre animée                                          */
/* ------------------------------------------------------------------ */
STYLES.progress = (ctx) => {
  const { cfg, p, accent, accent2, W, H, u, d, css, on } = ctx;
  const trackW = W - 72;
  const fillW = num(trackW * cfg.progress / 100);
  const barY = H - Math.min(54, H * .34);
  const tx = ctx.iconSvg ? 70 : 34;

  if (on && cfg.animation === 'shimmer') {
    css.push(`@keyframes ${u}-shimmer{0%{transform:translateX(${-fillW}px)}100%{transform:translateX(${fillW}px)}}`);
    css.push(`.${u}-shimmer{animation:${u}-shimmer ${d(2.6)}s linear infinite}`);
  }
  if (on && cfg.animation === 'pulse') {
    css.push(`@keyframes ${u}-pulse{0%,100%{opacity:.7}50%{opacity:1}}`);
    css.push(`.${u}-pulse{animation:${u}-pulse ${d(2)}s ease-in-out infinite}`);
  }

  const defs = `<linearGradient id="${u}-fill" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${accent}"/><stop offset="1" stop-color="${accent2}"/></linearGradient>
    <linearGradient id="${u}-shine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <clipPath id="${u}-bar"><rect x="34" y="${barY}" width="${fillW}" height="13" rx="6.5"/></clipPath>`;
  const cls = '';

  return { defs, body: `
    <rect width="${W}" height="${H}" fill="${p.bg}"/>
    <circle cx="${W - 40}" cy="0" r="150" fill="${accent}" fill-opacity=".08"/>
    ${ctx.iconAt(50, num(barY - 38), 22, accent)}
    <text x="${tx}" y="${num(barY - 30)}" font-family="${FONTS[cfg.font]}" font-size="25" font-weight="700" fill="${p.text}">${esc(cfg.title)}</text>
    <text x="${tx}" y="${num(barY - 8)}" font-family="${FONTS[cfg.font]}" font-size="14" fill="${p.muted}">${esc(cfg.subtitle)}</text>
    <text x="${W - 34}" y="${num(barY - 24)}" text-anchor="end" font-family="${FONTS.mono}" font-size="22" font-weight="700" fill="${readable(accent, p.bg, 4.5)}" class="${on && cfg.animation === 'pulse' ? `${u}-pulse ${u}-anim` : ''}">${cfg.progress}%</text>
    <rect x="34" y="${barY}" width="${trackW}" height="13" rx="6.5" fill="${p.surface2}"/>
    <g class="${cls}"><rect x="34" y="${barY}" width="${fillW}" height="13" rx="6.5" fill="url(#${u}-fill)"/>
    ${on && cfg.animation === 'shimmer' && fillW > 20 ? `<rect x="34" y="${barY}" width="${num(Math.min(fillW, 60))}" height="13" rx="6.5" fill="url(#${u}-shine)" class="${u}-shimmer ${u}-anim" clip-path="url(#${u}-bar)"/>` : ''}</g>` };
};

/* ------------------------------------------------------------------ */
/* Bars — petites barres d'activité en boucle                          */
/* ------------------------------------------------------------------ */
STYLES.bars = (ctx) => {
  const { cfg, p, accent, accent2, W, H, u, d, css, on } = ctx;
  const ty = H / 2 + 2;
  const sy = H / 2 + 31;
  const tx = ctx.iconSvg ? 80 : 38;
  const barX = W - 172;
  const barW = 10;
  const gap = 9;
  const heights = [26, 46, 34, 58, 40, 52, 30];

  if (on && cfg.animation === 'float') {
    css.push(`@keyframes ${u}-bar{0%,100%{transform:scaleY(.42)}50%{transform:scaleY(1)}}`);
    css.push(`.${u}-bar{animation:${u}-bar ${d(2.4)}s ease-in-out infinite;transform-box:fill-box;transform-origin:bottom}`);
  }
  if (on && cfg.animation === 'pulse') {
    css.push(`@keyframes ${u}-pulse{0%,100%{opacity:.4}50%{opacity:1}}`);
    css.push(`.${u}-pulse{animation:${u}-pulse ${d(2.2)}s ease-in-out infinite}`);
  }

  const bars = heights.map((h, i) => {
    const cls = on ? ` class="${u}-${cfg.animation} ${u}-anim" style="animation-delay:${num(i * -.16)}s"` : '';
    return `<rect x="${barX + i * (barW + gap)}" y="${num(H / 2 + 30 - h)}" width="${barW}" height="${h}" rx="3" fill="${i % 2 ? accent2 : accent}"${cls}/>`;
  }).join('');

  return { defs: '', body: `
    <rect width="${W}" height="${H}" fill="${p.bg}"/>
    ${ctx.iconAt(55, ty - 8, 26, accent)}
    <text x="${tx}" y="${ty}" font-family="${FONTS[cfg.font]}" font-size="30" font-weight="650" fill="${p.text}">${esc(cfg.title)}</text>
    <text x="${tx}" y="${sy}" font-family="${FONTS[cfg.font]}" font-size="15" fill="${p.muted}">${esc(cfg.subtitle)}</text>
    ${bars}
    <text x="${W - 30}" y="30" text-anchor="end" font-family="${FONTS.mono}" font-size="11" letter-spacing="2" fill="${p.muted}">TUILE / SIGNAL</text>` };
};

/* ------------------------------------------------------------------ */
/* Trace — contour dessiné en boucle                                   */
/* ------------------------------------------------------------------ */
STYLES.trace = (ctx) => {
  const { cfg, p, accent, W, H, u, d, css, on } = ctx;
  const ty = H / 2 + 2;
  const sy = H / 2 + 31;
  const tx = ctx.iconSvg ? 80 : 38;
  const len = num(2 * (W - 1) + 2 * (H - 1));

  if (on && cfg.animation === 'trace') {
    css.push(`@keyframes ${u}-trace{from{stroke-dashoffset:${len}}to{stroke-dashoffset:0}}`);
    css.push(`.${u}-trace{stroke-dasharray:${len};animation:${u}-trace ${d(4)}s linear infinite}`);
  }

  return { defs: '', body: `
    <rect width="${W}" height="${H}" fill="${p.bg}"/>
    ${ctx.iconAt(55, ty - 8, 26, accent)}
    <text x="${tx}" y="${ty}" font-family="${FONTS[cfg.font]}" font-size="30" font-weight="650" fill="${p.text}">${esc(cfg.title)}</text>
    <text x="${tx}" y="${sy}" font-family="${FONTS[cfg.font]}" font-size="15" fill="${p.muted}">${esc(cfg.subtitle)}</text>
    <rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${cfg.radius}" fill="none" stroke="${accent}" stroke-width="1.5"${on && cfg.animation === 'trace' ? ` class="${u}-trace ${u}-anim"` : ''}/>` };
};

/* ------------------------------------------------------------------ */
/* Agent — hub IA relié à ses outils                                   */
/* ------------------------------------------------------------------ */
STYLES.agent = (ctx) => {
  const { cfg, p, accent, accent2, W, H, u, d, css, on } = ctx;
  const tools = cfg.chips.length ? cfg.chips.slice(0, 3) : ['tools', 'memory', 'api'];
  const hubX = 96;
  const hubY = H / 2;
  const nodeX = W - 286;
  const nodeW = 246;
  const rows = [40, 92, 144];
  const defs = `<linearGradient id="${u}-hub" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${accent}"/><stop offset="1" stop-color="${accent2}"/></linearGradient>`;

  if (on && cfg.animation === 'trace') {
    css.push(`@keyframes ${u}-flow{to{stroke-dashoffset:-28}}`);
    css.push(`.${u}-trace{stroke-dasharray:6 8;animation:${u}-flow ${d(1.6)}s linear infinite}`);
  }
  if (on && cfg.animation === 'pulse') {
    css.push(`@keyframes ${u}-pulse{0%,100%{opacity:.45}50%{opacity:1}}`);
    css.push(`.${u}-pulse{animation:${u}-pulse ${d(2.4)}s ease-in-out infinite}`);
  }
  if (on && cfg.animation === 'orbit') {
    css.push(`@keyframes ${u}-spin{to{transform:rotate(360deg)}}`);
    css.push(`.${u}-orbit{animation:${u}-spin ${d(8)}s linear infinite;transform-origin:${hubX}px ${hubY}px}`);
  }

  const links = tools.map((label, i) => {
    const y = rows[i];
    const cls = on && cfg.animation === 'trace' ? ` class="${u}-trace ${u}-anim" style="animation-delay:${num(i * -.25)}s"` : '';
    const path = `M${num(hubX + 48)} ${hubY} C ${num(hubX + 200)} ${hubY}, ${num(nodeX - 150)} ${num(y + 18)}, ${nodeX} ${num(y + 18)}`;
    const dotClass = on && cfg.animation === 'pulse' ? ` class="${u}-pulse ${u}-anim" style="animation-delay:${num(i * -.3)}s"` : '';
    return `<path d="${path}" fill="none" stroke="${accent}" stroke-opacity=".45" stroke-width="1.5"${cls}/>`
      + `<circle cx="${num(nodeX - 8)}" cy="${num(y + 18)}" r="3.5" fill="${accent2}"${dotClass}/>`;
  }).join('');

  const nodes = tools.map((label, i) => `
      <rect x="${nodeX}" y="${rows[i]}" width="${nodeW}" height="36" rx="10" fill="${p.surface}" stroke="${p.border}"/>
      <circle cx="${nodeX + 16}" cy="${rows[i] + 18}" r="4.5" fill="${i === 1 ? accent2 : accent}"/>
      <text x="${nodeX + 30}" y="${num(rows[i] + 23)}" font-family="${FONTS.mono}" font-size="13" fill="${p.text}">${esc(label)}</text>`).join('');

  const satellites = on && cfg.animation === 'orbit'
    ? `<g class="${u}-orbit ${u}-anim"><circle cx="${hubX + 64}" cy="${hubY}" r="4" fill="${accent2}"/><circle cx="${hubX - 64}" cy="${hubY}" r="3" fill="${accent}"/></g>`
    : '';

  return { defs, body: `
    <rect width="${W}" height="${H}" fill="${p.bg}"/>
    <circle cx="${hubX}" cy="${hubY}" r="120" fill="${accent}" fill-opacity=".07"/>
    ${links}
    <circle cx="${hubX}" cy="${hubY}" r="48" fill="url(#${u}-hub)" class="${on && cfg.animation === 'pulse' ? `${u}-pulse ${u}-anim` : ''}"/>
    ${satellites}
    ${ctx.iconAt(hubX, hubY, 34, p.onAccent)}
    <text x="186" y="${num(hubY - 4)}" font-family="${FONTS[cfg.font]}" font-size="28" font-weight="700" fill="${p.text}">${esc(cfg.title)}</text>
    <text x="186" y="${num(hubY + 26)}" font-family="${FONTS[cfg.font]}" font-size="15" fill="${p.muted}">${esc(cfg.subtitle)}</text>
    ${nodes}
    <text x="${W - 34}" y="24" text-anchor="end" font-family="${FONTS.mono}" font-size="11" letter-spacing="2" fill="${p.muted}">AGENT / TOOLS</text>` };
};

/* ------------------------------------------------------------------ */
/* Metrics — grand score et barres d'activité                          */
/* ------------------------------------------------------------------ */
STYLES.metrics = (ctx) => {
  const { cfg, p, accent, accent2, W, H, u, d, css, on } = ctx;
  const score = clamp(cfg.progress, 0, 100);
  const label = cfg.chips.length ? cfg.chips[0] : 'SCORE';
  const tx = ctx.iconSvg ? 92 : 46;
  const cy = H / 2;
  const color = readable(accent, p.bg, 4.5);

  if (on && cfg.animation === 'pulse') {
    css.push(`@keyframes ${u}-pulse{0%,100%{opacity:.78}50%{opacity:1}}`);
    css.push(`.${u}-pulse{animation:${u}-pulse ${d(2.6)}s ease-in-out infinite}`);
  }
  if (on && cfg.animation === 'float') {
    css.push(`@keyframes ${u}-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}`);
    css.push(`.${u}-float{animation:${u}-float ${d(4)}s ease-in-out infinite;transform-box:fill-box;transform-origin:center}`);
  }

  const bars = [.45, .68, .55, .86, .72, 1].map((h, i) => `
      <rect x="${num(W - 430 + i * 22)}" y="${num(cy + 54 - h * 46)}" width="12" height="${num(h * 46)}" rx="3" fill="${i % 2 ? accent2 : accent}" class="${on && cfg.animation === 'float' ? `${u}-float ${u}-anim` : ''}" style="animation-delay:${num(i * -.18)}s"/>`).join('');

  return { defs: '', body: `
    <rect width="${W}" height="${H}" fill="${p.bg}"/>
    <circle cx="${W - 120}" cy="0" r="180" fill="${accent}" fill-opacity=".08"/>
    ${ctx.iconAt(tx - 28, cy - 6, 26, accent)}
    <text x="${tx}" y="${num(cy - 2)}" font-family="${FONTS[cfg.font]}" font-size="28" font-weight="700" fill="${p.text}">${esc(cfg.title)}</text>
    <text x="${tx}" y="${num(cy + 28)}" font-family="${FONTS[cfg.font]}" font-size="15" fill="${p.muted}">${esc(cfg.subtitle)}</text>
    <text x="${W - 34}" y="${num(cy + 18)}" text-anchor="end" font-family="${FONTS.mono}" font-size="72" font-weight="700" fill="${color}" class="${on && cfg.animation === 'pulse' ? `${u}-pulse ${u}-anim` : ''}">${score}%</text>
    <text x="${W - 34}" y="${num(cy + 46)}" text-anchor="end" font-family="${FONTS.mono}" font-size="12" letter-spacing="2" fill="${p.muted}">${esc(String(label).toUpperCase().slice(0, 16))}</text>
    ${bars}` };
};

/* ------------------------------------------------------------------ */
/* Status — état de build ou de déploiement                            */
/* ------------------------------------------------------------------ */
STYLES.status = (ctx) => {
  const { cfg, p, accent, W, H, u, d, css, on } = ctx;
  const state = String(cfg.chips[0] || 'pending').toUpperCase().slice(0, 14);
  const steps = (cfg.chips.length > 1 ? cfg.chips : ['queued', 'running', 'done']).slice(0, 4);
  const px = W - 330;
  const barW = 284;
  const fillW = num(barW * clamp(cfg.progress, 0, 100) / 100);
  const tx = ctx.iconSvg ? 92 : 46;
  const cy = H / 2;
  const scoreColor = readable(accent, p.bg, 4.5);

  if (on && cfg.animation === 'pulse') {
    css.push(`@keyframes ${u}-pulse{0%,100%{opacity:.45;transform:scale(.85)}50%{opacity:1;transform:scale(1.15)}}`);
    css.push(`.${u}-pulse{animation:${u}-pulse ${d(1.8)}s ease-in-out infinite;transform-box:fill-box;transform-origin:center}`);
  }
  if (on && cfg.animation === 'blink') {
    css.push(`@keyframes ${u}-blink{0%,49%{opacity:1}50%,100%{opacity:.2}}`);
    css.push(`.${u}-blink{animation:${u}-blink ${d(1.2)}s steps(1) infinite}`);
  }
  if (on && cfg.animation === 'shimmer') {
    css.push(`@keyframes ${u}-shimmer{0%,100%{opacity:.55}50%{opacity:1}}`);
    css.push(`.${u}-shimmer{animation:${u}-shimmer ${d(2)}s ease-in-out infinite}`);
  }

  const dots = steps.map((label, i) => {
    const x = num(px + (i + .5) * barW / steps.length);
    const reached = (i + 1) / steps.length * 100 <= cfg.progress;
    return `<circle cx="${x}" cy="122" r="4" fill="${reached ? accent : p.border}"/>`
      + `<text x="${x}" y="154" text-anchor="middle" font-family="${FONTS.mono}" font-size="10.5" fill="${p.muted}">${esc(String(label).slice(0, 12))}</text>`;
  }).join('');

  return { defs: '', body: `
    <rect width="${W}" height="${H}" fill="${p.bg}"/>
    <circle cx="${W - 100}" cy="0" r="170" fill="${accent}" fill-opacity=".08"/>
    ${ctx.iconAt(tx - 28, cy - 6, 26, accent)}
    <text x="${tx}" y="${num(cy - 2)}" font-family="${FONTS[cfg.font]}" font-size="28" font-weight="700" fill="${p.text}">${esc(cfg.title)}</text>
    <text x="${tx}" y="${num(cy + 28)}" font-family="${FONTS[cfg.font]}" font-size="15" fill="${p.muted}">${esc(cfg.subtitle)}</text>
    <rect x="${px}" y="36" width="296" height="50" rx="14" fill="${p.surface}" stroke="${p.border}"/>
    <circle cx="${num(px + 24)}" cy="61" r="6" fill="${accent}" class="${on && cfg.animation !== 'none' ? `${u}-${cfg.animation} ${u}-anim` : ''}"/>
    <text x="${num(px + 42)}" y="66" font-family="${FONTS.mono}" font-size="16" fill="${p.text}">${esc(state)}</text>
    <text x="${W - 46}" y="66" text-anchor="end" font-family="${FONTS.mono}" font-size="18" font-weight="700" fill="${scoreColor}">${clamp(cfg.progress, 0, 100)}%</text>
    <rect x="${px}" y="112" width="${barW}" height="10" rx="5" fill="${p.surface2}"/>
    <rect x="${px}" y="112" width="${fillW}" height="10" rx="5" fill="${accent}" class="${on && cfg.animation === 'shimmer' ? `${u}-shimmer ${u}-anim` : ''}"/>
    ${dots}
    <text x="${W - 34}" y="24" text-anchor="end" font-family="${FONTS.mono}" font-size="11" letter-spacing="2" fill="${p.muted}">BUILD / STATUS</text>` };
};

/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Spark — titre à gauche, courbe d'activité à droite                  */
/* ------------------------------------------------------------------ */
STYLES.spark = (ctx) => {
  const { cfg, p, accent, accent2, W, H, u, d, css, on } = ctx;
  const ty = H / 2 + 2;
  const sy = H / 2 + 31;
  const tx = ctx.iconSvg ? 80 : 38;
  const rand = seededRandom(cfg.title);
  const x0 = W - 360;
  const x1 = W - 110;
  const yTop = 56;
  const yBot = 150;
  let value = 50 + rand() * 30;
  const values = Array.from({ length: 16 }, (_, i) => {
    if (i) value = Math.min(100, Math.max(30, value + (rand() - .5) * 34));
    return value;
  });
  const step = (x1 - x0) / (values.length - 1);
  const points = values.map((v, i) => [num(x0 + i * step), num(yBot - (v - 30) / 70 * (yBot - yTop))]);
  const line = points.map(([x, y]) => `${x},${y}`).join(' ');
  const area = `M${num(x0)} ${yBot}${points.map(([x, y]) => `L${x} ${y}`).join('')}L${num(x1)} ${yBot}Z`;
  const last = points[points.length - 1];

  if (on && cfg.animation === 'pulse') {
    css.push(`@keyframes ${u}-pulse{0%,100%{opacity:.7;transform:scale(.97)}50%{opacity:1;transform:scale(1)}}`);
    css.push(`.${u}-pulse{animation:${u}-pulse ${d(2.4)}s ease-in-out infinite;transform-box:fill-box;transform-origin:center}`);
  }
  if (on && cfg.animation === 'float') {
    css.push(`@keyframes ${u}-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}`);
    css.push(`.${u}-float{animation:${u}-float ${d(5)}s ease-in-out infinite}`);
  }

  const groupCls = on && cfg.animation === 'pulse' ? `${u}-pulse ${u}-anim`
    : on && cfg.animation === 'float' ? `${u}-float ${u}-anim` : '';

  return { defs: '', body: `
    <rect width="${W}" height="${H}" fill="${p.bg}"/>
    ${ctx.iconAt(55, ty - 8, 26, accent)}
    <text x="${tx}" y="${ty}" font-family="${FONTS[cfg.font]}" font-size="30" font-weight="650" fill="${p.text}">${esc(cfg.title)}</text>
    <text x="${tx}" y="${sy}" font-family="${FONTS[cfg.font]}" font-size="15" fill="${p.muted}">${esc(cfg.subtitle)}</text>
    <g class="${groupCls}">
      <path d="${area}" fill="${accent}" fill-opacity=".16"/>
      <polyline points="${line}" fill="none" stroke="${accent}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="${last[0]}" cy="${last[1]}" r="4" fill="${accent2}"/>
    </g>
    <text x="${W - 30}" y="30" text-anchor="end" font-family="${FONTS.mono}" font-size="11" letter-spacing="2" fill="${p.muted}">TUILE / TREND</text>` };
};

/* ------------------------------------------------------------------ */
/* Heatmap — grille 7 × 26 de cellules, intensité déterministe         */
/* ------------------------------------------------------------------ */
STYLES.heatmap = (ctx) => {
  const { cfg, p, accent, accent2, W, H, u, d, css, on } = ctx;
  const ty = H / 2 + 2;
  const sy = H / 2 + 31;
  const tx = ctx.iconSvg ? 80 : 38;
  const rows = 7;
  const cols = 26;
  const cell = 14;
  const gap = 6;
  const pitch = cell + gap;
  const gridW = cols * pitch - gap;
  const gridH = rows * pitch - gap;
  const gx = W - 40 - gridW;
  const gy = (H - gridH) / 2;
  const rand = seededRandom(cfg.title);
  const fills = [0, .3, .55, .8];
  const period = 3;

  if (on && cfg.animation === 'shimmer') {
    css.push(`@keyframes ${u}-shimmer{0%,100%{opacity:.35}4%{opacity:1}12%{opacity:.35}}`);
    css.push(`.${u}-shimmer{animation:${u}-shimmer ${d(period)}s linear infinite}`);
  }
  if (on && cfg.animation === 'pulse') {
    css.push(`@keyframes ${u}-pulse{0%,100%{opacity:.8;transform:scale(.98)}50%{opacity:1;transform:scale(1)}}`);
    css.push(`.${u}-pulse{animation:${u}-pulse ${d(2.6)}s ease-in-out infinite;transform-box:fill-box;transform-origin:center}`);
  }

  const columns = Array.from({ length: cols }, (_, c) => {
    const cells = Array.from({ length: rows }, (_, r) => {
      const level = Math.min(4, Math.floor(Math.pow(rand(), 1.6) * 5));
      const x = num(gx + c * pitch);
      const y = num(gy + r * pitch);
      if (level === 0) return `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${p.surface2}"/>`;
      if (level === 4) return `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${accent2}"/>`;
      return `<rect x="${x}" y="${y}" width="${cell}" height="${cell}" rx="3" fill="${accent}" fill-opacity="${fills[level]}"/>`;
    }).join('');
    const colCls = on && cfg.animation === 'shimmer' ? `${u}-shimmer ${u}-anim` : '';
    const delay = on && cfg.animation === 'shimmer' ? ` style="animation-delay:${num(-(cols - c) * period / cols)}s"` : '';
    return `<g class="${colCls}"${delay}>${cells}</g>`;
  }).join('');

  const gridCls = on && cfg.animation === 'pulse' ? `${u}-pulse ${u}-anim` : '';

  return { defs: '', body: `
    <rect width="${W}" height="${H}" fill="${p.bg}"/>
    ${ctx.iconAt(55, ty - 8, 26, accent)}
    <text x="${tx}" y="${ty}" font-family="${FONTS[cfg.font]}" font-size="30" font-weight="650" fill="${p.text}">${esc(cfg.title)}</text>
    <text x="${tx}" y="${sy}" font-family="${FONTS[cfg.font]}" font-size="15" fill="${p.muted}">${esc(cfg.subtitle)}</text>
    <g class="${gridCls}">${columns}</g>` };
};

/**
 * Animations génériques : appliquées quand le style ne sait pas animer
 * nativement l'effet choisi. Chaque effet reste une boucle continue portant
 * la classe `-anim`, donc couverte par la règle reduced-motion.
 */
function genericAnimations(ctx) {
  const { cfg, accent, accent2, W, H, u, d } = ctx;
  const css = [];
  let defs = '';
  let body = '';
  const fallback = { x: W - 60, y: H / 2 };

  if (cfg.animation === 'pulse') {
    css.push(`@keyframes ${u}-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}`);
    css.push(`.${u}-pulse{animation:${u}-pulse ${d(2.4)}s ease-in-out infinite;transform-box:fill-box;transform-origin:center}`);
  }
  if (cfg.animation === 'float') {
    css.push(`@keyframes ${u}-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}`);
    css.push(`.${u}-float{animation:${u}-float ${d(5)}s ease-in-out infinite}`);
  }
  if (cfg.animation === 'blink') {
    css.push(`@keyframes ${u}-blink{0%,49%{opacity:1}50%,100%{opacity:0}}`);
    css.push(`.${u}-blink{animation:${u}-blink ${d(1.1)}s step-end infinite}`);
  }
  if (['pulse', 'float', 'blink'].includes(cfg.animation) && !ctx.iconDrawn) {
    body = `<circle cx="${fallback.x}" cy="${num(fallback.y)}" r="5" fill="${accent}" class="${u}-${cfg.animation} ${u}-anim"/>`;
  }
  if (cfg.animation === 'orbit') {
    const { x, y } = ctx.iconDrawn ? ctx.iconPos : fallback;
    css.push(`@keyframes ${u}-orbit{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`);
    css.push(`.${u}-orbit{animation:${u}-orbit ${d(6)}s linear infinite}`);
    body = `<g transform="translate(${num(x)} ${num(y)})"><g class="${u}-orbit ${u}-anim"><circle cx="26" cy="0" r="4" fill="${accent}"/><circle cx="-26" cy="0" r="3" fill="${accent2}"/></g></g>`;
  }
  if (cfg.animation === 'shimmer') {
    defs = `<linearGradient id="${u}-gshine" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
    css.push(`@keyframes ${u}-shimmer{0%{transform:translateX(${-W}px)}100%{transform:translateX(${2 * W}px)}}`);
    css.push(`.${u}-shimmer{animation:${u}-shimmer ${d(4)}s linear infinite}`);
    body = `<g transform="rotate(18 ${W / 2} ${H / 2})"><rect x="${-W}" y="0" width="${W}" height="${H}" fill="url(#${u}-gshine)" class="${u}-shimmer ${u}-anim"/></g>`;
  }
  if (cfg.animation === 'scan') {
    css.push(`@keyframes ${u}-scan{0%{transform:translateY(0)}100%{transform:translateY(${2 * H}px)}}`);
    css.push(`.${u}-scan{animation:${u}-scan ${d(5)}s linear infinite}`);
    body = `<rect x="0" y="${-H}" width="${W}" height="60" fill="${accent}" fill-opacity=".05" class="${u}-scan ${u}-anim"/>`;
  }
  if (cfg.animation === 'trace') {
    const len = num(2 * (W - 1) + 2 * (H - 1));
    css.push(`@keyframes ${u}-trace{from{stroke-dashoffset:${len}}to{stroke-dashoffset:0}}`);
    css.push(`.${u}-trace{stroke-dasharray:${len};animation:${u}-trace ${d(4)}s linear infinite}`);
    body = `<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="${cfg.radius}" fill="none" stroke="${accent}" stroke-width="1.5" class="${u}-trace ${u}-anim"/>`;
  }

  return { defs, body, css };
}

/**
 * Génère une tuile SVG autonome.
 * @param {object} input configuration (voir DEFAULTS)
 * @param {object} override surcharge ponctuelle (ex. { theme: 'light' })
 * @returns {string} document SVG
 */
export function renderTile(input = {}, override = {}) {
  const cfg = normalizeConfig({ ...input, ...override });
  const p = PALETTES[cfg.theme];
  const accent = cfg.accent || p.accent;
  const ctx = {
    cfg, p, accent,
    accent2: cfg.accent2 || p.accent2,
    W: cfg.width, H: cfg.height,
    u: 't' + hashStr(JSON.stringify(cfg)),
    d: (seconds) => num(seconds / Math.max(.25, cfg.speed)).toString(),
    css: [],
    on: cfg.animation !== 'none',
    iconDrawn: false,
    iconSvg: cfg.customIcon ? `<path d="${cfg.customIcon}"/>` : iconPath(cfg.icon)
  };
  ctx.isBrandIcon = !cfg.customIcon && Object.prototype.hasOwnProperty.call(BRAND_ICONS, cfg.icon);
  ctx.generic = ctx.on && !STYLE_ANIMATIONS[cfg.style].includes(cfg.animation);
  ctx.iconAt = (x, y, size, color, cls = '') => {
    ctx.iconPos = { x, y };
    const icon = ctx.iconSvg
      ? `<g transform="translate(${num(x - size / 2)} ${num(y - size / 2)}) scale(${num(size / 24)})"${ctx.isBrandIcon
          ? ` fill="${color}"`
          : ` fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"`}${cls ? ` class="${cls}"` : ''}>${ctx.iconSvg}</g>`
      : '';
    if (icon) ctx.iconDrawn = true;
    return ctx.generic && ['pulse', 'float', 'blink'].includes(cfg.animation) && icon
      ? `<g class="${ctx.u}-${cfg.animation} ${ctx.u}-anim">${icon}</g>`
      : icon;
  };
  const style = STYLES[cfg.style] || STYLES.solstice;
  const { defs = '', body = '' } = style(ctx);
  const generic = ctx.generic ? genericAnimations(ctx) : { defs: '', body: '', css: [] };
  ctx.css.push(...generic.css);
  ctx.css.push(`@media(prefers-reduced-motion:reduce){.${ctx.u}-anim{animation:none!important}}`);

  const styleTag = `<style>${ctx.css.join('')}</style>`;
  const label = `${cfg.title} — ${cfg.subtitle}`.trim().slice(0, 120);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${cfg.width}" height="${cfg.height}" viewBox="0 0 ${cfg.width} ${cfg.height}" role="img" aria-labelledby="${ctx.u}-title ${ctx.u}-desc">
<title id="${ctx.u}-title">${esc(cfg.title)}</title>
<desc id="${ctx.u}-desc">${esc(label)}</desc>
<defs>${defs}${generic.defs}</defs>
${styleTag}
<clipPath id="${ctx.u}-clip"><rect width="${cfg.width}" height="${cfg.height}" rx="${cfg.radius}"/></clipPath>
<g clip-path="url(#${ctx.u}-clip)">${body}${generic.body}</g>
<rect x=".5" y=".5" width="${cfg.width - 1}" height="${cfg.height - 1}" rx="${cfg.radius}" fill="none" stroke="${p.line}" stroke-width="1"/>
</svg>`;
}

/* ================================================================== */
/* Vignettes techniques — un seul système, quatre finitions              */
/* ================================================================== */

export const BADGE_STYLES = ['chip', 'soft', 'outline', 'flat'];
export const BADGE_ANIMATIONS = ['none', 'breath', 'pulse', 'trace', 'wobble', 'float', 'spin'];

// Noms shields.io, alignés sur ceux du endpoint dynamique (worker/src/live-badge.js).
const BADGE_NAMED_COLORS = {
  green: '#22c55e', brightgreen: '#4ade80', red: '#ef4444', orange: '#f97316',
  yellow: '#eab308', blue: '#3b82f6', cyan: '#06b6d4', purple: '#8b5cf6',
  pink: '#ec4899', grey: '#6b7280', gray: '#6b7280', white: '#e5e7eb'
};

/** Hex à six chiffres ou nom shields ; toute autre valeur est ignorée. */
function badgeColor(value) {
  if (/^#[0-9a-f]{6}$/i.test(value || '')) return value.toLowerCase();
  const key = String(value || '').toLowerCase();
  return Object.hasOwn(BADGE_NAMED_COLORS, key) ? BADGE_NAMED_COLORS[key] : '';
}

/** Texte noir ou blanc lisible sur un fond, avec repli par contraste. */
const onBadgeColor = (bg, min = 4.5) => contrast('#ffffff', bg) >= min
  ? '#ffffff' : readable('#101010', bg, min);

// Anciennes valeurs et finitions shields conservées pour les liens partagés.
// `flat` reste une finition tuile canonique : l'alias shields ne la détourne pas.
const BADGE_ALIASES = {
  glass: 'chip', terminal: 'chip', neon: 'outline', gradient: 'flat',
  flat: 'flat', 'flat-square': 'flat', plastic: 'soft',
  'for-the-badge': 'chip', social: 'outline'
};
const BADGE_UPPERCASE_ALIASES = ['for-the-badge'];
const BADGE_ANIM_ALIASES = {
  shimmer: 'breath', reveal: 'breath', blink: 'pulse', orbit: 'spin',
  typing: 'breath', scan: 'trace', draw: 'trace'
};

export const BADGE_DEFAULTS = {
  label: 'TypeScript',
  icon: 'typescript',
  customIcon: '',
  style: 'chip',
  theme: 'dark',
  font: 'sans',
  accent: '#3178c6',
  accent2: '',
  animation: 'breath',
  speed: 1,
  height: BADGE_SIZE.height
};

export function normalizeBadge(input = {}) {
  const c = { ...BADGE_DEFAULTS, ...input };
  const rawStyle = c.style;
  c.style = Object.hasOwn(BADGE_ALIASES, c.style) ? BADGE_ALIASES[c.style]
    : (BADGE_STYLES.includes(c.style) ? c.style : 'chip');
  // L'alias peut venir d'un lien partagé déjà normalisé : conserver le drapeau
  // explicite pour que l'aller-retour via hash garde les majuscules.
  if (BADGE_UPPERCASE_ALIASES.includes(rawStyle) || c.uppercase === true) c.uppercase = true;
  else delete c.uppercase;
  c.theme = c.theme === 'light' ? 'light' : 'dark';
  c.font = FONTS[c.font] ? c.font : 'sans';
  c.icon = isIcon(c.icon) ? c.icon : 'none';
  c.animation = Object.hasOwn(BADGE_ANIM_ALIASES, c.animation) ? BADGE_ANIM_ALIASES[c.animation]
    : (BADGE_ANIMATIONS.includes(c.animation) ? c.animation : 'none');
  c.label = String(c.label || '').slice(0, 28) || BADGE_DEFAULTS.label;
  c.message = String(c.message || '').slice(0, 28);
  c.messageColor = badgeColor(c.messageColor);
  c.segmentColor = badgeColor(c.segmentColor);
  c.labelColor = badgeColor(c.labelColor);
  c.logoColor = badgeColor(c.logoColor);
  const color = badgeColor(c.color);
  if (color) c.color = color;
  else delete c.color;
  // Le TTL est une prérogative HTTP, jamais une option du moteur de rendu.
  delete c.cacheSeconds;
  c.accent = /^#[0-9a-f]{6}$/i.test(c.accent || '') ? c.accent.toLowerCase() : PALETTES[c.theme].accent;
  c.customIcon = String(c.customIcon || '').replace(/[^MmLlHhVvCcSsQqTtAaZz0-9.,\s\-+]/g, '').slice(0, 400);
  c.speed = clamp(c.speed, .25, 4);
  c.height = BADGE_SIZE.height;
  return c;
}

/**
 * Vignette autonome. Hauteur fixe, largeur adaptée au texte, géométrie
 * unique : seule la finition change (surface, teinté, contour, plein).
 */
export function renderBadge(input = {}, override = {}) {
  const cfg = normalizeBadge({ ...input, ...override });
  const p = PALETTES[cfg.theme];
  const u = 'b' + hashStr(JSON.stringify(cfg));
  const H = BADGE_SIZE.height;
  const radius = BADGE_SIZE.radius;
  const pad = num(H * .22);
  const iconBox = num(H * .66);
  const iconRadius = num(iconBox * .2);
  const logo = cfg.customIcon ? `<path d="${cfg.customIcon}"/>` : iconPath(cfg.icon);
  const brandIcon = !cfg.customIcon && Object.prototype.hasOwnProperty.call(BRAND_ICONS, cfg.icon);
  const gap = logo ? num(H * .2) : 0;
  const fontSize = num(H * .35);
  // `for-the-badge` est une finition shields : tout le texte visible est en majuscules.
  const label = cfg.uppercase ? String(cfg.label).toUpperCase() : cfg.label;
  const message = cfg.uppercase ? String(cfg.message).toUpperCase() : cfg.message;
  const monoText = cfg.font === 'mono';
  const labelW = measureText(label, fontSize, monoText);
  const messageW = message ? measureText(message, fontSize, monoText) : 0;
  const textW = num(labelW + (message ? 10 + messageW : 0) + 1);
  const W = Math.ceil(pad * 2 + iconBox + gap + textW);
  const iconX = pad;
  const tx = num(pad + iconBox + gap);
  const ty = num(H / 2 + fontSize * .35);

  // Même trait fin que le site. Les couleurs de premier plan sont choisies
  // pour garder un contraste lisible sur chaque fond, clair comme sombre.
  const softTile = composite(cfg.accent, p.surface2, .15);
  const outlineTile = composite(cfg.accent, p.surface, .12);
  const flatTile = shade(cfg.accent, -30);
  const onTile = (tile) => contrast('#ffffff', tile) >= 3 ? '#ffffff' : '#101010';
  const finish = {
    chip: { bg: p.surface, fg: p.text, tile: cfg.accent, icon: onTile(cfg.accent) },
    soft: { bg: p.surface2, fg: p.text, tile: softTile, icon: readable(cfg.accent, softTile, 3) },
    outline: { bg: p.surface, fg: readable(cfg.accent, p.surface, 4.5), tile: outlineTile, icon: readable(cfg.accent, outlineTile, 3) },
    flat: { bg: cfg.accent, fg: contrast('#ffffff', cfg.accent) >= 4.5 ? '#ffffff' : '#101010', tile: flatTile, icon: onTile(flatTile) }
  }[cfg.style];
  // `color` (shields) colore le segment droit en l'absence de segmentColor.
  const segment = message ? (cfg.segmentColor || cfg.color || '') : '';
  const tint = /^#[0-9a-f]{6}$/i.test(cfg.surfaceTint || '') ? cfg.surfaceTint : '';
  const background = tint && cfg.style !== 'flat' ? composite(tint, finish.bg, .12) : finish.bg;
  const messageX = num(tx + labelW + 10);
  const segmentX = num(messageX - 5);
  const messageFill = segment ? readable('#101010', segment, 4.5)
    : cfg.messageColor ? readable(cfg.messageColor, background, 4.5) : finish.fg;
  // labelColor ne touche que le segment gauche : le message garde son fond.
  const labelFill = cfg.labelColor ? onBadgeColor(cfg.labelColor, 4.5)
    : (tint ? readable(finish.fg, background, 4.5) : finish.fg);
  // La couleur d'icône est appliquée telle quelle ; c'est la pastille qui
  // s'ajuste pour garder le contraste, y compris sur un fond de label coloré.
  const iconSurface = cfg.labelColor || cfg.logoColor
    ? readable(finish.tile, cfg.logoColor || cfg.labelColor, 3) : finish.tile;
  const iconColor = cfg.logoColor ? cfg.logoColor
    : cfg.labelColor ? readable(finish.icon, iconSurface, 3) : finish.icon;

  const css = [];
  const on = cfg.animation !== 'none';
  const d = (s) => num(s / Math.max(.25, cfg.speed)).toString();
  if (on && cfg.animation === 'breath') {
    css.push(`@keyframes ${u}-breath{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.05);opacity:.9}}`);
    css.push(`.${u}-breath{animation:${u}-breath ${d(2.8)}s ease-in-out infinite;transform-box:fill-box;transform-origin:center}`);
  }
  if (on && cfg.animation === 'pulse') {
    css.push(`@keyframes ${u}-pulse{0%,100%{opacity:1}50%{opacity:.72}}`);
    css.push(`.${u}-pulse{animation:${u}-pulse ${d(2)}s ease-in-out infinite}`);
  }
  if (on && cfg.animation === 'trace') {
    const len = num(2 * (W - 1) + 2 * (H - 1));
    const dash = num(Math.min(56, len * .18));
    // Le motif a exactement la longueur du pourtour : la boucle est seamless.
    css.push(`@keyframes ${u}-trace{from{stroke-dashoffset:0}to{stroke-dashoffset:${-len}}}`);
    css.push(`.${u}-trace{stroke-dasharray:${dash} ${num(len - dash)};animation:${u}-trace ${d(3.2)}s linear infinite}`);
  }
  if (on && cfg.animation === 'wobble') {
    css.push(`@keyframes ${u}-wobble{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}`);
    css.push(`.${u}-wobble{animation:${u}-wobble ${d(3)}s ease-in-out infinite;transform-box:fill-box;transform-origin:center}`);
  }
  if (on && cfg.animation === 'float') {
    css.push(`@keyframes ${u}-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}`);
    css.push(`.${u}-float{animation:${u}-float ${d(3)}s ease-in-out infinite;transform-box:fill-box;transform-origin:center}`);
  }
  if (on && cfg.animation === 'spin') {
    css.push(`@keyframes ${u}-spin{to{transform:rotate(360deg)}}`);
    css.push(`.${u}-spin{animation:${u}-spin ${d(9)}s linear infinite;transform-box:fill-box;transform-origin:center}`);
  }
  css.push(`@media(prefers-reduced-motion:reduce){.${u}-anim{animation:none!important}}`);

  const clip = `<clipPath id="${u}-clip"><rect width="${W}" height="${H}" rx="${radius}"/></clipPath>`;
  // Un seul groupe animé : l'icône et sa pastille bougent ensemble.
  const iconAnimClass = on && cfg.animation !== 'trace'
    ? ` class="${u}-${cfg.animation} ${u}-anim"` : '';
  const iconNode = logo ? `
    <g${iconAnimClass}>
      <rect x="${iconX}" y="${num((H - iconBox) / 2)}" width="${iconBox}" height="${iconBox}" rx="${iconRadius}" fill="${iconSurface}"/>
      <g transform="translate(${num(iconX + iconBox * .19)} ${num((H - iconBox) / 2 + iconBox * .19)}) scale(${num(iconBox * .62 / 24)})"${brandIcon
        ? ` fill="${iconColor}"`
        : ` fill="none" stroke="${iconColor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`}>${logo}</g>
    </g>` : '';

  // Le tracé anime le contour entier de la vignette.
  const outlineLen = num(2 * (W - 1) + 2 * (H - 1));
  const outlineDashLen = num(Math.min(56, outlineLen * .18));
  const outlineDash = on && cfg.animation === 'trace'
    ? ` stroke-dasharray="${outlineDashLen} ${num(outlineLen - outlineDashLen)}" class="${u}-trace ${u}-anim"` : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${u}-t">
<title id="${u}-t">${esc(message ? `${label}: ${message}` : label)}</title>
<defs>${clip}</defs>
<style>${css.join('')}</style>
<g clip-path="url(#${u}-clip)">
  <rect width="${W}" height="${H}" fill="${background}"/>${cfg.labelColor ? `\n  <rect x="0" width="${num(message ? (segment ? segmentX : messageX) : W)}" height="${H}" fill="${cfg.labelColor}"/>` : ''}${segment ? `\n  <rect x="${segmentX}" width="${num(W - segmentX)}" height="${H}" fill="${segment}"/>` : ''}
  ${iconNode}
  <text x="${tx}" y="${ty}" font-family="${FONTS[cfg.font]}" font-size="${fontSize}" font-weight="600" letter-spacing="-.2" fill="${labelFill}">${esc(label)}</text>
  ${message ? `<text x="${messageX}" y="${ty}" font-family="${FONTS[cfg.font]}" font-size="${fontSize}" font-weight="700" letter-spacing="-.2" fill="${messageFill}">${esc(message)}</text>` : ''}
</g>
<rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="${radius}" fill="none" stroke="${p.line}" stroke-width="1"${outlineDash}/>
</svg>`;
}

function hashConfig(cfg) {
  const json = JSON.stringify(cfg);
  return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function configToHash(cfg) {
  return hashConfig(normalizeConfig(cfg));
}

/** Hash d'une vignette : la configuration doit être normalisée comme un badge. */
export function badgeConfigToHash(cfg) {
  return hashConfig(normalizeBadge(cfg));
}

export function decodeHashConfig(hash) {
  try {
    const b64 = String(hash).replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(escape(atob(b64))));
  } catch {
    return null;
  }
}

export function hashToConfig(hash) {
  const raw = decodeHashConfig(hash);
  return raw ? normalizeConfig(raw) : null;
}

export function hashToBadgeConfig(hash) {
  const raw = decodeHashConfig(hash);
  return raw ? normalizeBadge(raw) : null;
}
