import './site.js';
import { copy, STATS_BASE } from './site.js';
import { buildSnippets } from './snippet.js';

const $ = (id) => document.getElementById(id);

const urlFor = (user, kind, theme) =>
  `${STATS_BASE}?user=${encodeURIComponent(user)}&kind=${kind}&theme=${theme}`;

function update() {
  const user = $('user').value.trim().replace(/^@/, '');
  const kind = $('kind').value;
  const theme = $('theme').value;

  if (!/^[A-Za-z0-9-]{1,39}$/.test(user)) {
    $('preview-error').hidden = false;
    $('stats-img').removeAttribute('src');
    return;
  }
  $('preview-error').hidden = true;

  const dark = urlFor(user, kind, 'dark');
  const light = urlFor(user, kind, 'light');
  $('stats-img').onload = () => { $('preview-error').hidden = true; };
  $('stats-img').onerror = () => {
    $('preview-error').hidden = false;
    $('preview-error').textContent = 'Profile not found or GitHub API unavailable.';
  };
  $('preview-error').hidden = false;
  $('preview-error').textContent = 'Loading…';
  $('stats-img').src = dark;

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

for (const id of ['user', 'kind', 'theme']) {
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
