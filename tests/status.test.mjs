import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STATUS_TYPES, mapBuildState, mapChecksState, mapReleaseState, mapIssuesState, fetchStatus, statusTarget
} from '../worker/src/status.js';
import { shieldsStatusPath } from '../worker/src/index.js';

test('build states map to four readable genres', () => {
  assert.deepEqual(mapBuildState({ status: 'queued' }).message, 'queued');
  assert.equal(mapBuildState({ status: 'in_progress' }).color, 'blue');
  assert.equal(mapBuildState({ status: 'completed', conclusion: 'success' }).icon, 'check');
  assert.equal(mapBuildState({ status: 'completed', conclusion: 'failure' }).color, 'red');
  assert.equal(mapBuildState(null).message, 'no runs');
  for (const type of ['deployment', 'coverage', 'pulls', 'repository', 'license', 'service']) {
    assert.ok(STATUS_TYPES.includes(type), type);
  }
});

test('checks, releases and issues map to stable badges', () => {
  assert.equal(mapChecksState([{ status: 'completed', conclusion: 'failure' }]).message, 'failing');
  assert.equal(mapChecksState([{ status: 'in_progress', conclusion: null }]).message, 'running');
  assert.equal(mapChecksState([]).color, 'grey');
  assert.equal(mapReleaseState({ tag_name: 'v2.4.0' }).message, 'v2.4.0');
  assert.equal(mapReleaseState(null, { name: 'v1.0' }).message, 'v1.0');
  assert.equal(mapIssuesState({ open_issues_count: 12 }).message, '12 open');
  assert.equal(mapIssuesState({ open_issues_count: 0 }).color, 'green');
});

test('provider redirects are rejected without relying on the error redirect mode', async () => {
  const requests = [];
  await assert.rejects(() => fetchStatus({
    type: 'service',
    fetchImpl: async (url, options) => {
      requests.push({ url, redirect: options.redirect });
      if (options.redirect === 'error') throw new TypeError('redirect mode unsupported');
      return new Response(null, {
        status: 302,
        headers: { Location: 'https://redirected.example/status.json' }
      });
    }
  }), /Provider responded 302/);
  assert.equal(requests.length, 1, 'the redirect destination is never requested');
  assert.equal(requests[0].redirect, 'manual');
});

test('checks are fetched from the commit check-runs endpoint', async () => {
  const calls = [];
  const json = (body) => new Response(JSON.stringify(body), { status: 200 });
  const fakeFetch = async (url) => {
    calls.push(url);
    if (url.endsWith('/repos/u/r')) return json({ private: false });
    if (url.endsWith('/commits?per_page=1')) return json([{ sha: 'abc' }]);
    if (url.includes('/commits/abc/check-runs')) {
      return json({ check_runs: [{ status: 'completed', conclusion: 'success' }] });
    }
    return new Response('', { status: 404 });
  };
  const state = await fetchStatus({ type: 'checks', user: 'u', repo: 'r', fetchImpl: fakeFetch });
  assert.equal(state.message, 'passing');
  assert.ok(calls.some((url) => url.includes('/commits/abc/check-runs')));
});

test('running states get a short cache, terminal states a long one', async () => {
  const fakeFetch = async (url) => new Response(JSON.stringify(url.endsWith('/repos/u/r') ? { private: false } : {
    workflow_runs: [{ status: 'in_progress', conclusion: null, head_sha: 'abc', head_branch: 'main' }]
  }), { status: 200 });
  const running = await fetchStatus({ type: 'build', user: 'u', repo: 'r', fetchImpl: fakeFetch });
  assert.equal(running.cacheTTL, 30);
  assert.equal(running.detail.sha, 'abc');

  const doneFetch = async (url) => new Response(JSON.stringify(url.endsWith('/repos/u/r') ? { private: false } : {
    workflow_runs: [{ status: 'completed', conclusion: 'success' }]
  }), { status: 200 });
  const done = await fetchStatus({ type: 'build', user: 'u', repo: 'r', fetchImpl: doneFetch });
  assert.equal(done.cacheTTL, 300);
});

