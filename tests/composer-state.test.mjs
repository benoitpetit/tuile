import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeBadge } from '../assets/js/tile-engine.js';

let state;
try {
  state = await import('../assets/js/composer-state.js');
} catch (error) {
  if (error.code !== 'ERR_MODULE_NOT_FOUND'
    || !error.url?.endsWith('/assets/js/composer-state.js')) throw error;
}

function implementation() {
  assert.ok(state, 'assets/js/composer-state.js must exist and export its public API');
  return state;
}

test('editing a catalog badge changes only that item and preserves its key, link and position', () => {
  const { updateComposerBadge } = implementation();
  const first = {
    key: 'catalog:typescript',
    kind: 'catalog',
    name: 'TypeScript',
    href: 'https://github.com/acme/widget',
    config: { label: 'TypeScript' }
  };
  const second = { key: 'status:stars', kind: 'live-status', href: '', statusParams: { type: 'stars' } };
  const items = [first, second];
  const config = { label: 'Release', icon: 'tag', style: 'flat' };
  const updated = updateComposerBadge(items, first.key, { kind: 'configured-badge', value: config });

  assert.notEqual(updated, items);
  assert.deepEqual(updated, [
    {
      ...first,
      kind: 'configured-badge',
      name: 'Release',
      config: normalizeBadge(config)
    },
    second
  ]);
  assert.equal(updated[1], second);
  assert.equal(updated[0].href, first.href);
  assert.equal(updated[0].key, first.key);
});

test('editing a live badge preserves its key, destination and neighboring items', () => {
  const { updateComposerBadge } = implementation();
  const first = { key: 'status:stars', kind: 'live-status', href: 'https://github.com/acme/widget',
    statusParams: { type: 'stars', user: 'acme', repo: 'widget' } };
  const second = { key: 'catalog:typescript', kind: 'catalog', href: '', name: 'TypeScript' };
  const items = [first, second];
  const value = { type: 'build', user: 'acme', repo: 'widget', workflow: 'ci.yml' };
  const updated = updateComposerBadge(items, first.key, { kind: 'live-status', value });

  assert.equal(updated[0].key, first.key);
  assert.equal(updated[0].href, first.href);
  assert.equal(updated[0].kind, 'live-status');
  assert.deepEqual(updated[0].statusParams, value);
  assert.equal(updated[0].name, 'Build');
  assert.equal(updated[1], second);
});

test('cancelling without an update or targeting a missing item leaves state unchanged', () => {
  const { updateComposerBadge } = implementation();
  const items = [{ key: 'catalog:typescript', kind: 'catalog' }];

  assert.equal(updateComposerBadge(items, items[0].key, null), items);
  assert.equal(updateComposerBadge(items, 'missing', { kind: 'configured-badge', value: { label: 'X' } }), items);
});

test('removing a selected badge returns a neighboring key to restore focus', () => {
  const { removeComposerBadge } = implementation();
  assert.equal(typeof removeComposerBadge, 'function');
  if (typeof removeComposerBadge !== 'function') return;

  const first = { key: 'catalog:first', kind: 'catalog' };
  const second = { key: 'catalog:second', kind: 'catalog' };
  const items = [first, second];

  assert.deepEqual(removeComposerBadge(items, first.key), {
    items: [second],
    focusKey: second.key
  });
  assert.deepEqual(removeComposerBadge(items, second.key), {
    items: [first],
    focusKey: first.key
  });
  assert.deepEqual(removeComposerBadge([first], first.key), {
    items: [],
    focusKey: null
  });
});
