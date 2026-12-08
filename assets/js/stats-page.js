import './site.js';
import { copy, STATS_BASE } from './site.js';
import { buildSnippets } from './snippet.js';
import { liveParams, wireColor } from './live-options.js';
import { createIconPicker, brandAccent } from './icon-picker.js';
import { createZoom } from './zoom.js';

const $ = (id) => document.getElementById(id);
const query = new URLSearchParams(location.search);
for (const key of ['user', 'view', 'theme', 'title', 'subtitle', 'chips', 'font',
  'animation', 'accent', 'accent2', 'icon', 'finish', 'speed', 'metric']) {
  if (query.get(key) && $(key)) $(key).value = query.get(key);
}

for (const id of ['accent', 'accent2']) wireColor(id);

createIconPicker({
  generic: $('icon-grid'), brand: $('brand-grid'), pager: $('brand-pagination'),
  label: $('brand-label'), search: $('icon-search'), input: $('icon'),
  initial: $('icon').value,
  onSelect: (key) => {
    const accent = brandAccent(key);
    if (accent) { $('accent').value = accent; $('accent-color').value = accent; }
    update();
  }
});

createZoom({
  images: [$('stats-img'), $('mobile-stats-img')],
  labels: [$('zoom-label'), $('mobile-zoom-label')],
  buttons: [...document.querySelectorAll('[data-zoom]')]
});

const STATIC_PREVIEW = {
  dark: 'previews/stats/stats-feature-tile-dark.svg',
  light: 'previews/stats/stats-feature-tile-light.svg',
};
const SHARE_KEYS = new Set(['user', 'view', 'theme', 'title', 'subtitle', 'chips',
  'font', 'animation', 'accent', 'accent2', 'icon', 'finish', 'speed', 'metric']);
const hasShareConfig = [...query.keys()].some((key) => SHARE_KEYS.has(key));
const LIVE_DEBOUNCE_MS = 350;
let previewMode = 'static';
let liveTimer = 0;
let liveRequest = 0;

function paramsFor(theme) {
  return liveParams((key) => {
    if ($(key)?.closest('[hidden]')) return '';
    if (key === 'user') return $('user').value.trim().replace(/^@/, '');
    if (key === 'theme') return theme;
    return $(key)?.value;
  });
}

function setStatus(message) {
  for (const id of ['preview-error', 'mobile-preview-error']) {
    const el = $(id);
    if (!el) continue;
    el.hidden = !message;
    if (message) el.textContent = message;
  }
}

function setPreviewMode(label) {
  for (const id of ['preview-mode', 'mobile-preview-mode']) {
    const el = $(id);
    if (el) el.textContent = label;
  }
}

function setStaticPreview() {
  clearTimeout(liveTimer);
  liveRequest++;
  const images = [$('stats-img'), $('mobile-stats-img')].filter(Boolean);
  const theme = $('theme').value === 'light' ? 'light' : 'dark';
  previewMode = 'static';
  setPreviewMode('Static preview');
  setStatus(null);
  images.forEach((img) => { img.src = STATIC_PREVIEW[theme]; });
}

function loadLivePreview(active) {
  clearTimeout(liveTimer);
  const requestId = ++liveRequest;
  const images = [$('stats-img'), $('mobile-stats-img')].filter(Boolean);
  previewMode = 'live';
  setPreviewMode('Live preview');
  setStatus('Loading…');
  images.forEach((img) => {
    let tries = 0;
    img.onload = () => { if (requestId === liveRequest) setStatus(null); };
    img.onerror = () => {
      if (requestId !== liveRequest) return;
      if (tries++ < 2) {
        img.src = `${active}&retry=${Date.now()}-${tries}`;
        return;
      }
      setStatus('Profile not found or GitHub API unavailable.');
    };
    img.src = active;
  });
}

function scheduleLivePreview(active) {
  clearTimeout(liveTimer);
  liveTimer = setTimeout(() => loadLivePreview(active), LIVE_DEBOUNCE_MS);
}

function update(options = {}) {
  const user = $('user').value.trim().replace(/^@/, '');
  const view = $('view').value;
  const images = [$('stats-img'), $('mobile-stats-img')].filter(Boolean);
  $('finish-field').hidden = view !== 'badge';
  $('stats-description-field').hidden = view === 'badge';
  $('stats-secondary').hidden = view !== 'tile';
  $('title-label').textContent = view === 'badge' ? 'Custom label' : 'Custom title';
  $('title').placeholder = view === 'badge' ? 'default: metric name' : 'default: @username';
  $('speed-out').textContent = Number($('speed').value).toFixed(1) + '×';

  if (!/^[A-Za-z0-9-]{1,39}$/.test(user)) {
    setStatus('Enter a valid GitHub username.');
    images.forEach((img) => img.removeAttribute('src'));
    previewMode = 'static';
    liveRequest++;
    clearTimeout(liveTimer);
    return;
  }

  const dark = `${STATS_BASE}?${paramsFor('dark').toString()}`;
  const light = `${STATS_BASE}?${paramsFor('light').toString()}`;
  const theme = $('theme').value;
  const active = theme === 'light' ? light : dark;
  for (const stage of document.querySelectorAll('.preview-stage, .mobile-preview-frame')) stage.dataset.previewTheme = theme;
  const load = options.loadPreview ?? 'auto';
  if (load === false) setStaticPreview();
  else if (load === true) loadLivePreview(active);
  else {
    if (previewMode === 'static') setStaticPreview();
    scheduleLivePreview(active);
  }

  const snippets = buildSnippets({
    name: user.toLowerCase(),
    alt: `@${user} GitHub stats`,
    publicDark: dark,
    publicLight: light,
    source: 'public'
  });
  $('stats-md').value = snippets.markdown;
  $('stats-html').value = snippets.html;
  $('share-url').value = `${location.origin}${location.pathname}?${paramsFor($('theme').value).toString()}`;
}

for (const id of ['user', 'view', 'theme', 'title', 'subtitle', 'chips', 'font',
  'animation', 'accent', 'accent2', 'speed', 'icon', 'finish', 'metric']) {
  $(id)?.addEventListener('input', () => update());
  $(id)?.addEventListener('change', () => update());
}

document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', () => copy($(btn.dataset.copy).value, 'Copied!'));
});

document.querySelectorAll('[data-live-preview]').forEach((button) => {
  button.addEventListener('click', () => {
    if (previewMode === 'live') {
      setStatus(null);
      return;
    }
    update({ loadPreview: true });
  });
});

update({ loadPreview: hasShareConfig });
