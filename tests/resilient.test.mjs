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
  const statusGallery = await read('assets/js/status-gallery.js');
  const liveGallery = await read('assets/js/live-gallery.js');
  assert.match(helper, /searchParams\.set\('retry'/);
  for (const source of [stats, charts]) {
    assert.match(source, /tries\+\+ < 2/);
    assert.match(source, /&retry=\$\{Date\.now\(\)\}/);
  }
  for (const gallery of [statsCatalog, chartsCatalog, statusGallery]) assert.match(gallery, /mountLiveGallery/);
  assert.match(liveGallery, /retryAll\(gallery\)/);
});
