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
    return;
  }

  const dark = `${STATS_BASE}?${paramsFor('dark').toString()}`;
  const light = `${STATS_BASE}?${paramsFor('light').toString()}`;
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
      setStatus('Profile not found or GitHub API unavailable.');
    };
    img.src = active;
  });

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
  $(id)?.addEventListener('input', update);
  $(id)?.addEventListener('change', update);
}

document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', () => copy($(btn.dataset.copy).value, 'Copied!'));
});

update();
