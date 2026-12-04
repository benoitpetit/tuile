import { STATUS_CATALOG } from './status-catalog.js';

export const STATUS_VARIANTS = [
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
    type: 'deployment', group: 'Delivery & health', label: 'GitHub Pages deployment',
    description: 'github-pages environment', user: 'benoitpetit', repo: 'tuile',
    environment: 'github-pages', layout: 'inline', finish: 'outline', accent: '#0284c7'
  },
  {
    type: 'pulls', group: 'Repository', label: 'Pull request · octocat',
    description: 'Pull request #1', user: 'octocat', repo: 'hello-world', pr: '1',
    layout: 'inline', finish: 'soft', icon: 'heart', accent: '#e11d48'
  }
];

export function statusGalleryEntries() {
  return [
    ...STATUS_CATALOG.map(({ type, group, name, source, defaults, owner = 'benoitpetit', repo = 'tuile' }) => ({
      type, group, label: name, description: source, ...defaults,
      ...(['service', 'package', 'uptime'].includes(type) ? {} : { user: owner, repo })
    })),
    ...STATUS_VARIANTS
  ];
}
