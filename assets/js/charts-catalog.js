import { CHART_BASE } from './site.js';
import { mountLiveGallery } from './live-gallery.js';
import { CHART_MODELS } from './gallery-models.js';

mountLiveGallery({
  id: 'charts', base: CHART_BASE, page: 'charts.html', wide: true,
  entries: CHART_MODELS
});
