import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);

test('the stats page has a mobile preview that its script updates', async () => {
  const html = await readFile(new URL('stats.html', root), 'utf8');
  const js = await readFile(new URL('assets/js/stats-page.js', root), 'utf8');
  assert.match(html, /class="mobile-preview[^"]*"/);
  assert.match(html, /id="mobile-stats-img"/);
  assert.match(js, /mobile-stats-img/);
});

test('the homepage has a live stats catalog section', async () => {
  const [html, js, examples] = await Promise.all([
    readFile(new URL('index.html', root), 'utf8'),
    readFile(new URL('assets/js/stats-catalog.js', root), 'utf8'),
    readFile(new URL('assets/js/stats-examples.js', root), 'utf8')
  ]);
  assert.match(html, /id="stats"/);
  assert.match(html, /id="stats-gallery"/);
  assert.match(html, /stats-catalog\.js/);
  assert.match(js, /STATS_BASE/);
  assert.match(examples, /view:/);
});

test('stats offers several views and the catalog uses valid profiles', async () => {
  const html = await readFile(new URL('stats.html', root), 'utf8');
  const examples = await readFile(new URL('assets/js/stats-examples.js', root), 'utf8');
  assert.match(html, /id="view"/);
  assert.match(html, /value="card"/);
  assert.match(html, /value="compact"/);
  assert.doesNotMatch(examples, /sarahdrasner/);
  assert.match(examples, /addyosmani/);
  assert.match(examples, /view: 'card'/);
});

test('stats and charts pages expose the same configuration controls', async () => {
  for (const page of ['stats.html', 'charts.html']) {
    const html = await readFile(new URL(page, root), 'utf8');
    for (const id of ['title', 'subtitle', 'font', 'animation', 'accent', 'accent2', 'speed', 'icon', 'share-url']) {
      assert.match(html, new RegExp(`id="${id}"`), `${page} missing ${id}`);
    }
  }
});

test('the stats page can be opened for a specific profile', async () => {
  const html = await readFile(new URL('stats.html', root), 'utf8');
  const js = await readFile(new URL('assets/js/stats-page.js', root), 'utf8');
  assert.match(js, /URLSearchParams/);
  assert.match(js, /query\.get\(/);
  assert.match(html, /id="user"/);
});
