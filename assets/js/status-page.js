import './site.js';
import { copy } from './site.js';
import { buildSnippets } from './snippet.js';
import { liveParams, wireColor } from './live-options.js';
import { createIconPicker } from './icon-picker.js';
import { createZoom } from './zoom.js';
import { STATUS_CATALOG, STATUS_GROUPS, STATUS_BASE as BASE } from './status-catalog.js';
import { targetLabels, GROUP_COLORS } from './status-labels.js';
import { renderStatusBadge, statusState } from './status-design.js';

const $ = (id) => document.getElementById(id);
const fields = ['type', 'user', 'repo', 'theme', 'finish', 'title', 'font', 'animation',
  'accent', 'accent2', 'icon', 'speed', 'layout', 'workflow', 'branch', 'environment', 'pr', 'channel',
  'package', 'registry', 'site', 'host', 'job', 'server'];
const sourceFields = [...document.querySelectorAll('[data-status-field]')];
const typePicker = $('type-picker');

function syncPicker() {
  for (const button of typePicker.querySelectorAll('.type-option')) {
    button.setAttribute('aria-pressed', String(button.dataset.type === $('type').value));
  }
}

for (const groupName of STATUS_GROUPS) {
  const heading = document.createElement('div');
  heading.className = 'type-group';
  heading.textContent = groupName;
  heading.style.setProperty('--dot', GROUP_COLORS[groupName] || 'var(--signal)');
  typePicker.append(heading);
  for (const { type, name: label } of STATUS_CATALOG.filter((entry) => entry.group === groupName)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'type-option';
    button.dataset.type = type;
    button.setAttribute('aria-pressed', 'false');
    const dot = document.createElement('span');
    dot.className = 'type-dot';
    const name = document.createElement('span');
    name.className = 'type-name';
    name.textContent = label;
    button.append(dot, name);
    $('type').append(new Option(label, type));
    button.addEventListener('click', () => {
      $('type').value = type;
      syncPicker();
      update();
    });
    typePicker.append(button);
  }
}
const query = new URLSearchParams(location.search);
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
  const entry = STATUS_CATALOG.find(({ type }) => type === $('type').value);
  syncPicker();
  const labels = targetLabels(entry.type, $('host')?.value);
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
  const validRepo = /^[A-Za-z0-9-]{1,39}$/.test(user) && /^[A-Za-z0-9._-]{1,100}$/.test(repo) && !['.', '..'].includes(repo);
  const params = paramsFor(theme);
  const workflow = params.get('workflow');
  const pr = params.get('pr');
  const site = params.get('site');
  // A missing required value shows a readable placeholder badge instead of an
  // empty preview: the live URL would return 400 until the field is filled.
  const missingTarget = entry.type === 'package' && !params.get('package') ? 'set a name'
    : entry.type === 'uptime' && !/^https:\/\/[^\s/]+$/.test(site || '') ? 'set an https:// URL'
    : '';
  const error = !repoless && !validRepo ? 'Enter a valid owner and repository.'
    : workflow && (!/^[\w.-]+$/.test(workflow) || ['.', '..'].includes(workflow)) ? 'Enter a workflow file name or ID.'
    : pr && !/^[1-9]\d{0,14}$/.test(pr) ? 'Enter a valid pull request number.'
    : entry.type === 'jenkins-build' && !/^https:\/\/[^\s/]+\/job\//.test(params.get('job') || '')
      ? 'Enter a public https Jenkins job URL.'
    : entry.type === 'discord-online' && !/^\d{1,20}$/.test(params.get('server') || '')
      ? 'Enter a numeric Discord server ID.'
    : missingTarget ? `Preview: ${missingTarget}.`
    : '';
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
    return;
  }
  const dark = `${BASE}?${paramsFor('dark').toString()}`;
  const light = `${BASE}?${paramsFor('light').toString()}`;
  const previewURL = theme === 'light' ? light : dark;
  images.forEach((img) => {
    if (img.getAttribute('src') === previewURL) return;
    setStatus('Loading…');
    img.onload = () => setStatus(null);
    img.onerror = () => setStatus('Status preview unavailable.');
    img.src = previewURL;
  });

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
  $(id).addEventListener('input', update);
}
$('status-examples').parentElement.addEventListener('toggle', update);
document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', () => copy($(btn.dataset.copy).value, 'Copied!'));
});

syncPicker();
update();
