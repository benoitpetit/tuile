import test from 'node:test';
import assert from 'node:assert/strict';
import { STYLE_IDS, renderTile } from '../assets/js/tile-engine.js';
import { PRESETS, STYLE_LABELS } from '../assets/js/presets.js';
import { BADGES } from '../assets/js/badges.js';

test('the status style is registered and labelled', () => {
  assert.ok(STYLE_IDS.includes('status'));
  assert.ok(typeof STYLE_LABELS.status === 'string' && STYLE_LABELS.status.length > 0);
});

test('status tile renders the state, progress and animation', () => {
  const svg = renderTile({
    style: 'status', title: 'Build', subtitle: 'CI pipeline',
    chips: ['building'], progress: 72, animation: 'pulse'
  });
  assert.match(svg, /BUILD \/ STATUS/);
  assert.match(svg, />BUILDING</);
  assert.match(svg, /72%/);
  assert.match(svg, /-pulse/);
});

test('status tile falls back to a default state', () => {
  const svg = renderTile({ style: 'status', title: 'Build', subtitle: '', chips: [] });
  assert.match(svg, />PENDING</);
});

test('status presets and badges exist in the catalog', () => {
  const tiles = PRESETS.filter((p) => p.category === 'Status' && p.config.style === 'status');
  assert.ok(tiles.length >= 6);
  for (const name of ['Build pending', 'Building', 'Deploying', 'Shipped']) {
    assert.ok(tiles.some((p) => p.name === name), `missing tile ${name}`);
  }
  const badges = BADGES.filter((b) => b.category === 'Status');
  for (const label of ['Build pending', 'Building', 'Queued', 'Deploying', 'Blocked', 'Operational']) {
    assert.ok(badges.some((b) => b.label === label), `missing badge ${label}`);
  }
});
