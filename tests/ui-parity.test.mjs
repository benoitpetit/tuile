import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

for (const page of ['stats.html', 'charts.html']) {
  test(`${page} uses a visual icon picker`, async () => {
    const html = await read(page);
    assert.match(html, /id="icon-grid"/);
    assert.match(html, /id="brand-grid"/);
    assert.match(html, /id="icon-search"/);
    assert.match(html, /id="brand-pagination"/);
    assert.match(html, /id="icon" type="hidden"/);
    assert.doesNotMatch(html, /<select id="icon">/);
  });

  test(`${page} has zoom controls`, async () => {
    const html = await read(page);
    assert.match(html, /data-zoom="out"/);
    assert.match(html, /data-zoom="in"/);
    assert.match(html, /id="zoom-label"/);
  });

  test(`${page} script wires the picker, zoom and color sync`, async () => {
    const js = await read(page === 'stats.html'
      ? 'assets/js/stats-page.js' : 'assets/js/charts-page.js');
    assert.match(js, /createIconPicker/);
    assert.match(js, /createZoom/);
    assert.match(js, /wireColor/);
  });
}

test('color inputs are synced on load, not only on user input', async () => {
  const js = await read('assets/js/live-options.js');
  assert.match(js, /color\.value = value/);
  assert.match(js, /input\.value = color\.value/);
  assert.match(js, /sync\(\)/);
});
