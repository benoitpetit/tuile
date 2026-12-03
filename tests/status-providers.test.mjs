import test from 'node:test';
import assert from 'node:assert/strict';
import { STATUS_CATALOG, STATUS_TYPES } from '../assets/js/status-catalog.js';
import { fetchStatus, statusTarget } from '../worker/src/status.js';
import worker from '../worker/src/index.js';

const LEGACY_TYPES = [
  'build', 'checks', 'coverage', 'deployment', 'release', 'service', 'issues', 'pulls',
  'repository', 'license', 'stars', 'forks', 'contributors', 'last-commit', 'package', 'uptime'
];
const PROVIDER_TYPES = [
  'gitlab-release', 'gitlab-issues', 'gitea-release', 'jenkins-build', 'circleci-build',
  'docker-pulls', 'maven-version', 'nuget-version', 'discord-online', 'coverage-coveralls'
];
const JENKINS_JOB = 'https://ci.example.com/job/tuile/api/json';
const JENKINS_BUILD = 'https://ci.example.com/job/tuile/lastBuild/api/json';

const json = (body, init = {}) => new Response(JSON.stringify(body), { status: 200, ...init });
const failure = (status) => new Response('', { status });

test('third-party status types join the catalog without displacing the original 16', () => {
  assert.equal(LEGACY_TYPES.length, 16);
  for (const type of [...LEGACY_TYPES, ...PROVIDER_TYPES]) assert.ok(STATUS_TYPES.includes(type), type);
  assert.equal(new Set(STATUS_TYPES).size, STATUS_TYPES.length);
  for (const type of PROVIDER_TYPES) {
    const entry = STATUS_CATALOG.find((item) => item.type === type);
    assert.ok(entry, `${type} has a catalog entry`);
    assert.ok(entry.name && entry.source && entry.examples, `${type} is documentable`);
  }
  // Every gallery prefill must still validate against the live endpoint.
  for (const entry of STATUS_CATALOG) {
    const fields = Object.fromEntries((entry.fields || []).map((field) => [field, entry.defaults?.[field]]));
    const target = { user: 'u', repo: 'r', ...fields };
    assert.doesNotThrow(() => statusTarget(entry.type, target), entry.type);
  }
});

test('each provider validates its own fields through statusTarget', () => {
  assert.deepEqual(statusTarget('gitlab-release', { user: 'u', repo: 'r' }), { user: 'u', repo: 'r' });
  assert.deepEqual(statusTarget('gitlab-issues', { user: 'u', repo: 'r' }), { user: 'u', repo: 'r' });
  assert.deepEqual(statusTarget('gitea-release', { user: 'u', repo: 'r' }), { user: 'u', repo: 'r', host: 'gitea.com' });
  assert.deepEqual(statusTarget('gitea-release', { user: 'u', repo: 'r', host: 'Codeberg.org' }), { user: 'u', repo: 'r', host: 'codeberg.org' });
  assert.deepEqual(statusTarget('jenkins-build', { job: JENKINS_JOB }), { job: JENKINS_JOB });
  assert.deepEqual(statusTarget('circleci-build', { user: 'u', repo: 'r' }), { user: 'u', repo: 'r' });
  assert.deepEqual(statusTarget('docker-pulls', { image: 'library/busybox' }), { image: 'library/busybox' });
  assert.deepEqual(statusTarget('maven-version', { group: 'org.example', artifact: 'tuile' }), { group: 'org.example', artifact: 'tuile' });
  assert.deepEqual(statusTarget('nuget-version', { package: 'Newtonsoft.Json' }), { package: 'Newtonsoft.Json' });
  assert.deepEqual(statusTarget('discord-online', { server: '123456789012345678' }), { server: '123456789012345678' });
  assert.deepEqual(statusTarget('coverage-coveralls', { user: 'u', repo: 'r' }), { user: 'u', repo: 'r' });
});

