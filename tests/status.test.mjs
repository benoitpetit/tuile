import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STATUS_TYPES, mapBuildState, mapChecksState, mapReleaseState, mapIssuesState, fetchStatus
} from '../worker/src/status.js';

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
