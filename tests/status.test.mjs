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
  assert.equal(STATUS_TYPES.length, 4);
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

test('checks are fetched from the commit check-runs endpoint', async () => {
  const calls = [];
  const json = (body) => new Response(JSON.stringify(body), { status: 200 });
  const fakeFetch = async (url) => {
    calls.push(url);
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
  const fakeFetch = async () => new Response(JSON.stringify({
    workflow_runs: [{ status: 'in_progress', conclusion: null, head_sha: 'abc', head_branch: 'main' }]
  }), { status: 200 });
  const running = await fetchStatus({ type: 'build', user: 'u', repo: 'r', fetchImpl: fakeFetch });
  assert.equal(running.cacheTTL, 30);
  assert.equal(running.detail.sha, 'abc');

  const doneFetch = async () => new Response(JSON.stringify({
    workflow_runs: [{ status: 'completed', conclusion: 'success' }]
  }), { status: 200 });
  const done = await fetchStatus({ type: 'build', user: 'u', repo: 'r', fetchImpl: doneFetch });
  assert.equal(done.cacheTTL, 300);
});

test('invalid repositories are rejected before any API call', async () => {
  let calls = 0;
  const fakeFetch = async () => { calls++; return new Response('{}', { status: 200 }); };
  await assert.rejects(() => fetchStatus({ type: 'build', user: 'bad repo', repo: 'r', fetchImpl: fakeFetch }));
  assert.equal(calls, 0);
});
