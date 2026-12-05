import test from 'node:test';
import assert from 'node:assert/strict';
import { badgeConfigToHash, normalizeBadge } from '../assets/js/tile-engine.js';

let bridge;
try {
  bridge = await import('../assets/js/composer-bridge.js');
} catch (error) {
  if (error.code !== 'ERR_MODULE_NOT_FOUND'
    || !error.url?.endsWith('/assets/js/composer-bridge.js')) throw error;
}

function implementation() {
  assert.ok(bridge, 'assets/js/composer-bridge.js must exist and export its public API');
  return bridge;
}

test('catalog and configured badges open the catalog configurator with their current config', () => {
  const { createComposerEditorUrl } = implementation();
  const config = { label: 'TypeScript', icon: 'typescript', accent: '#3178c6' };
  const url = new URL(createComposerEditorUrl({
    key: 'catalog:typescript',
    kind: 'catalog',
    config
  }, 'edit-1'), 'https://tuile.example/');

  assert.equal(url.pathname, '/configurator.html');
  assert.equal(url.searchParams.get('mode'), 'badge');
  assert.equal(url.searchParams.get('composer'), '1');
  assert.equal(url.searchParams.get('requestId'), 'edit-1');
  assert.equal(url.hash, `#c=${badgeConfigToHash(config)}`);

  const configured = new URL(createComposerEditorUrl({
    kind: 'configured-badge',
    config: { ...config, label: 'TypeScript Plus' }
  }, 'edit-2'), 'https://tuile.example/');
  assert.equal(configured.hash, `#c=${badgeConfigToHash({ ...config, label: 'TypeScript Plus' })}`);
});

test('live status badges open the existing status editor with their current parameters', () => {
  const { createComposerEditorUrl } = implementation();
  const url = new URL(createComposerEditorUrl({
    kind: 'live-status',
    statusParams: { type: 'stars', user: 'acme', repo: 'widget', theme: 'light' }
  }, 'status edit'), 'https://tuile.example/');

  assert.equal(url.pathname, '/status.html');
  assert.equal(url.searchParams.get('composer'), '1');
  assert.equal(url.searchParams.get('requestId'), 'status edit');
  assert.equal(url.searchParams.get('type'), 'stars');
  assert.equal(url.searchParams.get('user'), 'acme');
  assert.equal(url.searchParams.get('repo'), 'widget');
  assert.equal(url.searchParams.get('theme'), 'light');
});

test('same-origin message validation normalizes configured badge payloads', () => {
  const { readComposerMessage } = implementation();
  const source = {};
  const config = { label: 'Release', icon: 'tag', style: 'flat', accent: '#eab308' };

  assert.deepEqual(readComposerMessage({
    origin: 'https://tuile.example',
    source,
    data: {
      type: 'tuile:composer:apply',
      requestId: 'edit-1',
      kind: 'configured-badge',
      value: config
    }
  }, { origin: 'https://tuile.example', source, requestId: 'edit-1' }), {
    kind: 'configured-badge',
    value: normalizeBadge(config)
  });
});

test('same-origin message validation accepts only supported live status parameters', () => {
  const { readComposerMessage } = implementation();
  const source = {};
  const value = { type: 'stars', user: 'acme', repo: 'widget', theme: 'dark' };

  assert.deepEqual(readComposerMessage({
    origin: 'https://tuile.example',
    source,
    data: { type: 'tuile:composer:apply', requestId: 'edit-2', kind: 'live-status', value }
  }, { origin: 'https://tuile.example', source, requestId: 'edit-2' }), {
    kind: 'live-status',
    value
  });
});

test('wrong origin, iframe, request ID, type, kind and malformed values are ignored', () => {
  const { readComposerMessage } = implementation();
  const source = {};
  const data = {
    type: 'tuile:composer:apply',
    requestId: 'expected',
    kind: 'configured-badge',
    value: { label: 'Release' }
  };
  const event = { origin: 'https://tuile.example', source, data };
  const options = { origin: 'https://tuile.example', source, requestId: 'expected' };

  for (const [candidateEvent, candidateOptions] of [
    [{ ...event, origin: 'https://evil.example' }, options],
    [{ ...event, source: {} }, options],
    [event, { ...options, source: {} }],
    [{ ...event, data: { ...data, requestId: 'other' } }, options],
    [{ ...event, data: { ...data, type: 'unknown' } }, options],
    [{ ...event, data: { ...data, kind: 'tile' } }, options],
    [{ ...event, data: { ...data, value: [] } }, options],
    [{ ...event, data: { ...data, value: { message: 'missing label' } } }, options],
    [{ ...event, data: { ...data, value: { label: 'Release', unexpected: 'field' } } }, options],
    [{ ...event, data: { ...data, kind: 'live-status', value: { type: 'unsupported' } } }, options],
    [{ ...event, data: { ...data, kind: 'live-status', value: { type: 'stars', user: 'acme' } } }, options],
    [{ ...event, data: { ...data, kind: 'live-status', value: { type: 'stars', extra: 'unexpected' } } }, options]
  ]) {
    assert.equal(readComposerMessage(candidateEvent, candidateOptions), null);
  }
});