test('workflow states distinguish blocked, timed out, skipped and unknown', () => {
  for (const [run, message, color] of [
    [{ status: 'waiting' }, 'waiting', 'yellow'],
    [{ status: 'completed', conclusion: 'action_required' }, 'action required', 'yellow'],
    [{ status: 'completed', conclusion: 'timed_out' }, 'timed out', 'red'],
    [{ status: 'completed', conclusion: 'skipped' }, 'skipped', 'grey'],
    [{ status: 'something_new' }, 'unknown', 'grey']
  ]) {
    assert.equal(mapBuildState(run).message, message);
    assert.equal(mapBuildState(run).color, color);
  }
});

test('checks distinguish skipped, cancelled and queued from passing', () => {
  for (const [checks, message] of [
    [[{ status: 'completed', conclusion: 'skipped' }], 'skipped'],
    [[{ status: 'completed', conclusion: 'cancelled' }], 'cancelled'],
    [[{ status: 'queued' }, { status: 'completed', conclusion: 'success' }], 'queued'],
    [[{ status: 'completed', conclusion: 'neutral' }], 'neutral']
  ]) assert.equal(mapChecksState(checks).message, message);
});

test('deployment is scoped to the requested environment and uses its latest status', async () => {
  const state = await fetchStatus({
    type: 'deployment', user: 'u', repo: 'r', environment: 'Preview / EU',
    fetchImpl: async (url) => {
      if (url.endsWith('/repos/u/r')) return Response.json({ private: false });
      if (url.includes('/deployments?')) {
        assert.equal(new URL(url).searchParams.get('environment'), 'Preview / EU');
        return Response.json([{ id: 21 }]);
      }
      assert.match(url, /deployments\/21\/statuses/);
      return Response.json([{ state: 'in_progress' }]);
    }
  });
  assert.equal(state.message, 'deploying');
  assert.equal(state.cacheTTL, 30);
});

test('issue count excludes pull requests and private repository status is withheld', async () => {
  const state = await fetchStatus({
    type: 'issues', user: 'u', repo: 'r',
    fetchImpl: async (url) => url.endsWith('/repos/u/r')
      ? Response.json({ private: false, has_issues: true, open_issues_count: 77 })
      : Response.json({ total_count: 0 })
  });
  assert.equal(state.message, 'none');
  await assert.rejects(() => fetchStatus({
    type: 'build', user: 'u', repo: 'r',
    fetchImpl: async () => Response.json({ private: true })
  }), /public/);
});

test('coverage and service health use bounded public providers', async () => {
  const coverage = await fetchStatus({
    type: 'coverage', user: 'u', repo: 'r',
    fetchImpl: async (url) => url.endsWith('/repos/u/r')
      ? Response.json({ private: false })
      : Response.json({ private: false, totals: { coverage: 82.4 } })
  });
  assert.equal(coverage.message, '82.4%');
  const service = await fetchStatus({
    type: 'service',
    fetchImpl: async (url) => {
      assert.equal(url, 'https://www.githubstatus.com/api/v2/status.json');
      return Response.json({ status: { indicator: 'critical' } });
    }
  });
  assert.equal(service.message, 'major outage');
});

test('prerelease badges ignore stable releases and drafts', async () => {
  const state = await fetchStatus({
    type: 'release', user: 'u', repo: 'r', channel: 'prerelease',
    fetchImpl: async (url) => {
      if (url.endsWith('/repos/u/r')) return Response.json({ private: false });
      assert.match(url, /\/releases\?/);
      return Response.json([
        { tag_name: 'v3-preview', prerelease: true, draft: true },
        { tag_name: 'v2', prerelease: false },
        { tag_name: 'v2.1-rc.1', prerelease: true, draft: false }
      ]);
    }
  });
  assert.equal(state.message, 'v2.1-rc.1');
  assert.equal(state.color, 'yellow');
});

test('invalid repositories are rejected before any API call', async () => {
  let calls = 0;
  const fakeFetch = async () => { calls++; return new Response('{}', { status: 200 }); };
  await assert.rejects(() => fetchStatus({ type: 'build', user: 'bad repo', repo: 'r', fetchImpl: fakeFetch }));
  assert.equal(calls, 0);
});

