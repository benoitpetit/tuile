import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  CHART_MODELS, STATS_MODELS, STATUS_MODELS, STATS_FEATURE
} from '../assets/js/gallery-models.js';

const root = new URL('../', import.meta.url);
const collections = [
  ['charts', CHART_MODELS],
  ['stats', STATS_MODELS],
  ['status', STATUS_MODELS]
];

test('every gallery model has committed dark and light static previews', async () => {
  for (const [collection, models] of collections) {
    for (const model of models) {
      for (const key of ['previewDark', 'previewLight']) {
        const svg = await readFile(new URL(model[key], root), 'utf8');
        assert.match(svg, /^<svg xmlns=/, `${collection} ${model.label} ${key}`);
        assert.doesNotMatch(svg, /api\.github\.com|workers\.dev/, `${collection} ${model.label} is static`);
      }
      const [dark, light] = await Promise.all([
        readFile(new URL(model.previewDark, root), 'utf8'),
        readFile(new URL(model.previewLight, root), 'utf8')
      ]);
      assert.notEqual(dark, light, `${collection} ${model.label} has distinct themes`);
    }
  }
});

test('the preview manifest lists every gallery model', async () => {
  const manifest = JSON.parse(await readFile(new URL('previews/manifest.json', root), 'utf8'));
  const expected = collections.flatMap(([collection, models]) => models.map((model) => ({
    collection,
    label: model.label,
    dark: model.previewDark,
    light: model.previewLight
  })));
  assert.deepEqual(manifest, expected);
});

test('galleries load the static previews instead of the live endpoints', async () => {
  const [charts, stats, status, gallery] = await Promise.all([
    readFile(new URL('assets/js/charts-catalog.js', root), 'utf8'),
    readFile(new URL('assets/js/stats-catalog.js', root), 'utf8'),
    readFile(new URL('assets/js/status-gallery.js', root), 'utf8'),
    readFile(new URL('assets/js/live-gallery.js', root), 'utf8')
  ]);
  assert.match(charts, /CHART_MODELS/);
  assert.match(stats, /STATS_MODELS/);
  assert.match(status, /STATUS_MODELS/);
  assert.match(gallery, /previewDark/);
  assert.match(gallery, /previewLight/);
});

test('the homepage stats feature uses committed previews, not the Worker', async () => {
  const html = await readFile(new URL('index.html', root), 'utf8');
  for (const model of Object.values(STATS_FEATURE)) {
    for (const key of ['previewDark', 'previewLight']) {
      const svg = await readFile(new URL(model[key], root), 'utf8');
      assert.match(svg, /^<svg xmlns=/, key);
      assert.match(html, new RegExp(model[key].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    }
  }
  assert.doesNotMatch(html, /workers\.dev\/stats\?user=benoitpetit/);
});

test('the preview generator is available through npm', async () => {
  const pkg = JSON.parse(await readFile(new URL('package.json', root), 'utf8'));
  assert.match(pkg.scripts.previews, /generate-gallery-previews\.mjs/);
});