test('host, job and package targets reject off-whitelist and non-public addresses before a fetch', async () => {
  const invalid = [
    ['gitea-release', { user: 'u', repo: 'r', host: 'evil.com' }],
    ['gitea-release', { user: 'u', repo: 'r', host: 'gitea.com.evil.com' }],
    ['gitea-release', { user: 'u', repo: 'r', host: 'http://gitea.com' }],
    ['gitea-release', { user: 'u', repo: 'r', host: 'gitea.com@evil.com' }],
    ['jenkins-build', {}],
    ['jenkins-build', { job: 'http://ci.example.com/job/tuile/api/json' }],
    ['jenkins-build', { job: 'https://user:pass@ci.example.com/job/tuile/api/json' }],
    ['jenkins-build', { job: 'https://ci.example.com@127.0.0.1/job/tuile/api/json' }],
    ['jenkins-build', { job: 'https://127.0.0.1/job/tuile/api/json' }],
    ['jenkins-build', { job: 'https://169.254.169.254/job/tuile/api/json' }],
    ['jenkins-build', { job: 'https://[::1]/job/tuile/api/json' }],
    ['jenkins-build', { job: 'https://2130706433/job/tuile/api/json' }],
    ['jenkins-build', { job: 'https://localhost/job/tuile/api/json' }],
    ['jenkins-build', { job: 'https://ci.local/job/tuile/api/json' }],
    ['jenkins-build', { job: 'https://ci.internal/job/tuile/api/json' }],
    ['jenkins-build', { job: 'https://ci.example.com/api/json' }],
    ['jenkins-build', { job: 'https://ci.example.com/job/tuile' }],
    ['jenkins-build', { job: 'https://ci.example.com/job/tuile/api/json?next=1' }],
    ['docker-pulls', {}],
    ['docker-pulls', { image: 'library/busybox/extra' }],
    ['docker-pulls', { image: '../etc' }],
    ['docker-pulls', { image: 'https://hub.docker.com/library/busybox' }],
    ['maven-version', { group: 'org.example' }],
    ['maven-version', { group: 'org/example', artifact: 'tuile' }],
    ['nuget-version', { package: 'a/b' }],
    ['nuget-version', { package: '..' }],
    ['discord-online', { server: 'abc' }],
    ['discord-online', { server: '123abc' }]
  ];
  for (const [type, input] of invalid) {
    assert.throws(() => statusTarget(type, input), (error) => error.status === 400, `${type} ${JSON.stringify(input)}`);
  }
  let calls = 0;
  await assert.rejects(() => fetchStatus({
    type: 'jenkins-build', job: 'http://ci.example.com/job/tuile/api/json',
    fetchImpl: async () => { calls++; return json({}); }
  }));
  assert.equal(calls, 0, 'a rejected target never reaches the network');
});

test('GitLab releases use the encoded namespace and keep a readable fallback', async () => {
  const urls = [];
  const fetchImpl = async (url) => { urls.push(url); return json([{ tag_name: 'v2.4.0', _links: { self: 'https://gitlab.com/g/p/-/releases/v2.4.0' } }]); };
  const state = await fetchStatus({ type: 'gitlab-release', user: 'g', repo: 'p', fetchImpl });
  assert.deepEqual(urls, ['https://gitlab.com/api/v4/projects/g%2Fp/releases']);
  assert.equal(state.message, 'v2.4.0');
  assert.equal(state.color, 'blue');
  assert.equal(state.source, 'gitlab');
  assert.equal(state.detail.url, 'https://gitlab.com/g/p/-/releases/v2.4.0');
  const empty = await fetchStatus({ type: 'gitlab-release', user: 'g', repo: 'p', fetchImpl: async () => json([]) });
  assert.equal(empty.message, 'no release');
  assert.equal(empty.color, 'grey');
  const failed = await fetchStatus({ type: 'gitlab-release', user: 'g', repo: 'p', fetchImpl: async () => failure(503) });
  assert.equal(failed.message, 'unavailable');
  assert.equal(failed.color, 'grey');
});

