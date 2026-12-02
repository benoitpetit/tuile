import { STATS_BASE } from './site.js';
import { mountLiveGallery } from './live-gallery.js';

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
  { user: 'benoitpetit', label: 'Serif header', view: 'tile', font: 'serif', icon: 'globe' },
  { user: 'benoitpetit', label: 'Minimal counters', view: 'spark', accent: '#0ea5e9', icon: 'chart' },
  { user: 'torvalds', label: 'outline badge', finish: 'outline', icon: 'heart', accent: '#ec4899' },
  { user: 'octocat', label: 'flat badge', finish: 'flat', accent: '#f59e0b', animation: 'blink' },
  { user: 'benoitpetit', label: 'Custom metric labels', view: 'compact', chips: 'FANS, DEPOTS, ETOILES', accent: '#10b981' },
  { user: 'benoitpetit', label: 'Followers · custom label', metric: 'followers', title: 'Community' },
  { user: 'sindresorhus', label: 'Followers · soft badge', metric: 'followers', finish: 'soft', accent: '#e11d48', icon: 'heart' }
];

const groups = { badge: 'Badges', tile: 'Headers', card: 'Cards', compact: 'Headers', spark: 'Minimal' };
mountLiveGallery({
  id: 'stats', base: STATS_BASE, page: 'stats.html',
  entries: EXAMPLES.map(({ view = 'badge', ...entry }) => ({ ...entry, view, group: groups[view] }))
});
