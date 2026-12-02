import './site.js';
import { copy, download, toast, PUBLIC_BASE } from './site.js';
import {
  ICONS, DEFAULTS, BADGE_DEFAULTS, BADGE_STYLES, BADGE_ANIMATIONS,
  renderTile, renderBadge, configToHash, hashToConfig, normalizeBadge, normalizeConfig,
  BADGE_SIZE, HEADER_SIZE
} from './tile-engine.js';
import { BRAND_ICONS } from './brand-icons.js';

const $ = (id) => document.getElementById(id);
const preview = $('preview');
const svgOutput = $('svg-output');
const mdOutput = $('markdown-output');
const htmlOutput = $('html-output');
const shareUrl = $('share-url');

let zoom = 1;
const ZOOM_MIN = 1;
const ZOOM_MAX = 3;
const ZOOM_STEP = .25;

function applyZoom() {
  const svg = preview.querySelector('svg');
  if (svg) svg.style.transform = `scale(${zoom})`;
  const mobileImg = $('mobile-preview-img');
  if (mobileImg) mobileImg.style.transform = `scale(${zoom})`;
  ['zoom-label', 'mobile-zoom-label'].forEach((id) => {
    const el = $(id);
    if (el) el.textContent = Math.round(zoom * 100) + '%';
  });
  document.querySelectorAll('[data-zoom]').forEach((btn) => {
    btn.disabled = btn.dataset.zoom === 'out' ? zoom <= ZOOM_MIN : zoom >= ZOOM_MAX;
  });
}

document.querySelectorAll('[data-zoom]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const delta = btn.dataset.zoom === 'in' ? ZOOM_STEP : -ZOOM_STEP;
    zoom = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round((zoom + delta) * 100) / 100));
    applyZoom();
  });
});

const TILE_ANIMATIONS = [
  ['shimmer', 'Shimmer'], ['pulse', 'Pulse'], ['float', 'Float'],
  ['orbit', 'Orbit'], ['scan', 'Scan line'], ['blink', 'Cursor blink'], ['trace', 'Line trace']
];
const BADGE_ANIM_LABELS = [
  ['breath', 'Breathing'], ['pulse', 'Pulse'], ['trace', 'Line trace'],
  ['wobble', 'Wobble'], ['float', 'Float'], ['spin', 'Spin']
];

// Chaque style d'en-tête n'anime que certains éléments : on ne propose que
// les effets qui ont réellement un effet visuel sur le style choisi.
const HEADER_ANIM_BY_STYLE = {
  solstice: ['shimmer', 'float'],
  terminal: ['scan', 'blink'],
  neon: ['pulse'],
  paper: ['float'],
  stack: ['float'],
  orbit: ['orbit', 'pulse'],
  progress: ['shimmer', 'pulse'],
  bars: ['float', 'pulse'],
  trace: ['trace']
};

let mode = 'tile';

function refreshAnimationOptions(preferred) {
  const allowed = HEADER_ANIM_BY_STYLE[$('style').value] || ['shimmer'];
  const list = mode === 'badge' ? BADGE_ANIM_LABELS : TILE_ANIMATIONS.filter(([v]) => allowed.includes(v));
  const current = preferred ?? $('animation').value;
  $('animation').innerHTML = list.map(([v, label]) => `<option value="${v}">${label}</option>`).join('');
  $('animation').value = list.some(([v]) => v === current) ? current : list[0][0];
  return list;
}

/* ---------- Bibliothèque d'icônes ---------- */
const iconPicker = $('icon-picker');
const iconPager = $('icon-pagination');
const ICON_PAGE_SIZE = 32;
let iconPage = 1;

const escAttr = (value) => String(value).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const iconItems = [
  ...Object.entries(ICONS).map(([key, path]) => ({ key, path, title: key === 'none' ? 'No icon' : key, brand: false })),
  ...Object.entries(BRAND_ICONS).map(([key, icon]) => ({ key, path: `<path d="${icon.path}"/>`, title: icon.title, brand: true }))
];

function iconButtonHTML(item) {
  const attrs = item.brand
    ? 'fill="currentColor"'
    : 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
  const svg = item.path
    ? `<svg viewBox="0 0 24 24" ${attrs}>${item.path}</svg>`
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 5h14v14H5z"/></svg>';
  const selected = document.querySelector('.icon-choice[aria-pressed="true"]')?.dataset.icon === item.key;
  return `<button type="button" class="icon-choice" data-icon="${item.key}" aria-pressed="${selected}" title="${escAttr(item.title)}" aria-label="Icon ${escAttr(item.title)}">${svg}</button>`;
}