test('GitLab issues count from X-Total, then X-Next-Page, never a 500', async () => {
  let url;
  const counted = await fetchStatus({
    type: 'gitlab-issues', user: 'g', repo: 'p',
    fetchImpl: async (value) => { url = value; return json([{ iid: 1 }], { headers: { 'X-Total': '12' } }); }
  });
  assert.equal(url, 'https://gitlab.com/api/v4/projects/g%2Fp/issues?state=opened&per_page=1');
  assert.equal(counted.message, '12 open');
  assert.equal(counted.color, 'yellow');
  assert.equal(counted.source, 'gitlab');
  const paged = await fetchStatus({
    type: 'gitlab-issues', user: 'g', repo: 'p',
    fetchImpl: async () => json([{ iid: 1 }], { headers: { 'X-Next-Page': '2' } })
  });
  assert.equal(paged.message, 'many open');
  assert.equal(paged.color, 'yellow');
  const none = await fetchStatus({
    type: 'gitlab-issues', user: 'g', repo: 'p', fetchImpl: async () => json([], { headers: { 'X-Total': '0' } })
  });
  assert.equal(none.message, 'none');
  assert.equal(none.color, 'green');
  const failed = await fetchStatus({ type: 'gitlab-issues', user: 'g', repo: 'p', fetchImpl: async () => failure(500) });
  assert.equal(failed.message, 'unavailable');
  assert.equal(failed.color, 'grey');
});

test('Gitea releases default to gitea.com and accept only the whitelisted hosts', async () => {
  for (const [host, expected] of [[undefined, 'gitea.com'], ['codeberg.org', 'codeberg.org']]) {
    const urls = [];
    const state = await fetchStatus({
      type: 'gitea-release', user: 'u', repo: 'r', ...(host ? { host } : {}),
      fetchImpl: async (url) => { urls.push(url); return json([{ tag_name: 'v1.2.3' }]); }
    });
    assert.deepEqual(urls, [`https://${expected}/api/v1/repos/u/r/releases?limit=1`]);
    assert.equal(state.message, 'v1.2.3');
    assert.equal(state.color, 'blue');
    assert.equal(state.source, 'gitea');
  }
  const empty = await fetchStatus({ type: 'gitea-release', user: 'u', repo: 'r', fetchImpl: async () => json([]) });
  assert.equal(empty.message, 'no release');
  const failed = await fetchStatus({ type: 'gitea-release', user: 'u', repo: 'r', fetchImpl: async () => failure(404) });
  assert.equal(failed.message, 'no release');
  const offline = await fetchStatus({ type: 'gitea-release', user: 'u', repo: 'r', fetchImpl: async () => { throw new TypeError('offline'); } });
  assert.equal(offline.message, 'unavailable');
});

test('Jenkins builds read the last build from the configured public job', async () => {
  const urls = [];
  const build = (body) => fetchStatus({
    type: 'jenkins-build', job: JENKINS_JOB,
    fetchImpl: async (url, options) => {
      urls.push(url);
      assert.equal(options.redirect, 'manual');
      return json(body);
    }
  });
  for (const [body, message, color] of [
    [{ building: true, result: null }, 'building', 'blue'],
    [{ building: false, result: 'SUCCESS' }, 'passing', 'green'],
    [{ building: false, result: 'FAILURE' }, 'failing', 'red'],
    [{ building: false, result: 'UNSTABLE' }, 'unstable', 'yellow'],
    [{ building: false, result: 'ABORTED' }, 'cancelled', 'grey']
  ]) {
    const state = await build(body);
    assert.equal(state.message, message);
    assert.equal(state.color, color);
    assert.equal(state.label, 'build');
  }
  assert.deepEqual(urls, Array(5).fill(JENKINS_BUILD));
  const missing = await fetchStatus({ type: 'jenkins-build', job: JENKINS_JOB, fetchImpl: async () => failure(404) });
  assert.equal(missing.message, 'no builds');
  const failed = await fetchStatus({ type: 'jenkins-build', job: JENKINS_JOB, fetchImpl: async () => failure(500) });
  assert.equal(failed.message, 'unavailable');
});

