import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const pages = ['index.html', 'configurator.html', 'stats.html', 'charts.html', 'status.html', 'composer.html'];

const attr = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[\\s\\S]*?>`, 'g'))].map(([tag]) => tag);

for (const page of pages) {
  test(`${page}: every label points to an existing control`, async () => {
    const html = await read(page);
    const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(([, id]) => id));
    const broken = tags(html, 'label')
      .map((label) => attr(label, 'for'))
      .filter((forId) => forId && !ids.has(forId));
    assert.deepEqual(broken, [], `${page}: orphan label targets`);
  });

  test(`${page}: every image has a non-empty alt`, async () => {
    const html = await read(page);
    const missing = tags(html, 'img')
      .filter((img) => !(attr(img, 'alt') || '').trim() && attr(img, 'aria-hidden') !== 'true');
    assert.equal(missing.length, 0, `${page}: images without alt: ${missing.join(' | ')}`);
  });

  test(`${page}: every button has text or an aria-label`, async () => {
    const html = await read(page);
    const unnamed = [...html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)]
      .filter(([, open, body]) => !(attr(open, 'aria-label') || '').trim()
        && !body.replace(/<[^>]*>/g, ' ').replace(/&[a-z]+;/gi, ' ').trim());
    assert.equal(unnamed.length, 0, `${page}: unnamed buttons: ${unnamed.map(([tag]) => tag).join(' | ')}`);
  });
}

test('style.css keeps borders, focus and pressed states visible in forced-colors mode', async () => {
  const css = await read('assets/css/style.css');
  const block = css.match(/@media\s*\(forced-colors:\s*active\)\s*\{([\s\S]*?)\n\}/)?.[1];
  assert.ok(block, 'forced-colors media query missing');
  assert.match(block, /\.card[^{]*\{[^}]*border:\s*1px solid CanvasText/);
  assert.match(block, /\.filter[^{]*\{[^}]*border:\s*1px solid CanvasText/);
  assert.match(block, /:focus-visible[^{]*\{[^}]*outline:\s*2px solid Highlight/);
  assert.match(block, /\[aria-pressed="true"\][^{]*\{[^}]*border-color:\s*Highlight/);
  assert.doesNotMatch(block, /#[0-9a-f]{3,8}\b/i, 'system colors let both forced themes adapt');
});