test('repository counters and last commit come from public GitHub data', async () => {
  const repoJSON = { private: false, stargazers_count: 1234, forks_count: 56 };
  const fakeFetch = async (url) => {
    if (url.endsWith('/repos/u/r')) return Response.json(repoJSON);
    if (url.includes('/contributors?per_page=1')) {
      return new Response('[{"login":"a"}]', {
        status: 200,
        headers: { Link: '<https://api.github.com/repositories/1/contributors?per_page=1&page=2>; rel="next", <https://api.github.com/repositories/1/contributors?per_page=1&page=42>; rel="last"' }
      });
    }
    if (url.includes('/commits?per_page=1')) {
      return Response.json([{ sha: 'abcdef1234567', commit: { committer: { date: new Date(Date.now() - 3.5 * 86400000).toISOString() } } }]);
    }
    return new Response('', { status: 404 });
  };
  const stars = await fetchStatus({ type: 'stars', user: 'u', repo: 'r', fetchImpl: fakeFetch });
  assert.equal(stars.message, '1234');
  assert.equal(stars.color, 'blue');
  assert.equal((await fetchStatus({ type: 'forks', user: 'u', repo: 'r', fetchImpl: fakeFetch })).message, '56');
  const contributors = await fetchStatus({ type: 'contributors', user: 'u', repo: 'r', fetchImpl: fakeFetch });
  assert.equal(contributors.message, '42');
  assert.equal(contributors.color, 'blue');
  const commit = await fetchStatus({ type: 'last-commit', user: 'u', repo: 'r', fetchImpl: fakeFetch });
  assert.equal(commit.message, 'abcdef1 · 3d ago');
  assert.equal(commit.icon, 'tag');
});

test('contributors fall back to the first page size without a Link header', async () => {
  const fakeFetch = async (url) => url.endsWith('/repos/u/r')
    ? Response.json({ private: false })
    : Response.json([{ login: 'a' }]);
  const state = await fetchStatus({ type: 'contributors', user: 'u', repo: 'r', fetchImpl: fakeFetch });
  assert.equal(state.message, '1');
});

test('repository counters stay private-safe', async () => {
  await assert.rejects(() => fetchStatus({
    type: 'stars', user: 'u', repo: 'r',
    fetchImpl: async () => Response.json({ private: true, stargazers_count: 9 })
  }), /public/);
});

test('package versions come from public registries', async () => {
  const seen = [];
  const fakeFetch = async (url) => {
    seen.push(url);
    if (url === 'https://registry.npmjs.org/left-pad/latest') return Response.json({ version: '1.3.0' });
    if (url === 'https://pypi.org/pypi/requests/json') return Response.json({ info: { version: '2.32.3' } });
    if (url === 'https://crates.io/api/v1/crates/serde') return Response.json({ crate: { max_stable_version: '1.0.219' } });
    return new Response('', { status: 404 });
  };
  const npm = await fetchStatus({ type: 'package', package: 'left-pad', fetchImpl: fakeFetch });
  assert.equal(npm.message, '1.3.0');
  assert.equal(npm.color, 'blue');
  assert.equal((await fetchStatus({ type: 'package', package: 'requests', registry: 'pypi', fetchImpl: fakeFetch })).message, '2.32.3');
  assert.equal((await fetchStatus({ type: 'package', package: 'serde', registry: 'crates', fetchImpl: fakeFetch })).message, '1.0.219');
  assert.deepEqual(seen.sort(), [
    'https://crates.io/api/v1/crates/serde',
    'https://pypi.org/pypi/requests/json',
    'https://registry.npmjs.org/left-pad/latest'
  ]);
  const missing = await fetchStatus({ type: 'package', package: 'nope', fetchImpl: fakeFetch });
  assert.equal(missing.message, 'not found');
  const offline = await fetchStatus({
    type: 'package', package: 'left-pad', fetchImpl: async () => { throw new TypeError('network'); }
  });
  assert.equal(offline.message, 'unavailable');
  assert.equal(offline.color, 'grey');
});

