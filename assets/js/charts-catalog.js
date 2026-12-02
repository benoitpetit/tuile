import { CHART_BASE } from './site.js';
import { retryAll } from './resilient-image.js';

const EXAMPLES = [
  { type: 'top-repos', user: 'benoitpetit', label: 'Top repositories' },
  { type: 'events', user: 'benoitpetit', label: 'Public activity' },
  { type: 'languages', user: 'benoitpetit', repo: 'tuile', label: 'Languages' },
  { type: 'activity', user: 'benoitpetit', repo: 'tuile', label: 'Commit activity' },
  { type: 'contributors', user: 'benoitpetit', repo: 'tuile', label: 'Contributors' }
];

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const container = document.getElementById('charts-gallery');
if (container) {
  container.innerHTML = EXAMPLES.map((example) => {
    const params = new URLSearchParams({ type: example.type, user: example.user });
    if (example.repo) params.set('repo', example.repo);
    const imageParams = new URLSearchParams(params);
    imageParams.set('theme', 'dark');
    const href = `charts.html?${params.toString()}`;
    const src = `${CHART_BASE}?${imageParams.toString()}`;
    return `<a class="card" href="${href}" aria-label="${escapeHtml(example.label)} chart">
      <div class="card-preview"><img src="${src}" alt="${escapeHtml(example.label)} chart" loading="lazy"></div>
      <div class="card-body"><div class="card-top"><h3>${escapeHtml(example.label)}</h3><span class="tag">Live</span></div></div>
    </a>`;
  }).join('');
  retryAll(container);
}
