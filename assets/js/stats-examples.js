/**
 * Modèles de la galerie de statistiques de la page d'accueil.
 * Les aperçus statiques sont générés par scripts/generate-gallery-previews.mjs
 * avec des chiffres de démonstration : aucun appel à l'API GitHub.
 */
export const STATS_EXAMPLES = [
  { user: 'benoitpetit', label: 'benoitpetit · badge', view: 'badge' },
  { user: 'torvalds', label: 'torvalds', view: 'badge', accent: '#3178c6', icon: 'code' },
  { user: 'sindresorhus', label: 'sindresorhus', view: 'badge', accent: '#e11d48', icon: 'star' },
  { user: 'octocat', label: 'octocat', view: 'badge', accent: '#059669', font: 'mono' },
  { user: 'gaearon', label: 'gaearon', view: 'badge', accent: '#7c3aed', icon: 'spark' },
  { user: 'yyx990803', label: 'yyx990803', view: 'badge', accent: '#eab308', animation: 'pulse' },
  { user: 'kentcdodds', label: 'kentcdodds · card', view: 'card' },
  { user: 'addyosmani', label: 'addyosmani · compact', view: 'compact', accent: '#0ea5e9' },
  { user: 'benoitpetit', label: 'Serif header', view: 'tile', font: 'serif', icon: 'globe' },
  { user: 'benoitpetit', label: 'Minimal counters', view: 'spark', accent: '#0ea5e9', icon: 'chart' },
  { user: 'torvalds', label: 'outline badge', view: 'badge', finish: 'outline', icon: 'heart', accent: '#ec4899' },
  { user: 'octocat', label: 'flat badge', view: 'badge', finish: 'flat', accent: '#f59e0b', animation: 'blink' },
  { user: 'benoitpetit', label: 'Custom metric labels', view: 'compact', chips: 'FANS, DEPOTS, ETOILES', accent: '#10b981' },
  { user: 'benoitpetit', label: 'Followers · custom label', view: 'badge', metric: 'followers', title: 'Community' },
  { user: 'sindresorhus', label: 'Followers · soft badge', view: 'badge', metric: 'followers', finish: 'soft', accent: '#e11d48', icon: 'heart' }
];
