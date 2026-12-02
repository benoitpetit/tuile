import { STATS_BASE } from './site.js';

/** Profils proposés en exemple sur la page d'accueil. */
const USERS = [
  'benoitpetit', 'torvalds', 'sindresorhus', 'octocat',
  'gaearon', 'yyx990803', 'sarahdrasner', 'kentcdodds'
];

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const container = document.getElementById('stats-gallery');
if (container) {
  container.innerHTML = USERS.map((user) => {
    const url = `${STATS_BASE}?user=${encodeURIComponent(user)}&kind=badge&theme=dark`;
    return `<a class="badge-card" href="stats.html?user=${encodeURIComponent(user)}" aria-label="Live GitHub stats for @${escapeHtml(user)}">
      <div class="preview"><img src="${url}" alt="@${escapeHtml(user)} GitHub stats" loading="lazy"></div>
      <div class="meta"><h3>@${escapeHtml(user)}</h3><span class="cat">Live</span></div>
    </a>`;
  }).join('');
}
