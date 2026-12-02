/** États live d'un dépôt, rendus sous forme de badges. */
export const STATUS_TYPES = ['build', 'checks', 'release', 'issues'];

async function apiJSON(fetchImpl, path, env) {
  const token = env.GITHUB_TOKEN ? String(env.GITHUB_TOKEN) : '';
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'tuile-status',
    'X-GitHub-Api-Version': '2022-11-28'
  };
  const attempts = token ? [true, false] : [false];
  let lastError = null;
  for (const authenticated of attempts) {
    try {
      const requestHeaders = { ...headers };
      if (authenticated) requestHeaders.Authorization = `Bearer ${token}`;
      const res = await fetchImpl(`https://api.github.com${path}`, { headers: requestHeaders });
      if (!res.ok) throw new Error(`GitHub responded ${res.status}`);
      return await res.json();
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error('GitHub API unavailable');
}

const descriptor = (label, message, color, icon, animation, detail = {}) =>
  ({ label, message, color, icon, animation, detail });

export function mapBuildState(run) {
  if (!run) return descriptor('build', 'no runs', 'grey', 'eye', 'none');
  if (run.status === 'queued') return descriptor('build', 'queued', 'yellow', 'clock', 'breath', {
    url: run.html_url, branch: run.head_branch
  });
  if (run.status === 'in_progress') return descriptor('build', 'building', 'blue', 'bolt', 'pulse', {
    url: run.html_url, sha: run.head_sha, branch: run.head_branch,
    startedAt: run.run_started_at || run.created_at
  });
  if (run.status !== 'completed') return descriptor('build', String(run.status), 'grey', 'eye', 'none');
  if (run.conclusion === 'success') return descriptor('build', 'passing', 'green', 'check', 'breath');
  if (run.conclusion === 'failure') return descriptor('build', 'failing', 'red', 'eye', 'pulse');
  if (run.conclusion === 'cancelled') return descriptor('build', 'cancelled', 'grey', 'eye', 'none');
  return descriptor('build', run.conclusion || 'done', 'blue', 'check', 'none');
}

export function mapChecksState(checks) {
  const list = Array.isArray(checks) ? checks : [];
  if (!list.length) return descriptor('checks', 'no checks', 'grey', 'eye', 'none');
  if (list.some((check) => check.conclusion === 'failure')) {
    return descriptor('checks', 'failing', 'red', 'eye', 'pulse');
  }
  if (list.some((check) => check.status === 'in_progress' || check.status === 'queued')) {
    return descriptor('checks', 'running', 'blue', 'bolt', 'pulse');
  }
  if (list.every((check) => check.conclusion === 'success' || check.conclusion === 'neutral')) {
    return descriptor('checks', 'passing', 'green', 'check', 'breath');
  }
  return descriptor('checks', 'pending', 'yellow', 'clock', 'breath');
}

export function mapReleaseState(release, tag) {
  if (release?.tag_name || tag?.name) {
    return descriptor('release', String(release?.tag_name || tag.name).slice(0, 22), 'blue', 'tag', 'breath', {
      url: release?.html_url || tag?.commit?.url
    });
  }
  return descriptor('release', 'no release', 'grey', 'tag', 'none');
}

export function mapIssuesState(repo) {
  const count = Number(repo?.open_issues_count) || 0;
  return descriptor('issues', count ? `${count} open` : 'none', count ? 'yellow' : 'green',
    count ? 'eye' : 'check', count ? 'none' : 'breath');
}

/** Récupère l'état et choisit la durée de cache selon qu'il est terminal ou non. */
export async function fetchStatus({ type, user, repo, env = {}, fetchImpl = fetch }) {
  if (!STATUS_TYPES.includes(type)) throw new Error('Unknown status type');
  const login = String(user || '').replace(/^@/, '');
  const name = String(repo || '').trim();
  if (!/^[A-Za-z0-9-]{1,39}$/.test(login) || !/^[A-Za-z0-9._-]{1,100}$/.test(name)) {
    throw new Error('Invalid repository');
  }

  let state;
  if (type === 'build') {
    const runs = await apiJSON(fetchImpl, `/repos/${login}/${name}/actions/runs?per_page=1`, env);
    state = mapBuildState(Array.isArray(runs.workflow_runs) ? runs.workflow_runs[0] : null);
  } else if (type === 'checks') {
    // GitHub ne expose pas /repos/:owner/:repo/check-runs : il faut passer par un SHA.
    const commits = await apiJSON(fetchImpl, `/repos/${login}/${name}/commits?per_page=1`, env);
    const sha = Array.isArray(commits) ? commits[0]?.sha : null;
    if (!sha) throw new Error('No commit found');
    const checks = await apiJSON(fetchImpl,
      `/repos/${login}/${name}/commits/${sha}/check-runs?per_page=100`, env);
    state = mapChecksState(checks.check_runs);
  } else if (type === 'release') {
    let release = null;
    try {
      release = await apiJSON(fetchImpl, `/repos/${login}/${name}/releases/latest`, env);
    } catch {
      const tags = await apiJSON(fetchImpl, `/repos/${login}/${name}/tags?per_page=1`, env);
      state = mapReleaseState(null, Array.isArray(tags) ? tags[0] : null);
    }
    if (!state) state = mapReleaseState(release);
  } else {
    const repository = await apiJSON(fetchImpl, `/repos/${login}/${name}`, env);
    state = mapIssuesState(repository);
  }

  const running = ['queued', 'building', 'running', 'pending'].includes(state.message);
  return { ...state, cacheTTL: running ? 30 : 300, source: 'api', user: login, repo: name };
}
