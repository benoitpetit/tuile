import { mountLiveGallery } from './live-gallery.js';
import { STATUS_BASE, STATUS_CATALOG } from './status-catalog.js';

mountLiveGallery({
  id: 'status', base: STATUS_BASE, page: 'status.html',
  entries: STATUS_CATALOG.map(({ type, group, name, source, owner = 'benoitpetit', repo = 'tuile' }) => ({
    type, group, label: name, description: source,
    ...(type === 'service' ? {} : { user: owner, repo })
  }))
});
