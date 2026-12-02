import { STATUS_CATALOG, STATUS_TYPES } from '../../assets/js/status-catalog.js';
import { statusState } from '../../assets/js/status-design.js';

export { STATUS_TYPES };

export class StatusError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function publicJSON(fetchImpl, url, headers = { Accept: 'application/json' }) {
  const response = await fetchImpl(url, { headers, redirect: 'manual' });
  if (!response.ok) throw new StatusError(`Provider responded ${response.status}`, response.status);
  return response.json();
}

async function apiJSON(fetchImpl, path, env) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'tuile-status',
    'X-GitHub-Api-Version': '2022-11-28'
  };
  const url = `https://api.github.com${path}`;
  if (env.GITHUB_TOKEN) {
    try {
      return await publicJSON(fetchImpl, url, { ...headers, Authorization: `Bearer ${env.GITHUB_TOKEN}` });
    } catch (error) {
      if (![401, 403, 404, 429].includes(error.status)) throw error;
    }
  }
  return publicJSON(fetchImpl, url, headers);
}

const noData = (label, message) => statusState(label, message);
const workflowProgress = {
  queued: ['queued', 'waiting'],
  requested: ['requested', 'waiting'],
  waiting: ['waiting', 'waiting'],
  pending: ['pending', 'waiting'],
  in_progress: ['running', 'active']
};
const workflowConclusions = {
  failure: ['failing', 'bad'],
  timed_out: ['timed out', 'bad'],
  startup_failure: ['startup failure', 'bad'],
  action_required: ['action required', 'warning'],
  stale: ['stale', 'warning'],
  cancelled: ['cancelled', 'neutral'],
  skipped: ['skipped', 'neutral'],
  neutral: ['neutral', 'neutral'],
  success: ['passing', 'good']
};

function mappedState(label, mapping, key, detail) {
  const [message, tone] = Object.hasOwn(mapping, key) ? mapping[key] : ['unknown', 'neutral'];
  return statusState(label, message, tone, detail);
}

export function mapBuildState(run) {
  if (!run) return noData('build', 'no runs');
  const detail = {
    url: run.html_url, sha: run.head_sha, branch: run.head_branch,
    startedAt: run.run_started_at || run.created_at
  };
  if (run.status === 'in_progress') return statusState('build', 'building', 'active', detail);
  return run.status === 'completed'
    ? mappedState('build', workflowConclusions, run.conclusion, detail)
    : mappedState('build', workflowProgress, run.status, detail);
}

export function mapChecksState(checks) {
  const list = Array.isArray(checks) ? checks : [];
  if (!list.length) return noData('checks', 'no checks');
  // Failures and explicit intervention take priority even if other checks are still running.
  for (const conclusion of ['failure', 'timed_out', 'startup_failure', 'action_required']) {
    if (list.some((check) => check.status === 'completed' && check.conclusion === conclusion)) {
      return mappedState('checks', workflowConclusions, conclusion);
    }
  }
  for (const progress of ['in_progress', 'queued', 'waiting', 'pending', 'requested']) {
    if (list.some((check) => check.status === progress)) return mappedState('checks', workflowProgress, progress);
  }
  if (list.some((check) => check.status !== 'completed' || !Object.hasOwn(workflowConclusions, check.conclusion))) {
    return noData('checks', 'unknown');
  }
  for (const conclusion of ['stale', 'cancelled', 'success', 'neutral', 'skipped']) {
    if (list.some((check) => check.conclusion === conclusion)) return mappedState('checks', workflowConclusions, conclusion);
  }
  return noData('checks', 'unknown');
}

export function mapReleaseState(release, tag) {
  const version = release?.tag_name || tag?.name;
  return version
    ? statusState('release', String(version), 'info', { url: release?.html_url })
    : noData('release', 'no release');
}

function countState(label, count) {
  if (!Number.isSafeInteger(count) || count < 0) return noData(label, 'unknown');
  return statusState(label, count ? `${count} open` : 'none', count ? 'warning' : 'good');
}

