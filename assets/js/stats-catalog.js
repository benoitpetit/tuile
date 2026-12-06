import { STATS_BASE } from './site.js';
import { mountLiveGallery } from './live-gallery.js';
import { STATS_MODELS } from './gallery-models.js';

mountLiveGallery({
  id: 'stats', base: STATS_BASE, page: 'stats.html',
  entries: STATS_MODELS
});
