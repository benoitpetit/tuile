import { STATS_BASE } from './site.js';
import { retryAll } from './resilient-image.js';

/** Profils et formats proposés en exemple sur la page d'accueil. */
const EXAMPLES = [
  { user: 'benoitpetit', view: 'badge', label: 'benoitpetit' },
  { user: 'torvalds', view: 'badge', label: 'torvalds' },
  { user: 'sindresorhus', view: 'badge', label: 'sindresorhus' },
  { user: 'octocat', view: 'badge', label: 'octocat' },
  { user: 'gaearon', view: 'badge', label: 'gaearon' },
  { user: 'yyx990803', view: 'badge', label: 'yyx990803' },
  { user: 'kentcdodds', view: 'card', label: 'kentcdodds · card' },
  { user: 'addyosmani', view: 'compact', label: 'addyosmani · compact' }
];

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const container = document.getElementById('stats-gallery');
if (container) {
  container.innerHTML = EXAMPLES.map((example) => {
    const params = new URLSearchParams({ user: example.user, view: example.view });
    const imageParams = new URLSearchParams(params);
    imageParams.set('theme', 'dark');
    return `<a class="badge-card" href="stats.html?${params.toString()}" aria-label="Live GitHub stats for @${escapeHtml(example.user)}">
      <div class="preview"><img src="${STATS_BASE}?${imageParams.toString()}" alt="@${escapeHtml(example.user)} GitHub stats" loading="lazy"></div>
      <div class="meta"><h3>@${escapeHtml(example.label)}</h3><span class="cat">Live</span></div>
    </a>`;
  }).join('');
  retryAll(container);
}
