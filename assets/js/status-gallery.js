import { mountLiveGallery } from './live-gallery.js';
import { STATUS_BASE, STATUS_CATALOG } from './status-catalog.js';

const STATUS_VARIANTS = [
  {
    type: 'build', group: 'CI & quality', label: 'Build · inline',
    description: 'Inline · monospace', user: 'benoitpetit', repo: 'tuile',
    layout: 'inline', finish: 'outline', font: 'mono', accent: '#3178c6'
  },
  {
    type: 'checks', group: 'CI & quality', label: 'Checks · compact',
    description: 'Compact · green accent', user: 'benoitpetit', repo: 'tuile',
    layout: 'inline', finish: 'soft', icon: 'check', accent: '#16a34a'
  },
  {
    type: 'coverage', group: 'CI & quality', label: 'Coverage · soft',
    description: 'Soft · serif', user: 'pytest-dev', repo: 'pytest',
    finish: 'soft', font: 'serif', icon: 'chart', accent: '#7c3aed'
  },
  {
    type: 'deployment', group: 'Delivery & health', label: 'Production deployment',
    description: 'Production environment', user: 'benoitpetit', repo: 'tuile',
    environment: 'production', layout: 'inline', finish: 'outline', accent: '#0284c7'
  },
  {
    type: 'pulls', group: 'Repository', label: 'Pull request · octocat',
    description: 'Pull request #1', user: 'octocat', repo: 'hello-world', pr: '1',
    layout: 'inline', finish: 'soft', icon: 'heart', accent: '#e11d48'
  }
];

mountLiveGallery({
  id: 'status', base: STATUS_BASE, page: 'status.html',
  entries: [
    ...STATUS_CATALOG.map(({ type, group, name, source, owner = 'benoitpetit', repo = 'tuile' }) => ({
      type, group, label: name, description: source,
      ...(type === 'service' ? {} : { user: owner, repo })
    })),
    ...STATUS_VARIANTS
  ]
});
