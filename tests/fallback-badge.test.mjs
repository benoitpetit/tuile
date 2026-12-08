import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { renderBadge } from '../assets/js/tile-engine.js';

const config = {
  label: '?local=1',
  message: 'DYNAMIC DATA NEEDS WORKER',
  icon: 'warning',
  style: 'flat',
  accent: '#b45309',
  animation: 'none'
};

test('committed fallback badge is the generated static warning badge', async () => {
  const svg = await readFile(new URL('../assets/fallback/local-mode-fallback.svg', import.meta.url), 'utf8');
  assert.equal(svg, renderBadge(config));
  assert.match(svg, /<title[^>]*>\?local=1: DYNAMIC DATA NEEDS WORKER<\/title>/);
  assert.match(svg, /M12 3 21 20H3L12 3Z/);
  assert.doesNotMatch(svg, /@keyframes/);
});