import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

test('dynamic image previews retry on a transient 404', async () => {
  const helper = await read('assets/js/resilient-image.js');
  const stats = await read('assets/js/stats-page.js');
  const charts = await read('assets/js/charts-page.js');
  const statsCatalog = await read('assets/js/stats-catalog.js');
  const chartsCatalog = await read('assets/js/charts-catalog.js');
  assert.match(helper, /searchParams\.set\('retry'/);
  for (const source of [stats, charts]) {
    assert.match(source, /tries\+\+ < 2/);
    assert.match(source, /&retry=\$\{Date\.now\(\)\}/);
  }
  assert.match(statsCatalog, /retryAll/);
  assert.match(chartsCatalog, /retryAll/);
});
