import './site.js';
import { copy } from './site.js';
import { buildSnippets } from './snippet.js';
import { liveParams, wireColor } from './live-options.js';
import { createIconPicker } from './icon-picker.js';
import { createZoom } from './zoom.js';
import { STATUS_CATALOG, STATUS_GROUPS, STATUS_BASE as BASE } from './status-catalog.js';
import { targetLabels } from './status-labels.js';
import { normalizeGiteaHost } from './gitea-host.js';
import { renderStatusBadge, statusState } from './status-design.js';
import { validateStatusParams } from './status-validation.js';

const $ = (id) => document.getElementById(id);
const fields = ['type', 'user', 'repo', 'theme', 'finish', 'title', 'font', 'animation',
  'accent', 'accent2', 'icon', 'speed', 'layout', 'workflow', 'branch', 'environment', 'pr', 'channel',
  'package', 'registry', 'site', 'host', 'job', 'server'];
const sourceFields = [...document.querySelectorAll('[data-status-field]')];
for (const groupName of STATUS_GROUPS) {
  const group = document.createElement('optgroup');
  group.label = groupName;
  for (const { type, name: label } of STATUS_CATALOG.filter((entry) => entry.group === groupName)) {
    group.append(new Option(label, type));
  }
  $('type').append(group);
}
const query = new URLSearchParams(location.search);
const composerRequestId = query.get('requestId') || '';
const composerMode = query.get('composer') === '1'
  && Boolean(composerRequestId)
  && window.parent !== window;
if (!STATUS_CATALOG.some(({ type }) => type === query.get('type'))) query.delete('type');
const example = STATUS_CATALOG.find(({ type }) => type === query.get('type'));
if (example?.owner && !query.has('user') && !query.has('repo')) {
  $('user').value = example.owner;
  $('repo').value = example.repo;
}
for (const [key, value] of Object.entries(example?.defaults || {})) {
  if (!query.has(key) && !$(key).value) $(key).value = value;
}
for (const key of fields) {
  const value = query.get(key);
  const field = $(key);
  if (value && (field.tagName !== 'SELECT' || [...field.options].some((option) => option.value === value))) {
    field.value = value;
  }
}
if (!$('type').value && $('type').options.length) $('type').value = $('type').options[0].value;

for (const id of ['accent', 'accent2']) wireColor(id);
const picker = createIconPicker({
  generic: $('icon-grid'), brand: $('brand-grid'), pager: $('brand-pagination'),
  label: $('brand-label'), search: $('icon-search'), input: $('icon'),
  initial: $('icon').value,
  onSelect: () => update()
});
$('reset-icon').addEventListener('click', () => {
  picker.setSelected('');
  update();
});
createZoom({
  images: [$('status-img'), $('mobile-status-img')],
  labels: [$('zoom-label'), $('mobile-zoom-label')],
  buttons: [...document.querySelectorAll('[data-zoom]')]
});

const STATIC_PREVIEW = {
  dark: 'previews/status/status-01-build-dark.svg',
  light: 'previews/status/status-01-build-light.svg',
};
const SHARE_KEYS = new Set(['type', 'user', 'repo', 'theme', 'finish', 'title', 'font',
  'animation', 'accent', 'accent2', 'icon', 'speed', 'layout', 'workflow', 'branch',
  'environment', 'pr', 'channel', 'package', 'registry', 'site', 'host', 'job', 'server']);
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
    if (key === 'host') return normalizeGiteaHost($('host')?.value);
    return $(key)?.value;
  });
}

