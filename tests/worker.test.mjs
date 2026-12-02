import test from 'node:test';
import assert from 'node:assert/strict';
import {
  configToHash, badgeConfigToHash, BADGE_DEFAULTS
} from '../assets/js/tile-engine.js';
import { renderFromSearchParams } from '../worker/src/handler.js';

test('a shared badge config renders as a valid SVG', () => {
  const hash = badgeConfigToHash({
    ...BADGE_DEFAULTS, label: 'DEVBYBEN.FR', icon: 'globe', accent: '#3178c6'
  });
  const rendered = renderFromSearchParams(new URLSearchParams({ c: hash, theme: 'dark' }));
  assert.ok(rendered, 'config is accepted');
  assert.equal(rendered.isBadge, true);
  assert.match(rendered.svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.match(rendered.svg, /<title[^>]*>DEVBYBEN\.FR<\/title>/);
});

test('theme param overrides the stored theme for both types', () => {
  const tileHash = configToHash({ title: 'Mon projet', theme: 'dark' });
  const dark = renderFromSearchParams(new URLSearchParams({ c: tileHash, theme: 'dark' }));
  const light = renderFromSearchParams(new URLSearchParams({ c: tileHash, theme: 'light' }));
  assert.equal(dark.isBadge, false);
  assert.notEqual(dark.svg, light.svg);
  assert.match(dark.svg, /stroke="#32322f"/);
  assert.match(light.svg, /stroke="#d4d4ce"/);
});

test('a custom agent config renders through the public endpoint', () => {
  const hash = configToHash({
    title: 'AI Agent', style: 'agent', chips: ['tools', 'memory', 'api'], animation: 'trace'
  });
  const rendered = renderFromSearchParams(new URLSearchParams({ c: hash, theme: 'light' }));
  assert.ok(rendered);
  assert.match(rendered.svg, /AGENT \/ TOOLS/);
  assert.match(rendered.svg, /stroke="#d4d4ce"/);
});

test('bad configs are rejected', () => {
  assert.equal(renderFromSearchParams(new URLSearchParams()), null);
  assert.equal(renderFromSearchParams(new URLSearchParams({ c: 'not-base64!!!' })), null);
  assert.equal(renderFromSearchParams(new URLSearchParams({ c: 'x'.repeat(9000) })), null);
});
