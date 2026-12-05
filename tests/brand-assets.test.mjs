import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root));
const readText = (path) => readFile(new URL(path, root), 'utf8');
const pages = ['index.html', 'configurator.html', 'stats.html', 'charts.html', 'status.html', 'composer.html'];
const PNG = [137, 80, 78, 71, 13, 10, 26, 10];

test('the favicon files are real images', async () => {
  const ico = await read('favicon.ico');
  assert.deepEqual(Array.from(ico.subarray(0, 4)), [0, 0, 1, 0], 'ICO header');
  for (const path of ['favicon.png', 'apple-touch-icon.png', 'assets/logo.png', 'assets/logo-mark.png']) {
    const png = await read(path);
    assert.deepEqual(Array.from(png.subarray(0, 8)), PNG, `${path} PNG signature`);
  }
});

for (const page of pages) {
  test(`${page}: links the logo-derived icons`, async () => {
    const html = await readText(page);
    assert.match(html, /rel="icon"[^>]*href="favicon\.ico"/);
    assert.match(html, /rel="apple-touch-icon"[^>]*href="apple-touch-icon\.png"/);
    assert.match(html, /class="brand-logo"[^>]*src="assets\/logo-mark\.png"/);
    assert.doesNotMatch(html, /rel="icon" href="data:image\/svg/);
  });
}