test('CircleCI pipelines map their statuses and turn 401/404 into readable states', async () => {
  let url;
  const pipeline = (status) => fetchStatus({
    type: 'circleci-build', user: 'u', repo: 'r',
    fetchImpl: async (value) => { url = value; return json({ items: [{ status }] }); }
  });
  for (const [status, message, color] of [
    ['success', 'passing', 'green'], ['failed', 'failing', 'red'],
    ['running', 'running', 'blue'], ['queued', 'queued', 'yellow'],
    ['canceled', 'cancelled', 'grey'], ['brand-new', 'unknown', 'grey']
  ]) {
    const state = await pipeline(status);
    assert.equal(state.message, message, status);
    assert.equal(state.color, color, status);
  }
  assert.equal(url, 'https://circleci.com/api/v2/project/gh/u/r/pipeline?limit=1');
  const empty = await fetchStatus({ type: 'circleci-build', user: 'u', repo: 'r', fetchImpl: async () => json({ items: [] }) });
  assert.equal(empty.message, 'no pipelines');
  assert.equal((await fetchStatus({ type: 'circleci-build', user: 'u', repo: 'r', fetchImpl: async () => failure(401) })).message, 'unavailable');
  assert.equal((await fetchStatus({ type: 'circleci-build', user: 'u', repo: 'r', fetchImpl: async () => failure(404) })).message, 'not found');
});

test('Docker Hub pull counts come from the validated image path', async () => {
  let url;
  const state = await fetchStatus({
    type: 'docker-pulls', image: 'library/busybox',
    fetchImpl: async (value) => { url = value; return json({ pull_count: 1234 }); }
  });
  assert.equal(url, 'https://hub.docker.com/v2/repositories/library/busybox/');
  assert.equal(state.message, '1234');
  assert.equal(state.color, 'blue');
  assert.equal(state.source, 'docker');
  assert.equal((await fetchStatus({ type: 'docker-pulls', image: 'busybox', fetchImpl: async () => json({ pull_count: 0 }) })).message, '0');
  assert.equal((await fetchStatus({ type: 'docker-pulls', image: 'busybox', fetchImpl: async () => json({}) })).message, 'unknown');
  assert.equal((await fetchStatus({ type: 'docker-pulls', image: 'busybox', fetchImpl: async () => failure(404) })).message, 'not found');
  assert.equal((await fetchStatus({ type: 'docker-pulls', image: 'busybox', fetchImpl: async () => failure(429) })).message, 'unavailable');
});

test('Maven versions use a bounded Solr query and the gav document', async () => {
  let url;
  const state = await fetchStatus({
    type: 'maven-version', group: 'org.example', artifact: 'tuile',
    fetchImpl: async (value) => { url = value; return json({ response: { docs: [{ v: '1.0.219' }] } }); }
  });
  const parsed = new URL(url);
  assert.equal(`${parsed.origin}${parsed.pathname}`, 'https://search.maven.org/solrsearch/select');
  assert.equal(parsed.searchParams.get('q'), 'g:"org.example" AND a:"tuile"');
  assert.equal(parsed.searchParams.get('core'), 'gav');
  assert.equal(parsed.searchParams.get('rows'), '1');
  assert.equal(parsed.searchParams.get('wt'), 'json');
  assert.equal(state.message, '1.0.219');
  assert.equal(state.color, 'blue');
  assert.equal(state.source, 'maven');
  assert.equal((await fetchStatus({ type: 'maven-version', group: 'org.example', artifact: 'tuile', fetchImpl: async () => json({ response: { docs: [] } }) })).message, 'unavailable');
  assert.equal((await fetchStatus({ type: 'maven-version', group: 'org.example', artifact: 'tuile', fetchImpl: async () => failure(500) })).message, 'unavailable');
});

test('Maven versions fall back to Maven Central metadata when search times out', async () => {
  const state = await fetchStatus({
    type: 'maven-version', group: 'com.google.guava', artifact: 'guava',
    fetchImpl: async (url) => {
      if (String(url).includes('search.maven.org')) throw new Error('timeout');
      assert.match(String(url), /repo1\.maven\.org\/maven2\/com\/google\/guava\/guava\/maven-metadata\.xml$/);
      return new Response('<metadata><versioning><release>33.8.0-jre</release></versioning></metadata>', { status: 200 });
    }
  });
  assert.equal(state.message, '33.8.0-jre');
});

test('NuGet versions read the versions array of the real flat-container payload', async () => {
  const state = await fetchStatus({
    type: 'nuget-version', package: 'Newtonsoft.Json',
    fetchImpl: async () => json({ versions: ['1.0.0', '2.0.0', '2.1.0'] })
  });
  assert.equal(state.message, '2.1.0');
});

