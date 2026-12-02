import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { liveParams } from '../assets/js/live-options.js';
import { statusState } from '../assets/js/status-design.js';
import { renderBadge } from '../assets/js/tile-engine.js';
import { STATUS_BASE, STATUS_CATALOG, LIVE_STATUS_BY_LABEL } from '../assets/js/status-catalog.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

test('live links preserve theme and source-specific configuration', () => {
  const options = { theme: 'light', type: 'build', workflow: 'ci.yml', branch: 'main', layout: 'split' };
  assert.deepEqual(Object.fromEntries(liveParams((key) => options[key])), options);
});

test('split badges render a state segment with a readable message', () => {
  const svg = renderBadge({ label: 'build', message: 'queued', segmentColor: '#eab308', theme: 'light' });
  assert.match(svg, /<rect x="[^"]+" width="[^"]+" height="34" fill="#eab308"/);
  assert.match(svg, /fill="#101010">queued<\/text>/);
  assert.equal(statusState('build', 'queued', 'waiting').cacheTTL, 30);
});

test('status page has the live badge controls', async () => {
  const html = await read('status.html');
  const js = await read('assets/js/status-page.js');
  for (const id of ['type', 'user', 'repo', 'theme', 'finish', 'font', 'animation',
    'accent', 'accent2', 'speed', 'icon-grid', 'zoom-label', 'status-md', 'share-url']) {
    assert.match(html, new RegExp(`id="${id}"`), `missing ${id}`);
  }
  assert.match(STATUS_BASE, /workers\.dev\/status$/);
  assert.match(js, /STATUS_CATALOG/);
  assert.match(js, /createIconPicker/);
  assert.match(js, /createZoom/);
});

test('package and uptime prefills and placeholder behavior', async () => {
  const pkg = STATUS_CATALOG.find(({ type }) => type === 'package');
  const uptime = STATUS_CATALOG.find(({ type }) => type === 'uptime');
  assert.equal(pkg.defaults.package, 'wrangler');
  assert.match(uptime.defaults.site, /^https:\/\/[^\s/]+$/);
  // A missing required value previews a readable placeholder badge, not a blank image.
  const svg = renderBadge({ label: 'package', message: 'set a name', accent: '#6b7280', icon: 'package', theme: 'dark' });
  assert.match(svg, /set a name/);
  const js = await read('assets/js/status-page.js');
  assert.match(js, /missingTarget/);
  assert.match(js, /defaults/);
});

test('technical samples link to their matching live statuses', () => {
  for (const [label, expected] of [['Build passing', 'build'], ['Deploying', 'deployment'], ['Coverage 98%', 'coverage']]) {
    assert.equal(LIVE_STATUS_BY_LABEL.get(label), expected);
    assert.ok(STATUS_CATALOG.some(({ type }) => type === expected));
  }
});

test('landing page advertises live status and the shields-style endpoint', async () => {
  const html = await read('index.html');
  assert.match(html, /id="status"/);
  assert.match(html, /\/badge\/build-passing-green/);
  assert.match(html, /href="status\.html"/);
});

test('skill documents the new badge and status endpoints', async () => {
  const skill = await read('skills/tuile/SKILL.md');
  assert.match(skill, /\/badge/);
  assert.match(skill, /\/status/);
  assert.match(skill, /webhook|workflow_run/);
});
