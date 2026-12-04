/** Libellés du bloc cible, adaptés au fournisseur réellement interrogé. */
const GITHUB = { owner: 'GitHub owner', repo: 'Repository' };
const GITLAB = { owner: 'GitLab namespace', repo: 'Project' };

const LABELS = {
  ...Object.fromEntries([
    'build', 'checks', 'coverage', 'deployment', 'release', 'issues', 'pulls',
    'repository', 'license', 'stars', 'forks', 'contributors', 'last-commit',
    'circleci-build'
  ].map((type) => [type, GITHUB])),
  'gitlab-release': GITLAB,
  'gitlab-issues': GITLAB
};

export const GROUP_COLORS = {
  'CI & quality': '#e08a63',
  'Delivery & health': '#22c55e',
  'Repository': '#3b82f6',
  'Packages & sites': '#8b5cf6'
};

export function targetLabels(type, host) {
  if (type === 'gitea-release') {
    const name = host === 'codeberg.org' ? 'Codeberg' : 'Gitea';
    return { owner: `${name} owner`, repo: 'Repository' };
  }
  return LABELS[type] || GITHUB;
}