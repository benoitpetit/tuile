import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/src/index.js';
import {
  resolveDynamic, renderDynamicSvg, isPublicUrl, clampCacheSeconds, DYNAMIC_KINDS
} from '../worker/src/dynamic.js';
import { RATE_LIMITS } from '../worker/src/rate-limit.js';
import { renderDynamicBadge } from '../worker/src/live-badge.js';

const paramsOf = (query = '') => new URLSearchParams(`url=https%3A%2F%2Fexample.com%2Fdata&${query}`);

const mockFetch = (body, contentType = 'application/json') => async () => new Response(body, {
  status: 200,
  headers: { 'Content-Type': contentType }
});

test('JSON, XML, YAML and TOML paths resolve to a readable value', async () => {
  assert.equal(
    (await resolveDynamic(paramsOf('query=%24.version'), 'json', mockFetch('{"version":"1.2.3"}'))).message,
    '1.2.3'
  );
  assert.equal(
    (await resolveDynamic(paramsOf('query=%24.items%5B0%5D.name'), 'json', mockFetch('{"items":[{"name":"alpha"}]}'))).message,
    'alpha'
  );
  assert.equal(
    (await resolveDynamic(paramsOf('query=%2F%2Fproject%2Fversion'), 'xml', mockFetch('<project><version>4.5</version></project>', 'application/xml'))).message,
    '4.5'
  );
  assert.equal(
    (await resolveDynamic(paramsOf('query=a.b'), 'yaml', mockFetch('a:\n  b: yes\n', 'text/yaml'))).message,
    'yes'
  );
  assert.equal(
    (await resolveDynamic(paramsOf('query=package.version'), 'toml', mockFetch('[package]\nversion = "7.8"\n', 'text/toml'))).message,
    '7.8'
  );
});

test('XML paths descend into nested elements and ignore namespaces', async () => {
  const xml = '<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    + '<url><loc>https://example.com/</loc></url></urlset>';
  assert.equal(
    (await resolveDynamic(paramsOf('query=loc'), 'xml', mockFetch(xml, 'application/xml'))).message,
    'https://example.com/'
  );
  const namespaced = '<r><x:version>3.1</x:version></r>';
  assert.equal(
    (await resolveDynamic(paramsOf('query=%2F%2F*%5Blocal-name()%3D%27version%27%5D'), 'xml', mockFetch(namespaced, 'application/xml'))).message,
    '3.1'
  );
});

test('regex source uses search, flags and $1 replacement', async () => {
  const query = 'search=version%3D(%5B0-9.%5D%2B)&flags=m&replace=%241';
  assert.equal((await resolveDynamic(paramsOf(query), 'regex', mockFetch('app version=2.4.1\n'))).message, '2.4.1');
});

test('prefix and suffix wrap the extracted value', async () => {
  const meta = await resolveDynamic(
    paramsOf('query=%24.version&prefix=v&suffix=%2B'), 'json', mockFetch('{"version":"9"}')
  );
  assert.equal(meta.message, 'v9+');
});

