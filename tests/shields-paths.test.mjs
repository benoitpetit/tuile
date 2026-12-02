import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { shieldsStatusPath } from '../worker/src/index.js';
import { createHmac } from 'node:crypto';
import { secretKey, writeSecret, readSecret } from '../worker/src/webhook.js';

test('shields-style GitHub paths map to the four status genres', () => {
  assert.deepEqual(shieldsStatusPath('/github/actions/workflow/status/benoitpetit/tuile'), {
    type: 'build', user: 'benoitpetit', repo: 'tuile'
  });
  assert.deepEqual(shieldsStatusPath('/github/v/release/benoitpetit/tuile'), {
    type: 'release', user: 'benoitpetit', repo: 'tuile'
  });
  assert.deepEqual(shieldsStatusPath('/github/issues/benoitpetit/tuile'), {
    type: 'issues', user: 'benoitpetit', repo: 'tuile'
  });
  assert.deepEqual(shieldsStatusPath('/github/checks/benoitpetit/tuile'), {
    type: 'checks', user: 'benoitpetit', repo: 'tuile'
  });
  assert.equal(shieldsStatusPath('/github/unknown/u/r'), null);
  assert.deepEqual(shieldsStatusPath('/github/actions/workflow/status/u/r/ci.yml'), {
    type: 'build', user: 'u', repo: 'r', workflow: 'ci.yml'
  });
});

test('a provisioning token is never accepted as a webhook signing secret', async () => {
  const values = new Map();
  const kv = {
    async put(key, value) { values.set(key, value); },
    async get(key) { return values.get(key) || null; }
  };
  assert.equal(secretKey('BenoitPetit', 'Tuile'), 'secret:benoitpetit/tuile');
  await writeSecret(kv, 'benoitpetit', 'tuile', 'per-repo-secret');
  assert.equal(await readSecret(kv, 'benoitpetit', 'tuile'), 'per-repo-secret');
  const body = JSON.stringify({ repository: { owner: { login: 'other' }, name: 'repo' } });
  const response = await worker.fetch(new Request('https://worker.test/webhook/github', {
    method: 'POST', body,
    headers: { 'X-Hub-Signature-256': `sha256=${createHmac('sha256', 'global').update(body).digest('hex')}` }
  }), { BUILD_STATE: kv, BUILD_TOKEN: 'global' });
  assert.equal(response.status, 401);
});