test('uptime checks reachability with a HEAD request', async () => {
  const methods = [];
  const respond = (status) => async (url, options) => {
    methods.push(options.method);
    assert.equal(url, 'https://example.com');
    return new Response(null, { status });
  };
  const up = await fetchStatus({ type: 'uptime', site: 'https://example.com', fetchImpl: respond(200) });
  assert.equal(up.message, 'up');
  assert.equal(up.color, 'green');
  const down = await fetchStatus({ type: 'uptime', site: 'https://example.com', fetchImpl: respond(503) });
  assert.equal(down.message, 'down');
  assert.equal(down.color, 'red');
  const unreachable = await fetchStatus({
    type: 'uptime', site: 'https://example.com', fetchImpl: async () => { throw new TypeError('dns'); }
  });
  assert.equal(unreachable.message, 'unavailable');
  assert.equal(unreachable.color, 'grey');
  assert.deepEqual(methods, ['HEAD', 'HEAD']);
});

test('new status types validate their own fields', () => {
  assert.ok(['stars', 'forks', 'contributors', 'last-commit', 'package', 'uptime'].every((type) => STATUS_TYPES.includes(type)));
  assert.deepEqual(statusTarget('stars', { user: 'u', repo: 'r' }), { user: 'u', repo: 'r' });
  assert.deepEqual(statusTarget('package', { package: 'left-pad' }), { package: 'left-pad', registry: 'npm' });
  assert.deepEqual(statusTarget('package', { package: 'requests', registry: 'pypi' }), { package: 'requests', registry: 'pypi' });
  assert.deepEqual(statusTarget('uptime', { site: 'https://example.com' }), { site: 'https://example.com' });
  assert.deepEqual(statusTarget('uptime', { site: 'https://status.example.org:8443' }), { site: 'https://status.example.org:8443' });
  assert.deepEqual(statusTarget('uptime', { site: 'https://example.com.' }), { site: 'https://example.com.' });
  for (const [type, input] of [
    ['package', {}],
    ['package', { package: '..' }],
    ['package', { package: 'left-pad', registry: 'gem' }],
    ['uptime', {}],
    ['uptime', { site: 'http://example.com' }],
    ['uptime', { site: 'https://example.com/path' }],
    ['uptime', { site: 'https://127.0.0.1' }],
    ['uptime', { site: 'https://192.168.1.4' }],
    ['uptime', { site: 'https://[::1]' }],
    ['uptime', { site: 'https://[::ffff:127.0.0.1]' }],
    ['uptime', { site: 'https://2130706433' }],
    ['uptime', { site: 'https://169.254.169.254' }],
    ['uptime', { site: 'https://localhost' }],
    ['uptime', { site: 'https://localhost.' }],
    ['uptime', { site: 'https://localhost%2e' }],
    ['uptime', { site: 'https://127.0.0.1.' }]
  ]) {
    assert.throws(() => statusTarget(type, input), (error) => error.status === 400, `${type} ${JSON.stringify(input)}`);
  }
});

test('shields-style paths map to stars, forks, contributors, last-commit and packages', () => {
  assert.deepEqual(shieldsStatusPath('/github/stars/benoitpetit/tuile'), { type: 'stars', user: 'benoitpetit', repo: 'tuile' });
  assert.deepEqual(shieldsStatusPath('/github/forks/benoitpetit/tuile'), { type: 'forks', user: 'benoitpetit', repo: 'tuile' });
  assert.deepEqual(shieldsStatusPath('/github/contributors/benoitpetit/tuile'), { type: 'contributors', user: 'benoitpetit', repo: 'tuile' });
  assert.deepEqual(shieldsStatusPath('/github/last-commit/benoitpetit/tuile'), { type: 'last-commit', user: 'benoitpetit', repo: 'tuile' });
  assert.deepEqual(shieldsStatusPath('/npm/v/left-pad'), { type: 'package', package: 'left-pad', registry: 'npm' });
  assert.deepEqual(shieldsStatusPath('/pypi/v/requests'), { type: 'package', package: 'requests', registry: 'pypi' });
  assert.deepEqual(shieldsStatusPath('/crates/v/serde'), { type: 'package', package: 'serde', registry: 'crates' });
});
