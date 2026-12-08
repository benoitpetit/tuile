import test from 'node:test';
import assert from 'node:assert/strict';
import {
  configToHash, badgeConfigToHash, BADGE_DEFAULTS
} from '../assets/js/tile-engine.js';
import { renderFromSearchParams } from '../worker/src/handler.js';
import worker from '../worker/src/index.js';

test('stats badge merges open issue counts from the search API', async () => {
  const previousCaches = globalThis.caches;
  const previousFetch = globalThis.fetch;
  globalThis.caches = { default: { async match() { return null; }, async put() {} } };
  globalThis.fetch = async (input) => {
    const url = new URL(input);
    if (url.hostname !== 'api.github.com') throw new Error(`Unexpected request: ${url}`);
    if (url.pathname === '/users/u') return Response.json({ login: 'u', followers: 1 });
    if (url.pathname === '/users/u/repos') return Response.json([]);
    if (url.pathname === '/search/issues') {
      const isIssue = url.searchParams.get('q').includes('is:issue');
      return Response.json({ total_count: isIssue ? 7 : 3 });
    }
    throw new Error(`Unexpected request: ${url}`);
  };
  try {
    const response = await worker.fetch(
      new Request('https://worker.test/stats?user=u&view=badge&metric=issues'), {}
    );
    const svg = await response.text();
    assert.match(svg, /open issues/);
    assert.match(svg, />7</);
  } finally {
    if (previousCaches === undefined) delete globalThis.caches;
    else globalThis.caches = previousCaches;
    globalThis.fetch = previousFetch;
  }
});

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

test('the static /svg badge is immutable and one year at the edge', async () => {
  const previousCaches = globalThis.caches;
  globalThis.caches = { default: { async match() { return null; }, async put() {} } };
  try {
    const hash = badgeConfigToHash({
      ...BADGE_DEFAULTS, label: 'DEVBYBEN.FR', icon: 'globe', accent: '#3178c6'
    });
    const response = await worker.fetch(
      new Request(`https://worker.test/svg?c=${hash}&theme=dark`), {}
    );
    assert.equal(response.status, 200);
    const cache = response.headers.get('cache-control');
    assert.match(cache, /max-age=31536000/);
    assert.match(cache, /s-maxage=31536000/);
    assert.match(cache, /stale-while-revalidate=86400/);
    assert.match(cache, /immutable/);
  } finally {
    if (previousCaches === undefined) delete globalThis.caches;
    else globalThis.caches = previousCaches;
  }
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
