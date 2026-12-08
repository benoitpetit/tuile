import './site.js';
import { copy, CHART_BASE } from './site.js';
import { buildSnippets } from './snippet.js';
import { liveParams, wireColor } from './live-options.js';
import { createIconPicker, brandAccent } from './icon-picker.js';
import { createZoom } from './zoom.js';

const $ = (id) => document.getElementById(id);
const query = new URLSearchParams(location.search);
for (const key of ['type', 'style', 'user', 'repo', 'theme', 'title', 'subtitle',
  'chips', 'font', 'animation', 'accent', 'accent2', 'icon', 'speed']) {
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
  images: [$('chart-img'), $('mobile-chart-img')],
  labels: [$('zoom-label'), $('mobile-zoom-label')],
  buttons: [...document.querySelectorAll('[data-zoom]')]
});

const STATIC_PREVIEW = {
  dark: 'previews/charts/charts-01-top-repos-bars-dark.svg',
  light: 'previews/charts/charts-01-top-repos-bars-light.svg',
};
const SHARE_KEYS = new Set(['type', 'style', 'user', 'repo', 'theme', 'title',
  'subtitle', 'chips', 'font', 'animation', 'accent', 'accent2', 'icon', 'speed']);
const hasShareConfig = [...query.keys()].some((key) => SHARE_KEYS.has(key));
const LIVE_DEBOUNCE_MS = 350;
let previewMode = 'static';
let liveTimer = 0;
let liveRequest = 0;

const REPO_TYPES = ['activity', 'languages', 'contributors'];
const SERIES_TYPES = ['activity', 'events'];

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
  const images = [$('chart-img'), $('mobile-chart-img')].filter(Boolean);
  const theme = $('theme').value === 'light' ? 'light' : 'dark';
  previewMode = 'static';
  setPreviewMode('Static preview');
  setStatus(null);
  images.forEach((img) => { img.src = STATIC_PREVIEW[theme]; });
}

function loadLivePreview(active) {
  clearTimeout(liveTimer);
  const requestId = ++liveRequest;
  const images = [$('chart-img'), $('mobile-chart-img')].filter(Boolean);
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
      setStatus('No data available for this chart.');
    };
    img.src = active;
  });
}

function scheduleLivePreview(active) {
  clearTimeout(liveTimer);
  liveTimer = setTimeout(() => loadLivePreview(active), LIVE_DEBOUNCE_MS);
}

function update(options = {}) {
  const type = $('type').value;
  const user = $('user').value.trim().replace(/^@/, '');
  const repo = REPO_TYPES.includes(type) ? $('repo').value.trim() : '';
  const images = [$('chart-img'), $('mobile-chart-img')].filter(Boolean);
  $('repo-field').hidden = !REPO_TYPES.includes(type);
  $('speed-out').textContent = Number($('speed').value).toFixed(1) + '×';

  for (const option of $('style').options) {
    const seriesOnly = ['line', 'area'].includes(option.value);
    const breakdownOnly = ['donut', 'stacked', 'waterfall'].includes(option.value);
    option.disabled = (seriesOnly && !SERIES_TYPES.includes(type))
      || (breakdownOnly && SERIES_TYPES.includes(type));
  }
  if ($('style').selectedOptions[0]?.disabled) $('style').value = 'bars';

  if (!/^[A-Za-z0-9-]{1,39}$/.test(user) || (REPO_TYPES.includes(type) && !/^[A-Za-z0-9._-]{1,100}$/.test(repo))) {
    setStatus('Enter a valid username and repository.');
    images.forEach((img) => img.removeAttribute('src'));
    previewMode = 'static';
    liveRequest++;
    clearTimeout(liveTimer);
    return;
  }

  const dark = `${CHART_BASE}?${paramsFor('dark').toString()}`;
  const light = `${CHART_BASE}?${paramsFor('light').toString()}`;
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
    name: repo ? `${user}-${repo}-${type}` : `${user}-${type}`,
    alt: `${type} chart for ${repo ? user + '/' + repo : '@' + user}`,
    publicDark: dark,
    publicLight: light,
    source: 'public'
  });
  $('chart-md').value = snippets.markdown;
  $('chart-html').value = snippets.html;
  $('share-url').value = `${location.origin}${location.pathname}?${paramsFor($('theme').value).toString()}`;
}

for (const id of ['type', 'style', 'user', 'repo', 'theme', 'title', 'subtitle',
  'chips', 'font', 'animation', 'accent', 'accent2', 'icon', 'speed']) {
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
