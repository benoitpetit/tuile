import { mountLiveGallery } from './live-gallery.js';
import { STATUS_BASE } from './status-catalog.js';
import { statusGalleryEntries } from './status-gallery-entries.js';

mountLiveGallery({
  id: 'status', base: STATUS_BASE, page: 'status.html',
  entries: statusGalleryEntries()
});