export function mapIssuesState(repo) {
  return repo?.has_issues === false ? noData('issues', 'disabled') : countState('issues', repo?.open_issues_count);
}

const deploymentStates = {
  queued: ['queued', 'waiting'],
  pending: ['pending', 'waiting'],
  in_progress: ['deploying', 'active'],
  success: ['deployed', 'good'],
  failure: ['failed', 'bad'],
  error: ['error', 'bad'],
  inactive: ['inactive', 'neutral']
};

const serviceStates = {
  none: ['operational', 'good'],
  maintenance: ['maintenance', 'waiting'],
  minor: ['degraded', 'degraded'],
  major: ['partial outage', 'bad'],
  critical: ['major outage', 'bad']
};

function pullState(pull) {
  if (pull.merged) return statusState('pull request', 'merged', 'good');
  if (pull.state === 'closed') return noData('pull request', 'closed');
  if (pull.draft) return noData('pull request', 'draft');
  if (pull.requested_reviewers?.length || pull.requested_teams?.length) {
    return statusState('pull request', 'review requested', 'warning');
  }
  if (pull.state === 'open') return statusState('pull request', 'open', 'info');
  return noData('pull request', 'unknown');
}

export function statusTarget(type, input) {
  if (!STATUS_TYPES.includes(type)) throw new StatusError('Invalid status type', 400);
  if (type === 'service') return {};
  const user = String(input.user || '').trim().replace(/^@/, '');
  const repo = String(input.repo || '').trim();
  if (!/^[A-Za-z0-9-]{1,39}$/.test(user) || !/^[A-Za-z0-9._-]{1,100}$/.test(repo) || ['.', '..'].includes(repo)) {
    throw new StatusError('Invalid repository', 400);
  }
  const target = { user, repo };
  for (const field of STATUS_CATALOG.find((entry) => entry.type === type).fields || []) {
    const value = String(input[field] || '').trim();
    if (!value) continue;
    if (value.length > 255 || (field === 'workflow' && !/^[\w.-]+$/.test(value)) ||
        (field === 'workflow' && ['.', '..'].includes(value)) ||
        (field === 'pr' && !/^[1-9]\d{0,14}$/.test(value)) ||
        (field === 'channel' && !['stable', 'prerelease', 'tag'].includes(value))) {
      throw new StatusError(`Invalid ${field}`, 400);
    }
    target[field] = value;
  }
  return target;
}

