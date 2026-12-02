import './site.js';
import { copy } from './site.js';
import { buildSnippets } from './snippet.js';
import { liveParams, wireColor } from './live-options.js';
import { createIconPicker } from './icon-picker.js';
import { createZoom } from './zoom.js';

const $ = (id) => document.getElementById(id);
const BASE = 'https://tuile-svg.devbyben.workers.dev/status';
const query = new URLSearchParams(location.search);
for (const key of ['type', 'user', 'repo', 'theme', 'finish', 'title', 'font', 'animation', 'accent', 'accent2', 'icon', 'speed']) {
  if (query.get(key) && $(key)) $(key).value = query.get(key);
}

for (const id of ['accent', 'accent2']) wireColor(id);
createIconPicker({
  generic: $('icon-grid'), brand: $('brand-grid'), pager: $('brand-pagination'),
  label: $('brand-label'), search: $('icon-search'), input: $('icon'),
  initial: $('icon').value,
  onSelect: () => update()
});
createZoom({
  images: [$('status-img'), $('mobile-status-img')],
  labels: [$('zoom-label'), $('mobile-zoom-label')],
  buttons: [...document.querySelectorAll('[data-zoom]')]
});

function paramsFor(theme) {
  const params = liveParams((key) => {
    if (key === 'user') return $('user').value.trim().replace(/^@/, '');
    if (key === 'theme') return theme;
    return $(key)?.value;
  });
  params.set('type', $('type').value);
  return params;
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
  const repo = $('repo').value.trim();
  const images = [$('status-img'), $('mobile-status-img')].filter(Boolean);
  $('speed-out').textContent = Number($('speed').value).toFixed(1) + '×';
  if (!/^[A-Za-z0-9-]{1,39}$/.test(user) || !/^[A-Za-z0-9._-]{1,100}$/.test(repo)) {
    setStatus('Enter a valid username and repository.');
    images.forEach((img) => img.removeAttribute('src'));
    return;
  }
  const dark = `${BASE}?${paramsFor('dark').toString()}`;
  const light = `${BASE}?${paramsFor('light').toString()}`;
  setStatus('Loading…');
  images.forEach((img) => {
    let tries = 0;
    img.onload = () => setStatus(null);
    img.onerror = () => {
      if (tries++ < 2) { img.src = `${dark}&retry=${Date.now()}-${tries}`; return; }
      setStatus('Status data unavailable.');
    };
    img.src = dark;
  });

  const snippets = buildSnippets({
    name: `${user}-${repo}-${$('type').value}`,
    alt: `${$('type').value} status for ${user}/${repo}`,
    publicDark: dark,
    publicLight: light,
    source: 'public'
  });
  $('status-md').value = snippets.markdown;
  $('status-html').value = snippets.html;
  $('share-url').value = `${location.origin}${location.pathname}?${paramsFor($('theme').value).toString()}`;
}

for (const id of ['type', 'user', 'repo', 'theme', 'finish', 'font', 'animation', 'accent', 'accent2', 'speed']) {
  $(id)?.addEventListener('input', update);
  $(id)?.addEventListener('change', update);
}
document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', () => copy($(btn.dataset.copy).value, 'Copied!'));
});

update();
