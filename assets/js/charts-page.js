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

function update() {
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
    return;
  }

  const dark = `${CHART_BASE}?${paramsFor('dark').toString()}`;
  const light = `${CHART_BASE}?${paramsFor('light').toString()}`;
  const theme = $('theme').value;
  const active = theme === 'light' ? light : dark;
  for (const stage of document.querySelectorAll('.preview-stage, .mobile-preview-frame')) stage.dataset.previewTheme = theme;
  setStatus('Loading…');
  images.forEach((img) => {
    let tries = 0;
    img.onload = () => setStatus(null);
    img.onerror = () => {
      if (tries++ < 2) {
        img.src = `${active}&retry=${Date.now()}-${tries}`;
        return;
      }
      setStatus('No data available for this chart.');
    };
    img.src = active;
  });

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
  $(id)?.addEventListener('input', update);
  $(id)?.addEventListener('change', update);
}

document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', () => copy($(btn.dataset.copy).value, 'Copied!'));
});

update();