test('NuGet versions use the lowercase flat-container index', async () => {
  let url;
  const state = await fetchStatus({
    type: 'nuget-version', package: 'Newtonsoft.Json',
    fetchImpl: async (value) => { url = value; return json(['1.0.0', '2.0.0', '2.1.0']); }
  });
  assert.equal(url, 'https://api.nuget.org/v3-flatcontainer/newtonsoft.json/index.json');
  assert.equal(state.message, '2.1.0');
  assert.equal(state.color, 'blue');
  assert.equal(state.source, 'nuget');
  assert.equal((await fetchStatus({ type: 'nuget-version', package: 'a', fetchImpl: async () => json([]) })).message, 'unavailable');
  assert.equal((await fetchStatus({ type: 'nuget-version', package: 'a', fetchImpl: async () => failure(404) })).message, 'unavailable');
});

test('Discord widget counts the members currently online', async () => {
  let url;
  const state = await fetchStatus({
    type: 'discord-online', server: '123456789012345678',
    fetchImpl: async (value) => { url = value; return json({ members: [{}, {}, {}] }); }
  });
  assert.equal(url, 'https://discord.com/api/guilds/123456789012345678/widget.json');
  assert.equal(state.message, '3 online');
  assert.equal(state.color, 'blue');
  assert.equal(state.source, 'discord');
  assert.equal((await fetchStatus({ type: 'discord-online', server: '1', fetchImpl: async () => json({ members: [] }) })).message, 'offline');
  assert.equal((await fetchStatus({ type: 'discord-online', server: '1', fetchImpl: async () => failure(404) })).message, 'unavailable');
  assert.equal((await fetchStatus({ type: 'discord-online', server: '1', fetchImpl: async () => json({}) })).message, 'unavailable');
});

test('Coveralls failures degrade to a readable unavailable badge instead of a 500', async () => {
  let url;
  const coveralls = (body) => fetchStatus({
    type: 'coverage-coveralls', user: 'u', repo: 'r',
    fetchImpl: async (value) => { url = value; return json(body); }
  });
  assert.equal((await coveralls({ coverage: 95.5 })).message, '95.5%');
  assert.equal((await coveralls({ coverage: 95.5 })).color, 'green');
  assert.equal((await coveralls({ coverage: 82.4 })).color, 'yellow');
  assert.equal((await coveralls({ covered_percent: 52 })).color, 'red');
  assert.equal(url, 'https://coveralls.io/api/v1/repos/github/u/r.json');
  assert.equal((await coveralls({})).message, 'no report');
  assert.equal((await fetchStatus({ type: 'coverage-coveralls', user: 'u', repo: 'r', fetchImpl: async () => failure(503) })).message, 'unavailable');
  const offline = await fetchStatus({
    type: 'coverage-coveralls', user: 'u', repo: 'r',
    fetchImpl: async () => { throw new TypeError('dns'); }
  });
  assert.equal(offline.message, 'unavailable');
  assert.equal(offline.color, 'grey');
  await assert.doesNotReject(() => fetchStatus({
    type: 'coverage-coveralls', user: 'u', repo: 'r', fetchImpl: async () => { throw new Error('boom'); }
  }));
});

test('every provider request refuses redirects and uses a five second timeout', async () => {
  const cases = [
    [{ type: 'gitlab-release', user: 'u', repo: 'r' }, json([])],
    [{ type: 'gitlab-issues', user: 'u', repo: 'r' }, json([])],
    [{ type: 'gitea-release', user: 'u', repo: 'r' }, json([])],
    [{ type: 'jenkins-build', job: JENKINS_JOB }, json({ result: 'SUCCESS' })],
    [{ type: 'circleci-build', user: 'u', repo: 'r' }, json({ items: [] })],
    [{ type: 'docker-pulls', image: 'library/busybox' }, json({ pull_count: 1 })],
    [{ type: 'maven-version', group: 'org.example', artifact: 'a' }, json({ response: { docs: [{ v: '1' }] } })],
    [{ type: 'nuget-version', package: 'a' }, json(['1'])],
    [{ type: 'discord-online', server: '1' }, json({ members: [] })],
    [{ type: 'coverage-coveralls', user: 'u', repo: 'r' }, json({ coverage: 50 })]
  ];
  for (const [input, response] of cases) {
    const seen = [];
    await fetchStatus({
      ...input,
      fetchImpl: async (url, options) => {
        assert.ok(!url.includes('api.github.com'), `${input.type} must not call GitHub`);
        seen.push(options);
        return response;
      }
    });
    assert.ok(seen.length > 0, input.type);
    for (const options of seen) {
      assert.equal(options.redirect, 'manual', input.type);
      assert.ok(options.signal instanceof AbortSignal, input.type);
      assert.equal(options.signal.aborted, false, input.type);
    }
  }
  const original = AbortSignal.timeout;
  let timeout;
  AbortSignal.timeout = (ms) => { timeout = ms; return original(ms); };
  try {
    await fetchStatus({ type: 'docker-pulls', image: 'busybox', fetchImpl: async () => json({ pull_count: 1 }) });
  } finally {
    AbortSignal.timeout = original;
  }
  assert.equal(timeout, 5000);
});

