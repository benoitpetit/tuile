import test from 'node:test';
import assert from 'node:assert/strict';
import { parseBadgePath, renderDynamicBadge } from '../worker/src/live-badge.js';

test('shields-style paths are parsed without injecting attributes', () => {
  assert.deepEqual(parseBadgePath('/badge/build-passing-green'), {
    label: 'build', message: 'passing', color: 'green'
  });
  assert.deepEqual(parseBadgePath('/badge/code_style-prettier-%2322c55e'), {
    label: 'code style', message: 'prettier', color: '#22c55e'
  });
  assert.equal(parseBadgePath('/badge/only'), null);
});

test('dynamic badges render label and message with a named color', () => {
  const svg = renderDynamicBadge(new URLSearchParams(
    'label=build&message=passing&color=green&logo=check&style=chip&animation=pulse'
  ), 'dark');
  assert.match(svg, /<title[^>]*>build: passing<\/title>/);
  assert.match(svg, />passing<\/text>/);
  assert.match(svg, /#22c55e/);
  assert.match(svg, /-pulse/);
});

test('a colorless badge falls back to the theme accent', () => {
  const svg = renderDynamicBadge(new URLSearchParams('label=hello&message=world'), 'light');
  assert.match(svg, />world<\/text>/);
  assert.match(svg, /stroke="#d4d4ce"/);
});
