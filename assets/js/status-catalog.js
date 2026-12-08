// Shared by the collection, the configurator and the Worker.
import { workerBase } from './worker-urls.js';

export const STATUS_CATALOG = [
  { type: 'build', group: 'CI & quality', name: 'Build', source: 'GitHub Actions', fields: ['workflow', 'branch'],
    examples: { queued: 'waiting', requested: 'waiting', waiting: 'waiting', pending: 'waiting', building: 'active', passing: 'good', failing: 'bad', 'timed out': 'bad', 'startup failure': 'bad', 'action required': 'warning', stale: 'warning', cancelled: 'neutral', skipped: 'neutral', neutral: 'neutral', 'no runs': 'neutral' } },
  { type: 'checks', group: 'CI & quality', name: 'Checks', source: 'GitHub check runs', fields: ['branch'],
    examples: { queued: 'waiting', requested: 'waiting', waiting: 'waiting', pending: 'waiting', running: 'active', passing: 'good', failing: 'bad', 'timed out': 'bad', 'startup failure': 'bad', 'action required': 'warning', stale: 'warning', cancelled: 'neutral', skipped: 'neutral', neutral: 'neutral', 'no checks': 'neutral', 'no commits': 'neutral' } },
  { type: 'coverage', group: 'CI & quality', name: 'Coverage', source: 'Codecov · default branch', owner: 'codecov', repo: 'example-python',
    examples: { '97.5%': 'good', '82.4%': 'warning', '52%': 'bad', 'no report': 'neutral' } },
  { type: 'deployment', group: 'Delivery & health', name: 'Deployment', source: 'GitHub Deployments', fields: ['environment'],
    examples: { queued: 'waiting', pending: 'waiting', deploying: 'active', deployed: 'good', failed: 'bad', error: 'bad', inactive: 'neutral', 'no deployments': 'neutral' } },
  { type: 'release', group: 'Delivery & health', name: 'Release', source: 'GitHub releases and tags', fields: ['channel'], owner: 'sindresorhus', repo: 'ky',
    examples: { 'v2.4.0': 'info', 'v3.0.0-rc.1': 'warning', 'no release': 'neutral', 'no prerelease': 'neutral', 'no tags': 'neutral' } },
  { type: 'service', group: 'Delivery & health', name: 'GitHub status', source: 'GitHub Status · current health',
    examples: { operational: 'good', maintenance: 'waiting', degraded: 'degraded', 'partial outage': 'bad', 'major outage': 'bad' } },
  { type: 'issues', group: 'Repository', name: 'Issues', source: 'GitHub · open issues',
    examples: { none: 'good', '12 open': 'warning', disabled: 'neutral' } },
  { type: 'pulls', group: 'Repository', name: 'Pull requests', source: 'GitHub · count or one PR', fields: ['pr'],
    examples: { '4 open': 'warning', none: 'good', open: 'info', draft: 'neutral', 'review requested': 'warning', merged: 'good', closed: 'neutral' } },
  { type: 'repository', group: 'Repository', name: 'Repository', source: 'GitHub repository metadata',
    examples: { active: 'good', archived: 'neutral', disabled: 'bad' } },
  { type: 'license', group: 'Repository', name: 'License', source: 'GitHub license detection',
    examples: { MIT: 'info', 'custom license': 'info', 'no license': 'neutral' } },
  { type: 'stars', group: 'Repository', name: 'Stars', source: 'GitHub · stargazers',
    examples: { '1234': 'info', '0': 'info', 'unknown': 'neutral' } },
  { type: 'forks', group: 'Repository', name: 'Forks', source: 'GitHub · forks',
    examples: { '56': 'info', '0': 'info', 'unknown': 'neutral' } },
  { type: 'contributors', group: 'Repository', name: 'Contributors', source: 'GitHub · contributors',
    examples: { '42': 'info', '1': 'info', 'unknown': 'neutral' } },
  { type: 'last-commit', group: 'Repository', name: 'Last commit', source: 'GitHub · latest commit on default branch',
    examples: { 'abcdef1 · 0d ago': 'info', 'abcdef1 · 3d ago': 'info', 'no commits': 'neutral', 'unknown': 'neutral' } },
  { type: 'package', group: 'Packages & sites', name: 'Package version', source: 'npm, PyPI or crates.io · latest version', fields: ['package', 'registry'],
    defaults: { package: 'wrangler' },
    examples: { '1.3.0': 'info', '2.32.3': 'info', 'not found': 'neutral', 'unavailable': 'neutral' } },
  { type: 'uptime', group: 'Packages & sites', name: 'Uptime', source: 'HTTPS site · reachability', fields: ['site'],
    defaults: { site: 'https://github.com' },
    examples: { up: 'good', down: 'bad', unavailable: 'neutral' } },
  { type: 'gitlab-release', group: 'Delivery & health', name: 'GitLab release', source: 'GitLab · latest release', owner: 'gitlab-org', repo: 'gitlab-runner',
    examples: { 'v2.4.0': 'info', 'no release': 'neutral', unavailable: 'neutral' } },
  { type: 'gitlab-issues', group: 'Repository', name: 'GitLab issues', source: 'GitLab · open issues', owner: 'gitlab-org', repo: 'gitlab-runner',
    examples: { none: 'good', '12 open': 'warning', 'many open': 'warning', unavailable: 'neutral' } },
  { type: 'gitea-release', group: 'Delivery & health', name: 'Gitea release', source: 'Gitea or Codeberg · latest release', fields: ['host'], owner: 'gitea', repo: 'tea', defaults: { host: 'gitea.com' },
    examples: { 'v1.2.3': 'info', 'no release': 'neutral', unavailable: 'neutral' } },
  { type: 'jenkins-build', group: 'CI & quality', name: 'Jenkins build', source: 'Jenkins · last build', fields: ['job'],
    defaults: { job: 'https://jenkins.debian.net/job/chroot-installation_bookworm_bootstrap/api/json' },
    examples: { queued: 'waiting', building: 'active', passing: 'good', failing: 'bad', unstable: 'warning', cancelled: 'neutral', 'no builds': 'neutral', unavailable: 'neutral' } },
  { type: 'circleci-build', group: 'CI & quality', name: 'CircleCI pipeline', source: 'CircleCI · latest pipeline', owner: 'circleci', repo: 'circleci-docs',
    examples: { queued: 'waiting', running: 'active', passing: 'good', failing: 'bad', cancelled: 'neutral', 'no pipelines': 'neutral', unavailable: 'neutral' } },

  { type: 'nuget-version', group: 'Packages & sites', name: 'NuGet version', source: 'NuGet · latest version', fields: ['package'],
    defaults: { package: 'Newtonsoft.Json' },
    examples: { '2.1.0': 'info', unavailable: 'neutral' } },
  { type: 'discord-online', group: 'Packages & sites', name: 'Discord online', source: 'Discord widget · online members', fields: ['server'],
    defaults: { server: '81384788765712384' },
    examples: { '3 online': 'info', offline: 'neutral', unavailable: 'neutral' } }
];

export const STATUS_TYPES = STATUS_CATALOG.map(({ type }) => type);
export const STATUS_GROUPS = [...new Set(STATUS_CATALOG.map(({ group }) => group))];
export const STATUS_BASE = workerBase('/status');

const LIVE_EQUIVALENTS = {
  build: ['Build pending', 'Building', 'Queued', 'Failed', 'Cancelled', 'Scheduled', 'Build passing', 'In progress', 'All green'],
  checks: ['Running tests', 'Tests OK', 'Blocked'],
  deployment: ['Deploying', 'Shipped'],
  coverage: ['Coverage 98%'],
  release: ['Version 1.0', 'Releases'],
  issues: ['Open issues'],
  pulls: ['Review needed', 'Open PRs', 'Pull requests'],
  service: ['Maintenance', 'Operational'],
  stars: ['GitHub stars'],
  forks: ['Forks'],
  contributors: ['Contributors']
};
export const LIVE_STATUS_BY_LABEL = new Map(Object.entries(LIVE_EQUIVALENTS)
  .flatMap(([type, names]) => names.map((name) => [name, type])));
