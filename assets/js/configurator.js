import './site.js';
import { copy, download, toast, PUBLIC_BASE, SVG_BASE } from './site.js';
import { fallbackBadgeUrl, localWorkerBlocked } from './worker-urls.js';
import {
  ICONS, DEFAULTS, BADGE_DEFAULTS, BADGE_STYLES, BADGE_ANIMATIONS,
  renderTile, renderBadge, configToHash, hashToConfig, badgeConfigToHash,
  decodeHashConfig, normalizeBadge, normalizeConfig,
  BADGE_SIZE, HEADER_SIZE
} from './tile-engine.js';
import { BRAND_ICONS } from './brand-icons.js';
import { BADGE_VARIANTS } from './badge-variants.js';
import { findStaticVariant } from './badge-variant.js';
import { buildSnippets } from './snippet.js';

const $ = (id) => document.getElementById(id);
const preview = $('preview');
const svgOutput = $('svg-output');
const mdOutput = $('markdown-output');
const htmlOutput = $('html-output');
const shareUrl = $('share-url');
const searchParams = new URLSearchParams(location.search);
const blockedLocal = localWorkerBlocked();
const composerRequestId = searchParams.get('requestId') || '';
const composerMode = searchParams.get('composer') === '1'
  && Boolean(composerRequestId)
  && window.parent !== window;
const composerApply = $('composer-apply');
const composerApplyRow = $('composer-apply-row');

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

let mode = 'tile';
let snippetSource = 'public'; // 'public' = URL du Worker, 'hosted' = fichiers hébergés, 'inline' = data URI

function refreshAnimationOptions(preferred) {
  const list = mode === 'badge' ? BADGE_ANIM_LABELS : TILE_ANIMATIONS;
  const current = preferred ?? $('animation').value;
  $('animation').innerHTML = list.map(([v, label]) => `<option value="${v}">${label}</option>`).join('');
  $('animation').value = list.some(([v]) => v === current) ? current : list[0][0];
  return list;
}

/* ---------- Bibliothèque d'icônes ---------- */
const genericGrid = $('icon-grid');
const brandGrid = $('brand-grid');
const brandPager = $('brand-pagination');
const brandLabel = $('brand-label');
const BRAND_PAGE_SIZE = 32;
let brandPage = 1;
let selectedIcon = null;

const escAttr = (value) => String(value).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const genericItems = Object.entries(ICONS).map(([key, path]) => ({ key, path, title: key === 'none' ? 'No icon' : key }));
const brandItems = Object.entries(BRAND_ICONS).map(([key, icon]) => ({ key, path: `<path d="${icon.path}"/>`, title: icon.title }));

function iconButtonHTML(item, brand) {
  const attrs = brand
    ? 'fill="currentColor"'
    : 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"';
  const svg = item.path
    ? `<svg viewBox="0 0 24 24" ${attrs}>${item.path}</svg>`
    : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 5h14v14H5z"/></svg>';
  const selected = item.key === selectedIcon;
  return `<button type="button" class="icon-choice" data-icon="${item.key}" aria-pressed="${selected}" title="${escAttr(item.title)}" aria-label="Icon ${escAttr(item.title)}">${svg}</button>`;
}

function renderIcons() {
  const query = ($('icon-search').value || '').trim().toLowerCase();
  const match = (item) => !query || (item.key + ' ' + item.title).toLowerCase().includes(query);

  genericGrid.innerHTML = genericItems.filter(match).map((item) => iconButtonHTML(item, false)).join('') || '<div class="icon-group-label">No icons found</div>';

  const list = brandItems.filter(match);
  const pages = Math.max(1, Math.ceil(list.length / BRAND_PAGE_SIZE));
  if (brandPage > pages) brandPage = pages;
  brandGrid.innerHTML = list.slice((brandPage - 1) * BRAND_PAGE_SIZE, brandPage * BRAND_PAGE_SIZE)
    .map((item) => iconButtonHTML(item, true)).join('');
  brandLabel.hidden = list.length === 0;

  if (pages <= 1) { brandPager.innerHTML = ''; return; }
  const start = Math.max(1, Math.min(brandPage - 2, pages - 4));
  const end = Math.min(pages, start + 4);
  let pager = `<button type="button" data-page="prev" aria-label="Previous page"${brandPage === 1 ? ' disabled' : ''}>Prev</button>`;
  for (let n = start; n <= end; n++) {
    pager += `<button type="button" data-page="${n}"${n === brandPage ? ' aria-current="page"' : ''}>${n}</button>`;
  }
  pager += `<span class="page-info">${brandPage} / ${pages}</span>`;
  pager += `<button type="button" data-page="next" aria-label="Next page"${brandPage === pages ? ' disabled' : ''}>Next</button>`;
  brandPager.innerHTML = pager;
  brandPager.querySelectorAll('button[data-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.dataset.page;
      brandPage = value === 'prev' ? Math.max(1, brandPage - 1)
        : value === 'next' ? Math.min(pages, brandPage + 1)
        : Number(value);
      renderIcons();
    });
  });
}