function setStatus(message) {
  for (const id of ['preview-error', 'mobile-preview-error']) {
    const el = $(id);
    if (!el) continue;
    el.hidden = !message;
    if (message) el.textContent = message;
    else el.textContent = '';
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
  const images = [$('status-img'), $('mobile-status-img')].filter(Boolean);
  const theme = $('theme').value === 'light' ? 'light' : 'dark';
  previewMode = 'static';
  setPreviewMode('Static preview');
  setStatus(null);
  images.forEach((img) => { img.src = STATIC_PREVIEW[theme]; });
}

function loadLivePreview(active) {
  clearTimeout(liveTimer);
  const requestId = ++liveRequest;
  const images = [$('status-img'), $('mobile-status-img')].filter(Boolean);
  previewMode = 'live';
  setPreviewMode('Live preview');
  setStatus('Loading…');
  images.forEach((img) => {
    img.onload = () => { if (requestId === liveRequest) setStatus(null); };
    img.onerror = () => {
      if (requestId !== liveRequest) return;
      setStatus('Status preview unavailable.');
    };
    img.src = active;
  });
}

function scheduleLivePreview(active) {
  clearTimeout(liveTimer);
  liveTimer = setTimeout(() => loadLivePreview(active), LIVE_DEBOUNCE_MS);
}

function update(options = {}) {
  const entry = STATUS_CATALOG.find(({ type }) => type === $('type').value);
  const labels = targetLabels(entry.type, normalizeGiteaHost($('host')?.value));
  $('owner-label').textContent = labels.owner;
  $('repo-label').textContent = labels.repo;
  $('status-source').textContent = entry.source;
  const repoless = ['service', 'package', 'uptime', 'jenkins-build', 'nuget-version', 'discord-online'].includes(entry.type);
  $('repository-target').hidden = repoless;
  for (const field of sourceFields) field.hidden = !entry.fields?.includes(field.dataset.statusField);
  const theme = $('theme').value;
  $('preview').dataset.previewTheme = theme;
  document.querySelector('.mobile-preview-frame').dataset.previewTheme = theme;
  $('status-examples').dataset.previewTheme = theme;
  const examples = $('status-examples');
  if (examples.parentElement.open) {
    const params = paramsFor(theme);
    const label = entry.type === 'service' ? 'github' : entry.type === 'pulls' && params.has('pr')
      ? 'pull request' : entry.type;
    const states = { ...entry.examples, unknown: 'neutral', unavailable: 'neutral' };
    examples.replaceChildren(...Object.entries(states).map(([message, tone]) => {
      const img = document.createElement('img');
      img.alt = message;
      img.src = `data:image/svg+xml,${encodeURIComponent(renderStatusBadge(statusState(label, message, tone), params, theme))}`;
      return img;
    }));
  }
  const user = $('user').value.trim().replace(/^@/, '');
  const repo = $('repo').value.trim();
  const images = [$('status-img'), $('mobile-status-img')].filter(Boolean);
  $('speed-out').textContent = Number($('speed').value).toFixed(1) + '×';
  const params = paramsFor(theme);
  const error = validateStatusParams(params);
  const missingTarget = error?.startsWith('Preview: ')
    ? error.slice('Preview: '.length).replace(/\.$/, '')
    : '';
  if (composerApply) composerApply.disabled = !composerMode || Boolean(error);
  if (error) {
    setStatus(error);
    const label = entry.type === 'service' ? 'github' : entry.type === 'pulls' && params.has('pr')
      ? 'pull request' : entry.type;
    if (missingTarget) {
      const placeholder = `data:image/svg+xml,${encodeURIComponent(renderStatusBadge(statusState(label, missingTarget, 'neutral'), params, theme))}`;
      images.forEach((img) => {
        if (img.getAttribute('src') !== placeholder) img.src = placeholder;
      });
    } else {
      images.forEach((img) => img.removeAttribute('src'));
    }
    for (const id of ['status-md', 'status-html', 'share-url']) $(id).value = '';
    previewMode = 'static';
    liveRequest++;
    clearTimeout(liveTimer);
    return;
  }
  const dark = `${BASE}?${paramsFor('dark').toString()}`;
  const light = `${BASE}?${paramsFor('light').toString()}`;
  const previewURL = theme === 'light' ? light : dark;
  const load = options.loadPreview ?? 'auto';
  if (load === false) setStaticPreview();
  else if (load === true) loadLivePreview(previewURL);
  else {
    if (previewMode === 'static') setStaticPreview();
    scheduleLivePreview(previewURL);
  }

  const subject = entry.type === 'package' || entry.type === 'nuget-version' ? params.get('package')
    : entry.type === 'uptime' ? site.replace(/^https:\/\//, '')
      : entry.type === 'jenkins-build' ? (params.get('job') || 'jenkins').split('/').filter(Boolean).slice(-2).join('/')
        : entry.type === 'discord-online' ? params.get('server') : `${user}/${repo}`;
  const target = entry.type === 'service' ? 'GitHub' : subject;
  const snippets = buildSnippets({
    name: `${target.replace('/', '-')}-${entry.type}`,
    alt: `${entry.name} for ${target}`,
    publicDark: dark,
    publicLight: light,
    source: 'public'
  });
  $('status-md').value = snippets.markdown;
  $('status-html').value = snippets.html;
  $('share-url').value = `${location.origin}${location.pathname}?${params.toString()}`;
}

for (const id of fields.filter((id) => id !== 'icon')) {
  $(id).addEventListener('input', () => update());
}
$('status-examples').parentElement.addEventListener('toggle', update);
document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', () => copy($(btn.dataset.copy).value, 'Copied!'));
});

const composerApply = $('composer-apply');
const composerApplyRow = $('composer-apply-row');
if (composerApply) {
  composerApply.hidden = !composerMode;
  if (composerApplyRow) composerApplyRow.hidden = !composerMode;
  composerApply.addEventListener('click', () => {
    if (!composerMode || !composerRequestId) return;
    window.parent.postMessage({
      type: 'tuile:composer:apply',
      requestId: composerRequestId,
      kind: 'live-status',
      value: Object.fromEntries(paramsFor($('theme').value))
    }, location.origin);
  });
}

document.querySelectorAll('[data-live-preview]').forEach((button) => {
  button.addEventListener('click', () => {
    if (previewMode === 'live') { setStatus(null); return; }
    update({ loadPreview: true });
  });
});

update({ loadPreview: hasShareConfig });