test('endpoint badges validate schemaVersion and honour isError', async () => {
  const ok = await resolveDynamic(
    paramsOf(), 'endpoint', mockFetch('{"schemaVersion":1,"label":"health","message":"ok","color":"green"}')
  );
  assert.deepEqual(ok, { label: 'health', message: 'ok', color: 'green', isError: false });

  const override = new URLSearchParams(paramsOf());
  override.set('message', 'ignored');
  const failed = await resolveDynamic(
    override, 'endpoint', mockFetch('{"schemaVersion":1,"label":"health","message":"down","color":"green","isError":true}')
  );
  assert.equal(failed.message, 'down');
  assert.match(failed.color, /^#[0-9a-f]{6}$/);
  assert.equal(failed.isError, true);

  await assert.rejects(
    () => resolveDynamic(paramsOf(), 'endpoint', mockFetch('{"schemaVersion":2,"message":"ok"}')),
    /schemaVersion/
  );
});

test('remote URLs are restricted to public HTTPS hosts', () => {
  assert.equal(isPublicUrl('https://example.com/data.json'), true);
  assert.equal(isPublicUrl('https://example.com:8443/data.json'), false);
  assert.equal(isPublicUrl('https://user:pass@example.com/'), false);
  assert.equal(isPublicUrl('https://trusted.com@metadata.google.internal/'), false);
  assert.equal(isPublicUrl('http://example.com/'), false);
  assert.equal(isPublicUrl('https://127.0.0.1/'), false);
  assert.equal(isPublicUrl('https://api.internal/'), false);
});

test('an oversized or redirected source produces an invalid badge', async () => {
  const huge = async () => new Response('x'.repeat(1_100_000), { status: 200 });
  await assert.rejects(() => resolveDynamic(paramsOf('query=%24.a'), 'json', huge), /too large/i);
  const redirect = async () => new Response(null, { status: 302, headers: { Location: 'https://example.com' } });
  await assert.rejects(() => resolveDynamic(paramsOf(), 'json', redirect), /redirect/i);
});

test('cacheSeconds is bounded and exposed as Cache-Control', () => {
  assert.equal(clampCacheSeconds(''), 300);
  assert.equal(clampCacheSeconds('1'), 60);
  assert.equal(clampCacheSeconds('99999'), 3600);
  assert.equal(clampCacheSeconds('abc'), 300);
});

test('dynamic and endpoint routes render SVGs and JSON metadata', async () => {
  const previousCaches = globalThis.caches;
  const previousFetch = globalThis.fetch;
  const entries = new Map();
  const keyOf = (key) => key instanceof Request ? key.url : key.href;
  globalThis.caches = { default: {
    async match(key) { return entries.get(keyOf(key))?.clone() || null; },
    async put(key, response) { entries.set(keyOf(key), response.clone()); }
  } };
  globalThis.fetch = mockFetch('{"version":"1.2.3"}');
  try {
    const base = 'https://worker.test/badge/dynamic/json?url=https%3A%2F%2Fexample.com%2Fdata&query=%24.version';
    const svg = await worker.fetch(new Request(base), {});
    assert.equal(svg.status, 200);
    assert.match(await svg.text(), /<title[^>]*>badge: 1\.2\.3<\/title>/);
    assert.match(svg.headers.get('cache-control'), /max-age=300/);

    const json = await worker.fetch(new Request(`${base}&format=json`), {});
    assert.equal(json.headers.get('content-type'), 'application/json; charset=utf-8');
    assert.deepEqual(await json.json(), {
      label: 'badge', message: '1.2.3', color: 'blue', isError: false
    });

    const endpoint = await worker.fetch(new Request(
      'https://worker.test/endpoint?url=https%3A%2F%2Fexample.com%2Fdata'
    ), {});
    assert.equal(endpoint.status, 200);
  } finally {
    if (previousCaches === undefined) delete globalThis.caches;
    else globalThis.caches = previousCaches;
    globalThis.fetch = previousFetch;
  }
});

test('dynamic sources share the per-client quota', () => {
  assert.equal(RATE_LIMITS.dynamic, 30);
  assert.deepEqual(DYNAMIC_KINDS, ['json', 'xml', 'yaml', 'toml', 'regex']);
});

function installWorkerMocks(fetchImpl) {
  const previousCaches = globalThis.caches;
  const previousFetch = globalThis.fetch;
  const entries = new Map();
  const keyOf = (key) => key instanceof Request ? key.url : key.href;
  globalThis.caches = { default: {
    async match(key) { return entries.get(keyOf(key))?.clone() || null; },
    async put(key, response) { entries.set(keyOf(key), response.clone()); }
  } };
  globalThis.fetch = fetchImpl;
  return () => {
    if (previousCaches === undefined) delete globalThis.caches;
    else globalThis.caches = previousCaches;
    globalThis.fetch = previousFetch;
  };
}

function memoryKV() {
  const values = new Map();
  return {
    async get(key) { return values.get(key) ?? null; },
    async put(key, value) { values.set(key, value); }
  };
}

test('an excess of dynamic requests is throttled with a readable 429', async () => {
  const restore = installWorkerMocks(mockFetch('{"version":"1"}'));
  const realNow = Date.now;
  Date.now = () => Date.parse('2026-12-04T12:00:10Z');
  try {
    const kv = memoryKV();
    const path = 'https://worker.test/badge/dynamic/json?url=https%3A%2F%2Fexample.com%2Fdata&query=%24.version';
    for (let i = 0; i < 30; i++) {
      assert.equal((await worker.fetch(new Request(path), { TUILE_RATE_LIMIT: kv })).status, 200);
    }
    const limited = await worker.fetch(new Request(path), { TUILE_RATE_LIMIT: kv });
    assert.equal(limited.status, 429);
    assert.match(await limited.text(), /rate limited/);
  } finally {
    Date.now = realNow;
    restore();
  }
});

test('a private source URL yields a readable invalid badge', async () => {
  const restore = installWorkerMocks(async () => { throw new Error('No request expected'); });
  try {
    const response = await worker.fetch(new Request(
      'https://worker.test/badge/dynamic/json?url=http%3A%2F%2F127.0.0.1%2F&query=%24.version'
    ), {});
    assert.equal(response.status, 200);
    assert.match(await response.text(), /invalid/);
    assert.match(response.headers.get('cache-control'), /max-age=60/);
  } finally {
    restore();
  }
});

test('cacheSeconds customises the response cache duration', async () => {
  const restore = installWorkerMocks(mockFetch('{"version":"1"}'));
  try {
    const response = await worker.fetch(new Request(
      'https://worker.test/badge/dynamic/json?url=https%3A%2F%2Fexample.com%2Fdata&query=%24.version&cacheSeconds=120'
    ), {});
    assert.match(response.headers.get('cache-control'), /max-age=120/);
  } finally {
    restore();
  }
});

test('the static /badge endpoint also accepts shields presentation options', () => {
  const styled = renderDynamicBadge(new URLSearchParams(
    'label=build&message=passing&color=green&style=flat-square'
    + '&labelColor=%23111213&logoColor=%23ffffff&logo=check'
  ), 'dark');
  assert.match(styled, /#111213/);
  assert.match(styled, /#ffffff/);
  const caps = renderDynamicBadge(new URLSearchParams(
    'label=build&message=passing&color=green&style=for-the-badge'
  ), 'dark');
  assert.match(caps, />BUILD<\/text>/);
});

test('shields style aliases and label/logo colours reach the SVG', () => {
  const svg = renderDynamicSvg(
    { label: 'build', message: 'passing', color: 'green', isError: false },
    new URLSearchParams('style=flat-square&labelColor=%23111213&logoColor=%23ffffff&logo=check'),
    'dark'
  );
  assert.match(svg, /#111213/);
  assert.match(svg, /#ffffff/);
});