function renderIcons() {
  const query = ($('icon-search').value || '').trim().toLowerCase();
  const list = iconItems.filter((item) => !query || (item.key + ' ' + item.title).toLowerCase().includes(query));
  const pages = Math.max(1, Math.ceil(list.length / ICON_PAGE_SIZE));
  if (iconPage > pages) iconPage = pages;
  const slice = list.slice((iconPage - 1) * ICON_PAGE_SIZE, iconPage * ICON_PAGE_SIZE);

  let html = '';
  let brandStarted = false;
  for (const item of slice) {
    if (item.brand && !brandStarted) {
      html += '<div class="icon-group-label">BRAND LOGOS</div>';
      brandStarted = true;
    }
    html += iconButtonHTML(item);
  }
  iconPicker.innerHTML = html || '<div class="icon-group-label">No icons found</div>';

  if (pages <= 1) { iconPager.innerHTML = ''; return; }
  const start = Math.max(1, Math.min(iconPage - 2, pages - 4));
  const end = Math.min(pages, start + 4);
  let pager = `<button type="button" data-page="prev" aria-label="Previous page"${iconPage === 1 ? ' disabled' : ''}>Prev</button>`;
  for (let n = start; n <= end; n++) {
    pager += `<button type="button" data-page="${n}"${n === iconPage ? ' aria-current="page"' : ''}>${n}</button>`;
  }
  pager += `<span class="page-info">${iconPage} / ${pages}</span>`;
  pager += `<button type="button" data-page="next" aria-label="Next page"${iconPage === pages ? ' disabled' : ''}>Next</button>`;
  iconPager.innerHTML = pager;
  iconPager.querySelectorAll('button[data-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.page;
      iconPage = value === 'prev' ? Math.max(1, iconPage - 1)
        : value === 'next' ? Math.min(pages, iconPage + 1)
        : Number(value);
      renderIcons();
    });
  });
}

iconPicker.addEventListener('click', (event) => {
  const btn = event.target.closest('.icon-choice');
  if (!btn) return;
  iconPicker.querySelectorAll('.icon-choice').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
  const item = iconItems.find((i) => i.key === btn.dataset.icon);
  if (item?.brand && BRAND_ICONS[item.key]) {
    $('accent').value = BRAND_ICONS[item.key].hex;
    $('accent-color').value = BRAND_ICONS[item.key].hex;
  }
  update();
});

$('icon-search').addEventListener('input', () => {
  iconPage = 1;
  renderIcons();
});

/* ---------- Mode ---------- */
function setMode(next, rerender = true) {
  mode = next === 'badge' ? 'badge' : 'tile';
  document.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  document.querySelectorAll('[data-mode-visible]').forEach((el) => { el.hidden = el.dataset.modeVisible !== mode; });
  $('title-label').textContent = mode === 'badge' ? 'Badge label' : 'Title';

  refreshAnimationOptions();

  if (rerender) update();
}

document.querySelectorAll('[data-mode]').forEach((btn) => btn.addEventListener('click', () => setMode(btn.dataset.mode)));

/* ---------- Configuration ---------- */
function readConfig() {
  const animOn = $('anim-toggle').getAttribute('aria-pressed') === 'true';
  const common = {
    icon: document.querySelector('.icon-choice[aria-pressed="true"]')?.dataset.icon || 'none',
    customIcon: $('custom-icon').value.trim(),
    theme: $('theme').value,
    font: $('font').value,
    accent: $('accent').value.trim(),
    accent2: $('accent2').value.trim(),
    animation: animOn ? $('animation').value : 'none',
    speed: Number($('speed').value)
  };
  if (mode === 'badge') {
    return {
      ...common,
      label: $('title').value,
      style: $('badge-style').value
    };
  }
  return {
    ...common,
    title: $('title').value,
    subtitle: $('subtitle').value,
    chips: $('chips').value.split(',').map((s) => s.trim()).filter(Boolean),
    progress: Number($('progress').value),
    style: $('style').value
  };
}

function writeConfig(c) {
  const isBadge = typeof c.label === 'string' && typeof c.title !== 'string';
  const base = isBadge ? { ...BADGE_DEFAULTS, ...c } : { ...DEFAULTS, ...c };

  $('title').value = base.label ?? base.title ?? '';
  $('custom-icon').value = base.customIcon || '';
  $('theme').value = base.theme;
  $('font').value = base.font;
  $('accent').value = base.accent || '';
  $('accent2').value = base.accent2 || '';
  if (/^#[0-9a-f]{6}$/i.test(base.accent)) $('accent-color').value = base.accent;
  if (/^#[0-9a-f]{6}$/i.test(base.accent2)) $('accent2-color').value = base.accent2;
  $('speed').value = base.speed;

  if (isBadge) {
    $('badge-style').value = BADGE_STYLES.includes(base.style) ? base.style : 'chip';
  } else {
    $('subtitle').value = base.subtitle;
    $('chips').value = (base.chips || []).join(', ');
    $('progress').value = base.progress;
    $('style').value = normalizeConfig(base).style;
  }

  const normalizedAnim = isBadge ? normalizeBadge(base).animation : normalizeConfig(base).animation;
  const allowed = refreshAnimationOptions(normalizedAnim).map(([v]) => v);
  const anim = allowed.includes(normalizedAnim) ? normalizedAnim : allowed[0];
  $('anim-toggle').setAttribute('aria-pressed', String(anim !== 'none'));
  $('animation').disabled = anim === 'none';
  $('animation').value = anim;

  document.querySelectorAll('.icon-choice').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.icon === base.icon)));
  syncOutputs();
}