test('the existing GitHub public-repository guard is left intact', async () => {
  await assert.rejects(() => fetchStatus({
    type: 'stars', user: 'u', repo: 'r',
    fetchImpl: async () => json({ private: true, stargazers_count: 9 })
  }), /public/);
  const state = await fetchStatus({
    type: 'stars', user: 'u', repo: 'r',
    fetchImpl: async () => json({ private: false, stargazers_count: 9 })
  });
  assert.equal(state.message, '9');
});

test('provider source fields are part of the status cache key', async () => {
  const previousCaches = globalThis.caches;
  const previousFetch = globalThis.fetch;
  const entries = new Map();
  const keyOf = (key) => key instanceof Request ? key.url : new URL(key).href;
  globalThis.caches = { default: {
    async match(key) { return entries.get(keyOf(key))?.clone() || null; },
    async put(key, response) { entries.set(keyOf(key), response.clone()); }
  } };
  globalThis.fetch = async (input) => {
    const url = new URL(input);
    const count = url.pathname.includes('/alpine/') ? 10 : 20;
    return Response.json({ pull_count: count });
  };
  try {
    const alpine = await worker.fetch(new Request(
      'https://worker.test/status?type=docker-pulls&image=library%2Falpine'
    ), {});
    const busybox = await worker.fetch(new Request(
      'https://worker.test/status?type=docker-pulls&image=library%2Fbusybox'
    ), {});
    const alpineSvg = await alpine.text();
    const busyboxSvg = await busybox.text();
    assert.match(alpineSvg, /<title[^>]*>docker: 10<\/title>/);
    assert.match(busyboxSvg, /<title[^>]*>docker: 20<\/title>/);
  } finally {
    if (previousCaches === undefined) delete globalThis.caches;
    else globalThis.caches = previousCaches;
    globalThis.fetch = previousFetch;
  }
});
test('provider requests use the User-Agent accepted by public APIs', async () => {
  let headers;
  await fetchStatus({
    type: 'docker-pulls', image: 'library/alpine',
    fetchImpl: async (_url, init) => { headers = init.headers; return Response.json({ pull_count: 1 }); }
  });
  assert.equal(headers['User-Agent'], 'tuile-dynamic');
});
test('a Docker Hub rate limit backs off for an hour instead of retrying every 30 seconds', async () => {
  const state = await fetchStatus({
    type: 'docker-pulls', image: 'library/alpine',
    fetchImpl: async () => new Response('', { status: 429 })
  });
  assert.equal(state.message, 'unavailable');
  assert.equal(state.cacheTTL, 3600);
});
test('Docker Hub requests use DOCKER_TOKEN when configured', async () => {
  let headers;
  const state = await fetchStatus({
    type: 'docker-pulls', image: 'library/alpine', env: { DOCKER_TOKEN: 'dckr_pat_test' },
    fetchImpl: async (_url, init) => { headers = init.headers; return Response.json({ pull_count: 42 }); }
  });
  assert.equal(state.message, '42');
  assert.equal(headers.Authorization, 'Bearer dckr_pat_test');
});

test('Docker Hub still works anonymously without a token', async () => {
  let headers;
  await fetchStatus({
    type: 'docker-pulls', image: 'library/alpine',
    fetchImpl: async (_url, init) => { headers = init.headers; return Response.json({ pull_count: 7 }); }
  });
  assert.equal(headers.Authorization, undefined);
});