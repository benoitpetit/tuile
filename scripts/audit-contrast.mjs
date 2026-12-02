/**
 * Audit de contraste WCAG des styles du catalogue.
 *   node scripts/audit-contrast.mjs
 */
import { PALETTES } from '../assets/js/tile-engine.js';
import { PALETTES as HEADER_PALETTES } from '../assets/js/presets.js';
import { BADGES } from '../assets/js/badges.js';
import { PRESETS } from '../assets/js/presets.js';

const lin = (c) => {
  const s = c / 255;
  return s <= .03928 ? s / 12.92 : Math.pow((s + .055) / 1.055, 2.4);
};
const lum = (hex) => {
  const h = hex.replace('#', '');
  const v = [0, 2, 4].map((i) => lin(parseInt(h.slice(i, i + 2), 16)));
  return .2126 * v[0] + .7152 * v[1] + .0722 * v[2];
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + .05) / (y + .05);
};
const shade = (hex, amount) => {
  const h = hex.replace('#', '');
  const parts = [0, 2, 4].map((i) => Math.max(0, Math.min(255, parseInt(h.slice(i, i + 2), 16) + amount)));
  return '#' + parts.map((x) => x.toString(16).padStart(2, '0')).join('');
};
const over = (fg, bg, alpha) => {
  const f = fg.replace('#', ''), b = bg.replace('#', '');
  const out = [0, 2, 4].map((i) => Math.round(parseInt(f.slice(i, i + 2), 16) * alpha + parseInt(b.slice(i, i + 2), 16) * (1 - alpha)));
  return '#' + out.map((x) => x.toString(16).padStart(2, '0')).join('');
};

const darkForWhite = (hex) => {
  for (let amount = 0; amount <= 180; amount += 5) {
    const d = shade(hex, -amount);
    if (contrast('#ffffff', d) >= 4.5) return d;
  }
  return '#0d1117';
};
const readable = (hex, bg, min = 4.5) => {
  if (contrast(hex, bg) >= min) return hex;
  for (let amount = 5; amount <= 160; amount += 5) {
    const d = shade(hex, -amount); if (contrast(d, bg) >= min) return d;
    const l = shade(hex, amount); if (contrast(l, bg) >= min) return l;
  }
  return '#101010';
};
const contrast = ratio;
const issues = [];
const check = (label, fg, bg, min = 4.5) => {
  const r = ratio(fg, bg);
  if (r < min) issues.push({ label, fg, bg, ratio: Math.round(r * 100) / 100 });
  return r;
};

/* Vignettes : libellé et icône, pour chaque finition et chaque thème */
const onTile = (tile) => contrast('#ffffff', tile) >= 3 ? '#ffffff' : '#101010';
for (const theme of ['dark', 'light']) {
  const p = PALETTES[theme];
  for (const badge of BADGES) {
    const a = badge.config.accent;
    const { style } = badge.config;
    const softTile = over(a, p.surface2, .15);
    const outlineTile = over(a, p.surface, .12);
    const flatTile = shade(a, -30);
    let bg, fg, tile, icon;
    if (style === 'flat') {
      bg = a; fg = contrast('#ffffff', a) >= 4.5 ? '#ffffff' : '#101010'; tile = flatTile; icon = onTile(flatTile);
    } else if (style === 'soft') {
      bg = p.surface2; fg = p.text; tile = softTile; icon = readable(a, softTile, 3);
    } else if (style === 'outline') {
      bg = p.surface; fg = readable(a, p.surface, 4.5); tile = outlineTile; icon = readable(a, outlineTile, 3);
    } else {
      bg = p.surface; fg = p.text; tile = a; icon = onTile(a);
    }
    check(`badge ${badge.id} ${theme} label`, fg, bg);
    check(`badge ${badge.id} ${theme} icon`, icon, tile, 3);
  }
}

/* En-têtes : texte principal et accents */
for (const theme of ['dark', 'light']) {
  const p = PALETTES[theme];
  for (const preset of PRESETS) {
    const a = preset.config.accent || p.accent;
    const a2 = preset.config.accent2 || p.accent2;
    const style = preset.config.style;
    if (style === 'solstice') {
      check(`header ${preset.id} ${theme} title`, '#ffffff', darkForWhite(a2));
    } else if (style === 'progress') {
      check(`header ${preset.id} ${theme} percent`, readable(a, p.bg, 4.5), p.bg);
    }
  }
}

/* Résumé par couple de couleurs pour éviter les doublons */
const grouped = new Map();
for (const i of issues) {
  const key = `${i.fg} sur ${i.bg}`;
  if (!grouped.has(key)) grouped.set(key, { ...i, count: 0, examples: [] });
  const g = grouped.get(key);
  g.count++;
  if (g.examples.length < 3) g.examples.push(i.label);
}
console.log(`${issues.length} cas sous le seuil, ${grouped.size} combinaisons uniques`);
for (const g of [...grouped.values()].sort((a, b) => a.ratio - b.ratio)) {
  console.log(`${g.ratio}  ${g.fg} sur ${g.bg}  (${g.count}x)  ${g.examples.join(', ')}`);
}
