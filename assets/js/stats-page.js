import './site.js';
import { copy, STATS_BASE } from './site.js';
import { buildSnippets } from './snippet.js';

const $ = (id) => document.getElementById(id);

const initialQuery = new URLSearchParams(location.search);
const initialUser = initialQuery.get('user');
if (initialUser) $('user').value = initialUser.replace(/^@/, '');
if (initialQuery.get('view')) $('view').value = initialQuery.get('view');

const urlFor = (user, view, theme) =>
  `${STATS_BASE}?user=${encodeURIComponent(user)}&view=${view}&theme=${theme}`;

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
  const theme = $('theme').value;
  const images = [$('stats-img'), $('mobile-stats-img')].filter(Boolean);

  if (!/^[A-Za-z0-9-]{1,39}$/.test(user)) {
    setStatus('Enter a valid GitHub username.');
    images.forEach((img) => img.removeAttribute('src'));
    return;
  }

  const dark = urlFor(user, view, 'dark');
  const light = urlFor(user, view, 'light');
  setStatus('Loading…');
  images.forEach((img) => {
    let tries = 0;
    img.onload = () => setStatus(null);
    img.onerror = () => {
      if (tries++ < 2) {
        img.src = `${dark}&retry=${Date.now()}-${tries}`;
        return;
      }
      setStatus('Profile not found or GitHub API unavailable.');
    };
    img.src = dark;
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
}

for (const id of ['user', 'view', 'theme']) {
  $(id).addEventListener('input', update);
  $(id).addEventListener('change', update);
}

document.querySelectorAll('[data-copy]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = $(btn.dataset.copy);
    copy(target.value, 'Snippet copied!');
  });
});

update();
