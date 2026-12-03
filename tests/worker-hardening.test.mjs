import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/src/index.js';
import { parseBadgePath } from '../worker/src/live-badge.js';
import { statusTarget } from '../worker/src/status.js';
import { stateFromWebhook, storeStatus, readStatus } from '../worker/src/webhook.js';
import { fetchGitHubStats, renderStatsTile } from '../worker/src/stats.js';

function installMocks(fetchImpl) {
  const entries = new Map();
  const keyOf = (key) => key instanceof Request ? key.url : new URL(key).href;
  const cache = {
    async match(key) { return entries.get(keyOf(key))?.clone() || null; },
    async put(key, response) { entries.set(keyOf(key), response.clone()); }
  };
  const previousCaches = globalThis.caches;
  const previousFetch = globalThis.fetch;
  globalThis.caches = { default: cache };
  globalThis.fetch = fetchImpl;
  return {
    entries,
    restore() {
      if (previousCaches === undefined) delete globalThis.caches;
      else globalThis.caches = previousCaches;
      globalThis.fetch = previousFetch;
    }
  };
}

const profileMock = async (input) => {
  const url = new URL(input);
  if (url.pathname === '/users/u') return Response.json({ login: 'u', followers: 1, public_repos: 1 });
  if (url.pathname === '/users/u/repos') return Response.json([]);
  if (url.pathname === '/repos/u/r/languages') return Response.json({ TypeScript: 100 });
  throw new Error(`Unexpected provider request: ${url}`);
};

test('shields path escaping preserves literal hyphens, underscores and encoded spaces', () => {
  assert.deepEqual(parseBadgePath('/badge/code--style-prettier--check-green'), {
    label: 'code-style', message: 'prettier-check', color: 'green'
  });
  assert.deepEqual(parseBadgePath('/badge/code__style-prettier-green'), {
    label: 'code_style', message: 'prettier', color: 'green'
  });
  assert.deepEqual(parseBadgePath('/badge/hello%2520world-passing-green'), {
    label: 'hello world', message: 'passing', color: 'green'
  });
});

test('over-long badge and stats fields report truncation in a response header', async () => {
  const mocks = installMocks(profileMock);
  try {
    const badge = await worker.fetch(new Request(`https://worker.test/badge/${'x'.repeat(40)}-ok-green`));
    assert.equal(badge.headers.get('x-tuile-truncated'), 'label');
    const stats = await worker.fetch(new Request(`https://worker.test/stats?user=u&title=${'y'.repeat(50)}`));
    assert.match(stats.headers.get('x-tuile-truncated') || '', /title/);
  } finally {
    mocks.restore();
  }
});

test('uptime rejects userinfo, internal hostnames and non-HTTPS targets', () => {
  assert.throws(
    () => statusTarget('uptime', { site: 'https://trusted.com@metadata.google.internal' }),
    /Invalid site/
  );
  assert.throws(() => statusTarget('uptime', { site: 'https://api.internal' }), /Invalid site/);
  assert.throws(() => statusTarget('uptime', { site: 'http://example.com' }), /Invalid site/);
  assert.deepEqual(statusTarget('uptime', { site: 'https://example.com' }), {
    site: 'https://example.com'
  });
});

test('branch and environment are validated like the other status fields', () => {
  assert.throws(
    () => statusTarget('build', { user: 'u', repo: 'r', branch: 'a b/c?d' }),
    /Invalid branch/
  );
  assert.throws(
    () => statusTarget('deployment', { user: 'u', repo: 'r', environment: 'prod\nnext' }),
    /Invalid environment/
  );
});

