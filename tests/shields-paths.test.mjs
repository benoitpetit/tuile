import test from 'node:test';
import assert from 'node:assert/strict';
import { shieldsStatusPath } from '../worker/src/index.js';
import { secretKey, writeSecret, readSecret, resolveSecret } from '../worker/src/webhook.js';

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
});

test('per-repo webhook secret is used before the global fallback', async () => {
  const values = new Map();
  const kv = {
    async put(key, value) { values.set(key, value); },
    async get(key) { return values.get(key) || null; }
  };
  assert.equal(secretKey('BenoitPetit', 'Tuile'), 'secret:benoitpetit/tuile');
  await writeSecret(kv, 'benoitpetit', 'tuile', 'per-repo-secret');
  assert.equal(await resolveSecret({ BUILD_STATE: kv, BUILD_TOKEN: 'global' }, 'benoitpetit', 'tuile'), 'per-repo-secret');
  assert.equal(await resolveSecret({ BUILD_STATE: kv, BUILD_TOKEN: 'global' }, 'other', 'repo'), 'global');
  assert.equal(await readSecret(kv, 'benoitpetit', 'tuile'), 'per-repo-secret');
});
