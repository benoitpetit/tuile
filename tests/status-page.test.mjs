import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

test('status page has the live badge controls', async () => {
  const html = await read('status.html');
  const js = await read('assets/js/status-page.js');
  for (const id of ['type', 'user', 'repo', 'theme', 'finish', 'font', 'animation',
    'accent', 'accent2', 'speed', 'icon-grid', 'zoom-label', 'status-md', 'share-url']) {
    assert.match(html, new RegExp(`id="${id}"`), `missing ${id}`);
  }
  assert.match(js, /workers\.dev\/status/);
  assert.match(js, /createIconPicker/);
  assert.match(js, /createZoom/);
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
