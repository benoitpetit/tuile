import { CHART_EXAMPLES } from './charts-examples.js';
import { STATS_EXAMPLES } from './stats-examples.js';
import { statusGalleryEntries } from './status-gallery-entries.js';
import { previewFiles } from './preview-paths.js';

/** Groupes affichés par les filtres des galeries live. */
const CHART_GROUPS = {
  activity: 'Activity', events: 'Activity', languages: 'Languages',
  contributors: 'Contributors', 'top-repos': 'Repositories'
};
const STATS_GROUPS = {
  badge: 'Badges', tile: 'Headers', card: 'Cards', compact: 'Headers', spark: 'Minimal'
};

/** Ajoute les chemins dark/light des SVG statiques à chaque modèle. */
const withPreviews = (collection, entries) => entries.map((entry, index) => ({
  ...entry,
  ...previewFiles(collection, entry.label, index)
}));

export const CHART_MODELS = withPreviews('charts', CHART_EXAMPLES
  .map((entry) => ({ ...entry, group: CHART_GROUPS[entry.type] })));

export const STATS_MODELS = withPreviews('stats', STATS_EXAMPLES
  .map((entry) => ({ ...entry, view: entry.view || 'badge' }))
  .map((entry) => ({ ...entry, group: STATS_GROUPS[entry.view] })));

export const STATUS_MODELS = withPreviews('status', statusGalleryEntries());

/** Aperçus de la vitrine stats de la page d'accueil (tuile desktop, badge mobile). */
export const STATS_FEATURE = {
  tile: {
    user: 'benoitpetit', view: 'tile', label: 'Stats feature · tile',
    previewDark: 'previews/stats/stats-feature-tile-dark.svg',
    previewLight: 'previews/stats/stats-feature-tile-light.svg'
  },
  badge: {
    user: 'benoitpetit', view: 'badge', label: 'Stats feature · badge',
    previewDark: 'previews/stats/stats-feature-badge-dark.svg',
    previewLight: 'previews/stats/stats-feature-badge-light.svg'
  }
};
