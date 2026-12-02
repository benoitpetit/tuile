import { STATS_BASE } from './site.js';
import { retryAll } from './resilient-image.js';

/** Exemples montrant les différents formats, couleurs et icônes. */
const EXAMPLES = [
  { user: 'benoitpetit', label: 'benoitpetit · badge' },
  { user: 'torvalds', label: 'torvalds', accent: '#3178c6', icon: 'code' },
  { user: 'sindresorhus', label: 'sindresorhus', accent: '#e11d48', icon: 'star' },
  { user: 'octocat', label: 'octocat', accent: '#059669', font: 'mono' },
  { user: 'gaearon', label: 'gaearon', accent: '#7c3aed', icon: 'spark' },
  { user: 'yyx990803', label: 'yyx990803', accent: '#eab308', animation: 'pulse' },
  { user: 'kentcdodds', label: 'kentcdodds · card', view: 'card' },
  { user: 'addyosmani', label: 'addyosmani · compact', view: 'compact', accent: '#0ea5e9' },
  { user: 'benoitpetit', label: 'mono · serif', view: 'tile', font: 'serif', icon: 'globe' },
  { user: 'torvalds', label: 'outline badge', finish: 'outline', icon: 'heart', accent: '#ec4899' },
  { user: 'octocat', label: 'flat badge', finish: 'flat', accent: '#f59e0b', animation: 'blink' },
  { user: 'benoitpetit', label: 'custom labels', chips: 'FANS, DEPOTS, ETOILES', accent: '#10b981' }
];

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const container = document.getElementById('stats-gallery');
if (container) {
  container.innerHTML = EXAMPLES.map((example) => {
    const params = new URLSearchParams({ user: example.user });
    for (const [key, value] of Object.entries(example)) {
      if (key !== 'user' && key !== 'label') params.set(key, value);
    }
    const imageParams = new URLSearchParams(params);
    imageParams.set('theme', 'dark');
    return `<a class="badge-card" href="stats.html?${params.toString()}" aria-label="Live GitHub stats for @${escapeHtml(example.user)}">
      <div class="preview"><img src="${STATS_BASE}?${imageParams.toString()}" alt="@${escapeHtml(example.user)} GitHub stats" loading="lazy"></div>
      <div class="meta"><h3>${escapeHtml(example.label)}</h3><span class="cat">Live</span></div>
    </a>`;
  }).join('');
  retryAll(container);
}
