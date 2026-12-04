import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeGiteaHost, GITEA_HOST_PRESETS } from '../assets/js/gitea-host.js';

test('common Gitea and Forgejo instances are suggested', () => {
  assert.deepEqual(GITEA_HOST_PRESETS, ['gitea.com', 'codeberg.org']);
  for (const host of GITEA_HOST_PRESETS) assert.equal(normalizeGiteaHost(host), host);
});

test('a full https URL is normalized to its host', () => {
  assert.equal(normalizeGiteaHost('https://forgejo.example.org'), 'forgejo.example.org');
  assert.equal(normalizeGiteaHost('https://forgejo.example.org/'), 'forgejo.example.org');
  assert.equal(normalizeGiteaHost('gitea.example.org:8443'), 'gitea.example.org:8443');
  assert.equal(normalizeGiteaHost(' https://Codeberg.org '), 'codeberg.org');
});

test('private, credential and literal targets are rejected', () => {
  for (const value of [
    'http://forgejo.example.org', 'https://user:pass@forgejo.example.org', 'https://127.0.0.1',
    '127.0.0.1', 'localhost', 'git.local', 'api.internal', '[::1]',
    'https://169.254.169.254', 'forgejo.example.org/path', 'forgejo.example.org?x=1', '', '  '
  ]) {
    assert.equal(normalizeGiteaHost(value), '', `must reject ${value}`);
  }
});