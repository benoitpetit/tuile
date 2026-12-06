/**
 * Modèles de la galerie de graphiques de la page d'accueil.
 * Les aperçus statiques sont générés par scripts/generate-gallery-previews.mjs :
 * aucune donnée GitHub n'est nécessaire pour afficher la collection.
 */
export const CHART_EXAMPLES = [
  { type: 'top-repos', user: 'benoitpetit', label: 'Top repos · bars' },
  { type: 'events', user: 'benoitpetit', label: 'Events · bars', accent: '#0ea5e9' },
  { type: 'activity', user: 'benoitpetit', repo: 'tuile', label: 'Commits · line', style: 'line' },
  { type: 'events', user: 'torvalds', label: 'Events · area', style: 'area', accent: '#22c55e' },
  { type: 'languages', user: 'benoitpetit', repo: 'tuile', label: 'Languages · donut', style: 'donut' },
  { type: 'languages', user: 'sindresorhus', repo: 'ky', label: 'Donut · violet', style: 'donut', accent: '#7c3aed' },
  { type: 'top-repos', user: 'octocat', label: 'Repos · stacked', style: 'stacked', accent: '#eab308' },
  { type: 'top-repos', user: 'benoitpetit', label: 'Repos · waterfall', style: 'waterfall' },
  { type: 'contributors', user: 'benoitpetit', repo: 'tuile', label: 'Contributors', style: 'bars', icon: 'heart', accent: '#ec4899' },
  { type: 'activity', user: 'benoitpetit', repo: 'tuile', label: 'Serif chart', style: 'line', font: 'serif', icon: 'chart' },
  { type: 'events', user: 'gaearon', label: 'Animated · pulse', animation: 'pulse', accent: '#f43f5e' },
  { type: 'activity', user: 'sindresorhus', repo: 'ky', label: 'Commits · area', style: 'area', accent: '#7c3aed' },
  { type: 'languages', user: 'vercel', repo: 'next.js', label: 'Languages · stacked', style: 'stacked', accent: '#0284c7' },
  { type: 'contributors', user: 'facebook', repo: 'react', label: 'Contributors · donut', style: 'donut', accent: '#e11d48' },
  { type: 'top-repos', user: 'octocat', label: 'Repositories · donut', style: 'donut', accent: '#059669' }
];
