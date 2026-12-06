import { mountLiveGallery } from './live-gallery.js';
import { STATUS_BASE } from './status-catalog.js';
import { STATUS_MODELS } from './gallery-models.js';

mountLiveGallery({
  id: 'status', base: STATUS_BASE, page: 'status.html',
  entries: STATUS_MODELS
});
