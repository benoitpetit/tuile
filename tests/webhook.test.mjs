import test from 'node:test';
import assert from 'node:assert/strict';
import {
  verifySignature, statusKey, storeStatus, readStatus, stateFromWebhook
} from '../worker/src/webhook.js';

const secret = 'top-secret';
const body = '{"workflow_run":{"status":"in_progress"}}';

async function signature(value, key = secret) {
  const cryptoKey = await crypto.subtle.importKey('raw', new TextEncoder().encode(key),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const bytes = await crypto.subtle.sign('HMAC', cryptoKey, new TextEncoder().encode(value));
  return 'sha256=' + [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

test('webhook signatures are verified and forged ones rejected', async () => {
  assert.equal(await verifySignature(body, await signature(body), secret), true);
  assert.equal(await verifySignature(body, await signature(body, 'wrong'), secret), false);
  assert.equal(await verifySignature(body, 'sha256=deadbeef', secret), false);
  assert.equal(await verifySignature(body, '', secret), false);
});

test('KV reads and writes are keyed by owner/repo', async () => {
  const stored = new Map();
  const kv = {
    async put(key, value) { stored.set(key, value); },
    async get(key) { return stored.get(key) || null; }
  };
  assert.equal(statusKey('BenoitPetit', 'Tuile'), 'status:benoitpetit/tuile');
  await storeStatus(kv, 'benoitpetit', 'tuile', { message: 'building' });
  assert.equal((await readStatus(kv, 'benoitpetit', 'tuile')).message, 'building');
  assert.equal(await readStatus(kv, 'benoitpetit', 'other'), null);
});

test('workflow_run payloads become a webhook-sourced state', () => {
  const state = stateFromWebhook({
    workflow_run: { status: 'in_progress', conclusion: null, head_sha: 'abc', head_branch: 'main', html_url: 'url' }
  });
  assert.equal(state.source, 'webhook');
  assert.equal(state.message, 'building');
  assert.equal(state.detail.sha, 'abc');
  assert.equal(stateFromWebhook({}), null);
});
