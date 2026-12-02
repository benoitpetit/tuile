import { CHART_BASE } from './site.js';
import { retryAll } from './resilient-image.js';

/** Un exemple par style, avec des palettes et des icônes variées. */
const EXAMPLES = [
  { type: 'top-repos', user: 'benoitpetit', label: 'Top repos · bars' },
  { type: 'events', user: 'benoitpetit', label: 'Events · bars', accent: '#0ea5e9' },
  { type: 'activity', user: 'benoitpetit', repo: 'tuile', label: 'Commits · line', style: 'line' },
  { type: 'events', user: 'torvalds', label: 'Events · area', style: 'area', accent: '#22c55e' },
  { type: 'languages', user: 'benoitpetit', repo: 'tuile', label: 'Languages · donut', style: 'donut' },
  { type: 'languages', user: 'sindresorhus', repo: 'sindresorhus', label: 'Donut · violet', style: 'donut', accent: '#7c3aed' },
  { type: 'top-repos', user: 'octocat', label: 'Repos · stacked', style: 'stacked', accent: '#eab308' },
  { type: 'contributors', user: 'benoitpetit', repo: 'tuile', label: 'Contributors', style: 'bars', icon: 'heart', accent: '#ec4899' },
  { type: 'activity', user: 'benoitpetit', repo: 'tuile', label: 'Serif chart', style: 'line', font: 'serif', icon: 'chart' },
  { type: 'events', user: 'gaearon', label: 'Animated · pulse', animation: 'pulse', accent: '#f43f5e' }
];

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

const container = document.getElementById('charts-gallery');
if (container) {
  container.innerHTML = EXAMPLES.map((example) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(example)) {
      if (key !== 'label') params.set(key, value);
    }
    const imageParams = new URLSearchParams(params);
    imageParams.set('theme', 'dark');
    return `<a class="card" href="charts.html?${params.toString()}" aria-label="${escapeHtml(example.label)} chart">
      <div class="card-preview"><img src="${CHART_BASE}?${imageParams.toString()}" alt="${escapeHtml(example.label)} chart" loading="lazy"></div>
      <div class="card-body"><div class="card-top"><h3>${escapeHtml(example.label)}</h3><span class="tag">Live</span></div></div>
    </a>`;
  }).join('');
  retryAll(container);
}