test('unknown query parameters do not create extra stats or chart cache entries', async () => {
  let providerCalls = 0;
  const mocks = installMocks(async (input) => {
    providerCalls++;
    return profileMock(input);
  });
  try {
    for (const [path, first, second] of [
      ['stats', 'https://worker.test/stats?user=u&noise=one', 'https://worker.test/stats?user=u&noise=two'],
      ['chart', 'https://worker.test/chart?type=languages&user=u&repo=r&noise=one', 'https://worker.test/chart?type=languages&user=u&repo=r&noise=two']
    ]) {
      const response = await worker.fetch(new Request(first), {});
      const svg = await response.text();
      const size = mocks.entries.size;
      const repeated = await worker.fetch(new Request(second), {});
      assert.equal(await repeated.text(), svg, `${path} reuses the same SVG`);
      assert.equal(mocks.entries.size, size, `${path} reuses the same cache entry`);
    }
    assert.equal(providerCalls, 3);
  } finally {
    mocks.restore();
  }
});

test('GitHub stats sum stars across every repository page', async () => {
  const fetchImpl = async (input) => {
    const url = new URL(input);
    if (url.pathname === '/users/u') return Response.json({ login: 'u', followers: 5 });
    if (url.pathname === '/users/u/repos') {
      if (!url.searchParams.has('page')) {
        return new Response(JSON.stringify([{ stargazers_count: 10, forks_count: 1 }]), {
          status: 200,
          headers: { Link: '<https://api.github.com/users/u/repos?per_page=100&type=owner&page=2>; rel="next"' }
        });
      }
      return Response.json([{ stargazers_count: 20, forks_count: 2 }]);
    }
    throw new Error(`Unexpected provider request: ${url}`);
  };
  const stats = await fetchGitHubStats('u', {}, fetchImpl);
  assert.equal(stats.stars, 30);
  assert.equal(stats.forks, 3);
});

test('a webhook state keeps the timestamp of the GitHub event', () => {
  const at = Date.parse('2026-01-02T03:04:05Z');
  const state = stateFromWebhook({
    workflow_run: {
      status: 'completed', conclusion: 'success', head_sha: 'abc', updated_at: '2026-01-02T03:04:05Z'
    }
  });
  assert.equal(state.at, at);
});

test('stored webhook state preserves the event timestamp', async () => {
  const values = new Map();
  const kv = {
    async put(key, value) { values.set(key, value); },
    async get(key) { return values.get(key) || null; }
  };
  const at = Date.parse('2026-01-02T03:04:05Z');
  const state = stateFromWebhook({
    workflow_run: { status: 'completed', conclusion: 'success', head_sha: 'abc', updated_at: '2026-01-02T03:04:05Z' }
  });
  await storeStatus(kv, 'u', 'r', state);
  assert.equal((await readStatus(kv, 'u', 'r')).at, at);
});

test('error responses carry the same CORS header as images', async () => {
  const missing = await worker.fetch(new Request('https://worker.test/unknown'));
  assert.equal(missing.status, 404);
  assert.equal(missing.headers.get('access-control-allow-origin'), '*');
  const invalid = await worker.fetch(new Request('https://worker.test/status?type=inconnu'));
  assert.equal(invalid.status, 400);
  assert.equal(invalid.headers.get('access-control-allow-origin'), '*');
});

test('an invalid chart username is rejected like an invalid stats username', async () => {
  const mocks = installMocks(profileMock);
  try {
    const response = await worker.fetch(new Request('https://worker.test/chart?type=languages&user=bad!!'));
    assert.equal(response.status, 400);
  } finally {
    mocks.restore();
  }
});

test('oversized webhook payloads are rejected before parsing', async () => {
  const response = await worker.fetch(new Request('https://worker.test/webhook/github', {
    method: 'POST',
    body: JSON.stringify({ padding: 'x'.repeat(70000) })
  }), {});
  assert.equal(response.status, 413);
});

test('custom chips only rename the three fixed stats metrics', () => {
  const svg = renderStatsTile(
    { login: 'u', name: 'U', followers: 1, repos: 2, stars: 3, forks: 0, gists: 0 },
    'dark',
    { chips: ['alpha', 'beta', 'gamma', 'delta'] }
  );
  assert.match(svg, /ALPHA/);
  assert.match(svg, /BETA/);
  assert.match(svg, /GAMMA/);
  assert.doesNotMatch(svg, /DELTA/);
  assert.match(svg, />1<\/text>/);
  assert.match(svg, />2<\/text>/);
  assert.match(svg, />3<\/text>/);
});
