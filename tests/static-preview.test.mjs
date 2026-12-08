import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

const pages = [
  {
    page: 'stats.html',
    js: 'assets/js/stats-page.js',
    preview: 'previews/stats/stats-feature-tile',
    image: 'stats-img',
  },
  {
    page: 'charts.html',
    js: 'assets/js/charts-page.js',
    preview: 'previews/charts/charts-01-top-repos-bars',
    image: 'chart-img',
  },
  {
    page: 'status.html',
    js: 'assets/js/status-page.js',
    preview: 'previews/status/status-01-build',
    image: 'status-img',
  },
];

test('stats and charts use a static preview by default and load live on interaction', async () => {
  for (const { page, js: jsPath, preview, image } of pages) {
    const [html, js] = await Promise.all([read(page), read(jsPath)]);

    assert.match(html, /id="preview-mode">Static preview</);
    assert.match(html, /id="mobile-preview-mode">Static preview</);
    assert.ok(html.includes(`id="${image}" src="${preview}-dark.svg"`), `${page} missing static preview`);
    assert.ok(js.includes(`dark: '${preview}-dark.svg'`), `${jsPath} missing dark static preview`);
    assert.ok(js.includes(`light: '${preview}-light.svg'`), `${jsPath} missing light static preview`);
    assert.match(js, /const LIVE_DEBOUNCE_MS = 350/);
    assert.match(js, /const load = options\.loadPreview \?\? 'auto'/);
    assert.match(js, /if \(previewMode === 'static'\) setStaticPreview\(\);/);
    assert.match(js, /setTimeout\(\(\) => loadLivePreview\(active\), LIVE_DEBOUNCE_MS\)/);
    assert.match(js, /update\(\{ loadPreview: hasShareConfig \}\)/);
    assert.match(js, /data-live-preview/);
    assert.doesNotMatch(js, /const SHARE_KEYS = new Set\(\[[^\]]*'local'[^\]]*\]\)/);
  }
});

test('the static preview assets are the default 960x200 renders', async () => {
  for (const preview of [
    'previews/stats/stats-feature-tile-dark.svg',
    'previews/stats/stats-feature-tile-light.svg',
    'previews/charts/charts-01-top-repos-bars-dark.svg',
    'previews/charts/charts-01-top-repos-bars-light.svg',
  ]) {
    const svg = await read(preview);
    assert.match(svg, /width="960" height="200"/, preview);
    assert.ok(svg.length > 1000, preview);
  }
});

test('the status static preview assets exist and are valid SVGs', async () => {
  for (const theme of ['dark', 'light']) {
    const preview = `previews/status/status-01-build-${theme}.svg`;
    const svg = await read(preview);
    assert.match(svg, /^<svg\b/, preview);
    assert.ok(svg.length > 100, preview);
  }
});

test('static assets use immutable caching and HTML revalidates in _headers', async () => {
  const headers = await read('_headers');
  assert.ok(headers.includes('/previews/*\n  Cache-Control: public, max-age=31536000, immutable'));
  assert.ok(headers.includes('/badges/*\n  Cache-Control: public, max-age=31536000, immutable'));
  assert.ok(headers.includes('/assets/img/*\n  Cache-Control: public, max-age=31536000, immutable'));
  assert.ok(headers.includes('/*.html\n  Cache-Control: public, max-age=0, must-revalidate'));
});