for (const grid of [genericGrid, brandGrid]) {
  grid.addEventListener('click', (event) => {
    const btn = event.target.closest('.icon-choice');
    if (!btn) return;
    selectedIcon = btn.dataset.icon;
    document.querySelectorAll('.icon-choice').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    const brand = grid === brandGrid;
    if (brand && BRAND_ICONS[btn.dataset.icon]) {
      $('accent').value = BRAND_ICONS[btn.dataset.icon].hex;
      $('accent-color').value = BRAND_ICONS[btn.dataset.icon].hex;
    }
    update();
  });
}

$('icon-search').addEventListener('input', () => {
  brandPage = 1;
  renderIcons();
});

/* ---------- Mode ---------- */
function setMode(next, rerender = true) {
  mode = next === 'badge' ? 'badge' : 'tile';
  if (composerApply) composerApply.hidden = !composerMode || mode !== 'badge';
  if (composerApplyRow) composerApplyRow.hidden = !composerMode || mode !== 'badge';
  document.querySelectorAll('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  document.querySelectorAll('[data-mode-visible]').forEach((el) => { el.hidden = el.dataset.modeVisible !== mode; });
  $('title-label').textContent = mode === 'badge' ? 'Badge label' : 'Title';
  $('title').maxLength = mode === 'badge' ? 28 : 42;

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
    const message = $('badge-message').value;
    const split = $('badge-layout').value === 'split';
    const { accent } = normalizeBadge(common);
    return {
      ...common,
      label: $('title').value,
      style: $('badge-style').value,
      message,
      ...(common.accent2 ? { surfaceTint: common.accent2 } : {}),
      ...(split ? { segmentColor: accent } : {})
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
    $('badge-message').value = base.message || '';
    $('badge-layout').value = base.segmentColor ? 'split' : 'inline';
  } else {
    $('subtitle').value = base.subtitle;
    $('chips').value = (base.chips || []).join(', ');
    $('progress').value = base.progress;
    $('style').value = normalizeConfig(base).style;
  }

  const normalizedAnim = isBadge ? normalizeBadge(base).animation : normalizeConfig(base).animation;
  const allowed = refreshAnimationOptions(normalizedAnim).map(([v]) => v);
  const animOn = normalizedAnim !== 'none';
  const anim = animOn && allowed.includes(normalizedAnim) ? normalizedAnim : allowed[0];
  $('anim-toggle').setAttribute('aria-pressed', String(animOn));
  $('animation').disabled = !animOn;
  $('animation').value = anim;

  selectedIcon = base.icon;
  const searchField = $('icon-search');
  if (searchField) searchField.value = '';
  const brandIndex = brandItems.findIndex((item) => item.key === base.icon);
  if (brandIndex >= 0) brandPage = Math.floor(brandIndex / BRAND_PAGE_SIZE) + 1;
  renderIcons();
  syncOutputs();
}

function syncOutputs() {
  const set = (id, value) => { const el = $(id); if (el) el.textContent = value; };
  const style = $('style').value;
  const chips = { stack: 'Technology chips', agent: 'Agent tools', metrics: 'Score label', status: 'Status and steps' }[style];
  $('header-chips').hidden = mode !== 'tile' || !chips;
  if (chips) set('header-chips-label', chips);
  $('header-progress').hidden = mode !== 'tile' || !['progress', 'metrics', 'status'].includes(style);
  set('header-progress-label', style === 'metrics' ? 'Score' : 'Progress');
  set('speed-out', Number($('speed').value).toFixed(1) + '×');
  set('size-label', mode === 'badge'
    ? `${BADGE_SIZE.height} px · width auto`
    : `${HEADER_SIZE.width} × ${HEADER_SIZE.height} px`);
}

const slug = (s) => String(s || 'tuile').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 28) || 'tuile';

let current = null;
let activeStaticVariant = null;

function snippetHintText() {
  if (snippetSource === 'public' && activeStaticVariant) {
    return `Public URL uses the built-in ${activeStaticVariant.style} SVG for ${activeStaticVariant.label} (no Worker call).`;
  }
  if (blockedLocal && snippetSource === 'public') {
    return 'Local mode is blocked on this host. Public badge links use a fallback badge: dynamic data needs the Worker. Remove ?local=1 or run npm run dev:worker.';
  }
  return {
    public: 'Public URL works in any README: the SVG is generated on the fly from your settings.',
    hosted: 'Download the dark and light SVGs, commit them to your repository, then paste the folder URL above.',
    inline: "Embedded SVG needs no hosting, but GitHub's Markdown sanitizer may strip data URIs."
  }[snippetSource];
}