function syncOutputs() {
  const set = (id, value) => { const el = $(id); if (el) el.textContent = value; };
  set('speed-out', Number($('speed').value).toFixed(1) + '×');
  set('size-label', mode === 'badge'
    ? `${BADGE_SIZE.height} px · width auto`
    : `${HEADER_SIZE.width} × ${HEADER_SIZE.height} px`);
}

const slug = (s) => String(s || 'tuile').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28) || 'tuile';

let current = null;

function update() {
  syncOutputs();
  current = readConfig();
  const svg = mode === 'badge' ? renderBadge(current) : renderTile(current);
  preview.innerHTML = svg;
  svgOutput.value = svg;
  const mobileImg = document.getElementById('mobile-preview-img');
  if (mobileImg) mobileImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  const mobileSize = document.getElementById('mobile-size');
  if (mobileSize) mobileSize.textContent = document.getElementById('size-label').textContent;

  const name = slug(current.label || current.title);
  const alt = (current.label || current.title).replace(/"/g, '&quot;');
  const base = PUBLIC_BASE + (mode === 'badge' ? 'badges/' : 'tiles/');
  mdOutput.value = `<p align="center">\n  <picture>\n    <source media="(prefers-color-scheme: light)" srcset="${base}${name}-light.svg">\n    <img src="${base}${name}-dark.svg" alt="${alt}">\n  </picture>\n</p>`;
  htmlOutput.value = `<picture>\n  <source media="(prefers-color-scheme: light)" srcset="${base}${name}-light.svg">\n  <img src="${base}${name}-dark.svg" alt="${alt}" style="max-width:100%;height:auto">\n</picture>`;

  const hash = '#c=' + configToHash(current);
  const url = PUBLIC_BASE + 'configurator.html' + (mode === 'badge' ? '?mode=badge' : '') + hash;
  shareUrl.value = url;
  history.replaceState(null, '', (mode === 'badge' ? '?mode=badge' : location.pathname) + hash);
  applyZoom();
}

/* ---------- Événements ---------- */
document.querySelectorAll('.panel input, .panel select').forEach((el) => {
  if (['share-url', 'svg-output', 'markdown-output', 'html-output'].includes(el.id)) return;
  el.addEventListener('input', () => {
    if (el.type === 'color') $(el.id === 'accent-color' ? 'accent' : 'accent2').value = el.value;
    else if (el.id === 'accent' || el.id === 'accent2') {
      const color = $(el.id + '-color');
      if (/^#[0-9a-f]{6}$/i.test(el.value)) color.value = el.value;
    }
    if (el.id === 'style' && mode === 'tile') refreshAnimationOptions();
    update();
  });
  el.addEventListener('change', update);
});

$('anim-toggle').addEventListener('click', () => {
  const on = $('anim-toggle').getAttribute('aria-pressed') !== 'true';
  $('anim-toggle').setAttribute('aria-pressed', String(on));
  $('animation').disabled = !on;
  update();
});

document.querySelectorAll('.tabs button').forEach((tab) => tab.addEventListener('click', () => {
  document.querySelectorAll('.tabs button').forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
  ['svg', 'markdown', 'html'].forEach((name) => { $('output-' + name).hidden = name !== tab.dataset.tab; });
}));

document.querySelectorAll('[data-action]').forEach((btn) => btn.addEventListener('click', () => {
  const a = btn.dataset.action;
  if (a === 'copy') copy(svgOutput.value, 'SVG copied!');
  if (a === 'copy-md') copy(mdOutput.value, 'Markdown copied!');
  if (a === 'copy-html') copy(htmlOutput.value, 'HTML copied!');
  if (a === 'copy-share') copy(shareUrl.value, 'Link copied!');
  const render = mode === 'badge' ? renderBadge : renderTile;
  if (a === 'download-dark') download(`${slug(current.label || current.title)}-dark.svg`, render(current, { theme: 'dark' }));
  if (a === 'download-light') download(`${slug(current.label || current.title)}-light.svg`, render(current, { theme: 'light' }));
  if (a === 'download-both') {
    download(`${slug(current.label || current.title)}-dark.svg`, render(current, { theme: 'dark' }));
    setTimeout(() => download(`${slug(current.label || current.title)}-light.svg`, render(current, { theme: 'light' })), 250);
    toast('Two files downloaded!');
  }
}));

$('reset').addEventListener('click', () => {
  setMode(mode, false);
  writeConfig(mode === 'badge' ? BADGE_DEFAULTS : DEFAULTS);
  update();
  toast('Settings reset');
});

/* ---------- Initialisation ---------- */
renderIcons();

const hash = location.hash.slice(1);
const shared = hash.startsWith('c=') ? hashToConfig(hash.slice(2)) : null;
const queryMode = new URLSearchParams(location.search).get('mode');
const initialMode = (shared && typeof shared.label === 'string') || queryMode === 'badge' ? 'badge' : 'tile';
setMode(initialMode, false);
writeConfig(shared || (initialMode === 'badge' ? BADGE_DEFAULTS : DEFAULTS));
update();
applyZoom();
if (shared) toast('Configuration loaded from link');