export async function fetchStatus({ type, env = {}, fetchImpl = fetch, webhook, ...input }) {
  const target = statusTarget(type, input);
  const { user, repo, workflow, branch, environment, pr, channel } = target;
  if (type === 'service') {
    const data = await publicJSON(fetchImpl, 'https://www.githubstatus.com/api/v2/status.json');
    return { ...mappedState('github', serviceStates, data.status?.indicator), source: 'github-status' };
  }
  const path = `/repos/${user}/${repo}`;
  const github = (suffix = '') => apiJSON(fetchImpl, path + suffix, env);
  const repository = await github();
  // The token may have access to repositories that must never appear in public SVGs.
  if (repository.private !== false || (repository.visibility && repository.visibility !== 'public')) {
    throw new StatusError('Repository is not public', 404);
  }

  let state;
  switch (type) {
    case 'build': {
      if (!workflow && !branch && webhook?.at > Date.now() - 30_000) {
        return { ...webhook, cacheTTL: Math.min(webhook.cacheTTL || 30, 30) };
      }
      const params = new URLSearchParams({ per_page: '1' });
      if (branch) params.set('branch', branch);
      const actions = workflow ? `/actions/workflows/${encodeURIComponent(workflow)}` : '/actions';
      const runs = await github(`${actions}/runs?${params}`);
      state = mapBuildState(runs.workflow_runs?.[0]);
      break;
    }
    case 'checks': {
      const params = new URLSearchParams({ per_page: '1' });
      if (branch) params.set('sha', branch);
      const commits = await github(`/commits?${params}`).catch((error) => {
        if (error.status === 409) return [];
        throw error;
      });
      const sha = commits[0]?.sha;
      if (!sha) {
        state = noData('checks', 'no commits');
        break;
      }
      const checks = [];
      for (let page = 1; page <= 10; page++) {
        const suffix = page === 1 ? '' : `&page=${page}`;
        const data = await github(`/commits/${encodeURIComponent(sha)}/check-runs?per_page=100${suffix}`);
        checks.push(...data.check_runs);
        if (data.check_runs.length < 100 || checks.length >= data.total_count) break;
        if (page === 10) throw new StatusError('Too many check runs', 502);
      }
      state = mapChecksState(checks);
      break;
    }
    case 'release': {
      if (channel === 'tag') {
        const [tag] = await github('/tags?per_page=1');
        state = tag ? mapReleaseState(null, tag) : noData('release', 'no tags');
        break;
      }
      if (channel === 'prerelease') {
        state = noData('release', 'unknown');
        for (let page = 1; page <= 10; page++) {
          const releases = await github(`/releases?per_page=100&page=${page}`);
          const preview = releases.find((item) => item.prerelease && !item.draft && item.tag_name);
          if (preview) {
            state = statusState('release', preview.tag_name, 'warning');
            break;
          }
          if (releases.length < 100) {
            state = noData('release', 'no prerelease');
            break;
          }
        }
        break;
      }
      try {
        state = mapReleaseState(await github('/releases/latest'));
      } catch (error) {
        if (error.status !== 404) throw error;
        const [tag] = channel === 'stable' ? [] : await github('/tags?per_page=1');
        state = mapReleaseState(null, tag);
      }
      break;
    }
    case 'issues':
    case 'pulls': {
      if (type === 'issues' && repository.has_issues === false) {
        state = mapIssuesState(repository);
      } else if (type === 'pulls' && pr) {
        state = pullState(await github(`/pulls/${pr}`));
      } else {
        const qualifier = type === 'issues' ? 'issue' : 'pr';
        const params = new URLSearchParams({ q: `repo:${user}/${repo} is:${qualifier} is:open`, per_page: '1' });
        const data = await apiJSON(fetchImpl, `/search/issues?${params}`, env);
        state = data.incomplete_results ? noData(type, 'unknown') : countState(type, data.total_count);
      }
      break;
    }
    case 'deployment': {
      const params = new URLSearchParams({ per_page: '1' });
      if (environment) params.set('environment', environment);
      const deployments = await github(`/deployments?${params}`);
      const id = deployments[0]?.id;
      if (!Number.isSafeInteger(id)) {
        state = noData('deployment', 'no deployments');
        break;
      }
      const statuses = await github(`/deployments/${id}/statuses?per_page=1`);
      state = statuses[0] ? mappedState('deployment', deploymentStates, statuses[0].state)
        : statusState('deployment', 'pending', 'waiting');
      break;
    }
    case 'coverage': {
      const data = await publicJSON(fetchImpl, `https://api.codecov.io/api/v2/github/${user}/repos/${repo}/`)
        .catch((error) => {
          if (error.status === 404) return null;
          throw error;
        });
      const coverage = data?.private === false ? data.totals?.coverage : null;
      state = Number.isFinite(coverage) && coverage >= 0 && coverage <= 100
        ? statusState('coverage', `${Math.round(coverage * 100) / 100}%`,
          coverage >= 90 ? 'good' : coverage >= 70 ? 'warning' : 'bad')
        : noData('coverage', 'no report');
      return { ...state, source: 'codecov', user, repo };
    }
    case 'repository':
      state = repository.disabled ? statusState('repository', 'disabled', 'bad')
        : repository.archived ? noData('repository', 'archived') : statusState('repository', 'active', 'good');
      break;
    case 'license': {
      const license = repository.license?.spdx_id;
      state = license ? statusState('license', license === 'NOASSERTION' ? 'custom license' : license, 'info')
        : noData('license', 'no license');
      break;
    }
  }
  return { ...state, source: 'api', user, repo };
}
