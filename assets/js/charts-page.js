import './site.js';
import { copy, CHART_BASE } from './site.js';
import { buildSnippets } from './snippet.js';

const $ = (id) => document.getElementById(id);
const query = new URLSearchParams(location.search);
if (query.get('user')) $('user').value = query.get('user').replace(/^@/, '');
if (query.get('repo')) $('repo').value = query.get('repo');
if (query.get('type')) $('type').value = query.get('type');
if (query.get('style')) $('style').value = query.get('style');

const REPO_TYPES = ['activity', 'languages', 'contributors'];
const SERIES_TYPES = ['activity', 'events'];
const urlFor = (type, user, repo, style, theme) =>
  `${CHART_BASE}?type=${encodeURIComponent(type)}&user=${encodeURIComponent(user)}`
  + `${repo ? '&repo=' + encodeURIComponent(repo) : ''}&style=${style}&theme=${theme}`;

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
  const repo = $('repo').value.trim();
  $('repo-field').hidden = !REPO_TYPES.includes(type);
  for (const option of $('style').options) {
    const seriesOnly = ['line', 'area'].includes(option.value);
    const breakdownOnly = ['donut', 'stacked'].includes(option.value);
    option.disabled = (seriesOnly && !SERIES_TYPES.includes(type))
      || (breakdownOnly && SERIES_TYPES.includes(type));
  }
  if ($('style').selectedOptions[0]?.disabled) $('style').value = 'bars';
  const style = $('style').value;
  const images = [$('chart-img'), $('mobile-chart-img')].filter(Boolean);

  if (!/^[A-Za-z0-9-]{1,39}$/.test(user) || (REPO_TYPES.includes(type) && !/^[A-Za-z0-9._-]{1,100}$/.test(repo))) {
    setStatus('Enter a valid username and repository.');
    images.forEach((img) => img.removeAttribute('src'));
    return;
  }

  const dark = urlFor(type, user, repo, style, 'dark');
  const light = urlFor(type, user, repo, style, 'light');
  setStatus('Loading…');
  images.forEach((img) => {
    let tries = 0;
    img.onload = () => setStatus(null);
    img.onerror = () => {
      if (tries++ < 2) {
        img.src = `${dark}&retry=${Date.now()}-${tries}`;
        return;
      }
      setStatus('No data available for this chart.');
    };
    img.src = dark;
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
}

for (const id of ['user', 'repo', 'type', 'style']) {
  $(id).addEventListener('input', update);
  $(id).addEventListener('change', update);
}

document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', () => copy($(btn.dataset.copy).value, 'Snippet copied!'));
});

update();