function syncSnippetOptions() {
  const tab = document.querySelector('.tabs button[aria-selected="true"]')?.dataset.tab;
  $('snippet-options').hidden = tab === 'svg';
  $('host-field').hidden = snippetSource !== 'hosted';
  $('snippet-hint').textContent = snippetHintText();
  document.querySelectorAll('[data-source]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.source === snippetSource));
  });
}

function update() {
  syncOutputs();
  current = readConfig();
  activeStaticVariant = mode === 'badge' ? findStaticVariant(current, BADGE_VARIANTS) : null;
  const render = mode === 'badge' ? renderBadge : renderTile;
  const svg = render(current);
  for (const stage of document.querySelectorAll('.preview-stage, .mobile-preview-frame')) stage.dataset.previewTheme = current.theme;
  preview.innerHTML = svg;
  svgOutput.value = svg;
  const mobileImg = document.getElementById('mobile-preview-img');
  if (mobileImg) mobileImg.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  const mobileSize = document.getElementById('mobile-size');
  if (mobileSize) mobileSize.textContent = document.getElementById('size-label').textContent;

  const config = 'c=' + (mode === 'badge' ? badgeConfigToHash(current) : configToHash(current));
  const hash = '#' + config;
  const name = slug(current.label || current.title);
  const inlineSvgs = snippetSource === 'inline'
    ? { darkSvg: render(current, { theme: 'dark' }), lightSvg: render(current, { theme: 'light' }) }
    : { darkSvg: '', lightSvg: '' };
  const snippets = buildSnippets({
    name,
    alt: activeStaticVariant ? (current.label || current.title)
      : blockedLocal ? 'Local mode fallback: dynamic data needs the Worker' : (current.label || current.title),
    base: $('host-base').value,
    publicDark: activeStaticVariant
      ? `${PUBLIC_BASE}badges/${activeStaticVariant.dark}`
      : blockedLocal ? fallbackBadgeUrl(PUBLIC_BASE) : `${SVG_BASE}?${config}&theme=dark`,
    publicLight: activeStaticVariant
      ? `${PUBLIC_BASE}badges/${activeStaticVariant.light}`
      : blockedLocal ? fallbackBadgeUrl(PUBLIC_BASE) : `${SVG_BASE}?${config}&theme=light`,
    ...inlineSvgs,
    source: snippetSource
  });
  mdOutput.value = snippets.markdown;
  htmlOutput.value = snippets.html;

  const pageParams = new URLSearchParams(location.search);
  if (mode === 'badge') pageParams.set('mode', 'badge');
  else pageParams.delete('mode');
  if (composerMode) {
    pageParams.set('composer', '1');
    pageParams.set('requestId', composerRequestId);
  }
  const localMode = pageParams.get('local') === '1';
  const url = PUBLIC_BASE + 'configurator.html' + (mode === 'badge' ? '?mode=badge' : '') + (localMode ? '&local=1' : '') + hash;
  shareUrl.value = url;
  shareUrl.scrollLeft = 0;
  const pageQuery = pageParams.toString();
  history.replaceState(null, '', (pageQuery ? `?${pageQuery}` : location.pathname) + hash);
  applyZoom();
  syncSnippetOptions();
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
  syncSnippetOptions();
}));

document.querySelectorAll('[data-source]').forEach((btn) => btn.addEventListener('click', () => {
  snippetSource = ['public', 'hosted', 'inline'].includes(btn.dataset.source) ? btn.dataset.source : 'public';
  syncSnippetOptions();
  update();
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

if (composerApply) {
  composerApply.addEventListener('click', () => {
    if (!composerMode || mode !== 'badge' || !composerRequestId) return;
    window.parent.postMessage({
      type: 'tuile:composer:apply',
      requestId: composerRequestId,
      kind: 'configured-badge',
      value: normalizeBadge(current)
    }, location.origin);
  });
}

$('reset').addEventListener('click', () => {
  setMode(mode, false);
  writeConfig(mode === 'badge' ? BADGE_DEFAULTS : DEFAULTS);
  update();
  toast('Settings reset');
});

/* ---------- Initialisation ---------- */
renderIcons();
syncSnippetOptions();

const hash = location.hash.slice(1);
const rawShared = hash.startsWith('c=') ? decodeHashConfig(hash.slice(2)) : null;
const shared = rawShared
  ? (typeof rawShared.label === 'string' ? normalizeBadge(rawShared) : normalizeConfig(rawShared))
  : null;
const queryMode = searchParams.get('mode');
const initialMode = (shared && typeof shared.label === 'string') || queryMode === 'badge' ? 'badge' : 'tile';
setMode(initialMode, false);
writeConfig(shared || (initialMode === 'badge' ? BADGE_DEFAULTS : DEFAULTS));
update();
applyZoom();
if (shared) toast('Configuration loaded from link');
