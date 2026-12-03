import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/src/index.js';

function installMocks(fetchImpl) {
  const entries = new Map();
  const keyOf = (key) => key instanceof Request ? key.url : new URL(key).href;
  globalThis.caches = {
    default: {
      async match(key) { return entries.get(keyOf(key))?.clone() || null; },
      async put(key, response) { entries.set(keyOf(key), response.clone()); }
    }
  };
  globalThis.fetch = fetchImpl;
}

function rateKV() {
  const values = new Map();
  const puts = [];
  return {
    values,
    puts,
    async get(key) { return values.get(key) ?? null; },
    async put(key, value, options) {
      values.set(key, value);
      puts.push({ key, value, options });
    }
  };
}

const request = (path, ip = '203.0.113.7') => new Request(`https://worker.test${path}`, {
  headers: { 'CF-Connecting-IP': ip }
});

const profileMock = async (input) => {
  const url = new URL(input);
  if (url.pathname === '/users/u') return Response.json({ login: 'u', followers: 1 });
  if (url.pathname === '/users/u/repos') return Response.json([]);
  if (url.pathname === '/repos/u/r/languages') return Response.json({ TypeScript: 100 });
  throw new Error(`Unexpected provider request: ${url}`);
};

test('a limited endpoint stores a hashed per-client counter with an expiry', async () => {
  installMocks(profileMock);
  const kv = rateKV();
  const response = await worker.fetch(request('/stats?user=u'), { TUILE_RATE_LIMIT: kv });
  assert.equal(response.status, 200);
  assert.equal(kv.puts.length, 1);
  assert.match(kv.puts[0].key, /^rl:stats:\d+:[0-9a-f]{16}$/);
  assert.doesNotMatch(kv.puts[0].key, /203\.0\.113\.7/);
  assert.equal(kv.puts[0].value, '1');
  assert.ok(kv.puts[0].options.expirationTtl > 60);
});

test('a client over its limit gets a readable SVG with Retry-After', async () => {
  installMocks(profileMock);
  const kv = rateKV();
  const path = '/stats?user=u';
  for (let i = 0; i < 30; i++) {
    assert.equal((await worker.fetch(request(path), { TUILE_RATE_LIMIT: kv })).status, 200);
  }
  const putsBefore = kv.puts.length;
  const response = await worker.fetch(request(path), { TUILE_RATE_LIMIT: kv });
  assert.equal(response.status, 429);
  assert.match(await response.text(), /<svg[\s\S]*rate limited/);
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
  assert.equal(response.headers.get('cache-control'), 'no-store');
  const retryAfter = Number(response.headers.get('retry-after'));
  assert.ok(retryAfter >= 1 && retryAfter <= 60);
  assert.equal(kv.puts.length, putsBefore);
});

test('endpoint families and clients use separate buckets', async () => {
  installMocks(profileMock);
  const kv = rateKV();
  for (const [path, ip] of [
    ['/stats?user=u', '203.0.113.7'],
    ['/chart?type=languages&user=u&repo=r', '203.0.113.7'],
    ['/stats?user=u', '203.0.113.8']
  ]) {
    assert.equal((await worker.fetch(request(path, ip), { TUILE_RATE_LIMIT: kv })).status, 200);
  }
  assert.equal(kv.puts.length, 3);
  assert.equal(new Set(kv.puts.map(({ key }) => key)).size, 3);
  assert.ok(kv.puts.some(({ key }) => key.startsWith('rl:stats:')));
  assert.ok(kv.puts.some(({ key }) => key.startsWith('rl:chart:')));
});

test('a KV outage fails open instead of breaking badges', async () => {
  installMocks(profileMock);
  const broken = {
    async get() { throw new Error('KV unavailable'); },
    async put() { throw new Error('KV unavailable'); }
  };
  const response = await worker.fetch(request('/stats?user=u'), { TUILE_RATE_LIMIT: broken });
  assert.equal(response.status, 200);
  assert.match(await response.text(), /<svg/);
});

test('static badge endpoints never consume quota', async () => {
  installMocks(async () => { throw new Error('No provider call expected'); });
  const kv = rateKV();
  const response = await worker.fetch(request('/badge/build-passing-green'), { TUILE_RATE_LIMIT: kv });
  assert.equal(response.status, 200);
  assert.deepEqual(kv.puts, []);
});
