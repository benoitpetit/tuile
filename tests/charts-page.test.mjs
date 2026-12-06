import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

test('charts page has a mobile preview and drives both images', async () => {
  const html = await read('charts.html');
  const js = await read('assets/js/charts-page.js');
  assert.match(html, /class="mobile-preview mobile-preview-stats"/);
  assert.match(html, /id="mobile-chart-img"/);
  assert.match(html, /id="chart-img"/);
  assert.match(js, /CHART_BASE/);
  assert.match(js, /mobile-chart-img/);
  assert.match(js, /chart-img/);
  assert.match(js, /URLSearchParams/);
});

test('charts page offers line and donut styles', async () => {
  const html = await read('charts.html');
  const js = await read('assets/js/charts-page.js');
  assert.match(html, /id="style"/);
  assert.match(html, /value="line"/);
  assert.match(html, /value="donut"/);
  assert.match(html, /value="area"/);
  assert.match(html, /value="stacked"/);
  assert.match(js, /SERIES_TYPES/);
  assert.match(js, /style/);
});

test('homepage has a live chart catalog', async () => {
  const [html, js, examples] = await Promise.all([
    read('index.html'),
    read('assets/js/charts-catalog.js'),
    read('assets/js/charts-examples.js')
  ]);
  assert.match(html, /id="charts-gallery"/);
  assert.match(html, /charts-catalog\.js/);
  assert.match(js, /CHART_BASE/);
  assert.match(js, /CHART_MODELS/);
  assert.match(examples, /top-repos/);
  assert.match(examples, /contributors/);
});

test('stats mobile preview is enlarged', async () => {
  const css = await read('assets/css/style.css');
  assert.match(css, /\.mobile-preview-stats \.mobile-preview-frame \{ height: 140px; \}/);
  assert.match(css, /\.stats-feature img \{ max-width: 320px; \}/);
});
