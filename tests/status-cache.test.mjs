import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import worker from '../worker/src/index.js';
import { writeSecret } from '../worker/src/webhook.js';

function installWorkerMocks(fetchImpl) {
  const entries = new Map();
  const cacheKey = (key) => key instanceof Request ? key.url : new URL(key).href;
  const cache = {
    async match(key) {
      return entries.get(cacheKey(key))?.clone() || null;
    },
    async put(key, response) {
      entries.set(cacheKey(key), response.clone());
    }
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

function memoryKV() {
  const values = new Map();
  return {
    async get(key) { return values.get(key) ?? null; },
    async put(key, value) { values.set(key, value); }
  };
}

test('a newly delivered workflow status bypasses a cached build badge', async () => {
  const mocks = installWorkerMocks(async (input) => {
    const url = new URL(input);
    if (url.pathname === '/repos/u/r') return Response.json({ private: false });
    if (url.pathname === '/repos/u/r/actions/runs') {
      return Response.json({
        workflow_runs: [{ status: 'completed', conclusion: 'success' }]
      });
    }
    throw new Error(`Unexpected provider request: ${url}`);
  });
  const kv = memoryKV();
  const env = { BUILD_STATE: kv };
  const secret = 'repository-webhook-secret';

  try {
    await writeSecret(kv, 'u', 'r', secret);
    const statusUrl = 'https://worker.test/status?type=build&user=u&repo=r';
    const before = await worker.fetch(new Request(statusUrl), env);
    const previousSvg = await before.text();
    assert.match(previousSvg, /passing/);

    const body = JSON.stringify({
      repository: { name: 'r', owner: { login: 'u' } },
      workflow_run: { status: 'completed', conclusion: 'failure', head_sha: 'abc' }
    });
    const signature = `sha256=${createHmac('sha256', secret).update(body).digest('hex')}`;
    const delivery = await worker.fetch(new Request('https://worker.test/webhook/github', {
      method: 'POST',
      headers: {
        'X-GitHub-Event': 'workflow_run',
        'X-Hub-Signature-256': signature
      },
      body
    }), env);
    assert.equal(delivery.status, 200);

    const after = await worker.fetch(new Request(statusUrl), env);
    const currentSvg = await after.text();
    assert.match(currentSvg, /failing/);
    assert.notEqual(currentSvg, previousSvg);
  } finally {
    mocks.restore();
  }
});

test('unknown query parameters do not create extra status cache entries', async () => {
  let providerCalls = 0;
  const mocks = installWorkerMocks(async () => {
    providerCalls++;
    return Response.json({ private: false, archived: false });
  });

  try {
    const first = await worker.fetch(new Request(
      'https://worker.test/status?type=repository&user=u&repo=r&noise=one'
    ), {});
    const firstSvg = await first.text();
    const entriesAfterFirst = mocks.entries.size;

    const second = await worker.fetch(new Request(
      'https://worker.test/status?type=repository&user=u&repo=r&noise=two'
    ), {});

    assert.equal(await second.text(), firstSvg);
    assert.equal(mocks.entries.size, entriesAfterFirst);
    assert.equal(providerCalls, 1);
  } finally {
    mocks.restore();
  }
});

test('presentation variants reuse cached upstream status data', async () => {
  let providerCalls = 0;
  const mocks = installWorkerMocks(async () => {
    providerCalls++;
    return Response.json({ private: false, archived: false });
  });

  try {
    const dark = await worker.fetch(new Request(
      'https://worker.test/status?type=repository&user=u&repo=r&theme=dark'
    ), {});
    const darkSvg = await dark.text();
    const light = await worker.fetch(new Request(
      'https://worker.test/status?type=repository&user=u&repo=r&theme=light'
    ), {});

    assert.notEqual(await light.text(), darkSvg);
    assert.equal(providerCalls, 1);
  } finally {
    mocks.restore();
  }
});

test('provider failures keep the fallback badge and log only safe diagnostics', async () => {
  const mocks = installWorkerMocks(async () => {
    const error = new Error('sensitive provider response must not be logged');
    error.status = 503;
    throw error;
  });
  const previousError = console.error;
  const messages = [];
  console.error = (message) => messages.push(String(message));

  try {
    const response = await worker.fetch(new Request(
      'https://worker.test/status?type=repository&user=u&repo=r'
    ), {});
    assert.match(await response.text(), /unavailable/);
    assert.equal(messages.length, 1);
    assert.deepEqual(JSON.parse(messages[0]), {
      event: 'status_provider_failed',
      type: 'repository',
      errorName: 'Error',
      status: 503
    });
    assert.doesNotMatch(messages.join('\n'), /sensitive provider response/);
  } finally {
    console.error = previousError;
    mocks.restore();
  }
});
