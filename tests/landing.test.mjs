import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { STATUS_CATALOG } from '../assets/js/status-catalog.js';
import { statusGalleryEntries } from '../assets/js/status-gallery-entries.js';
import { statusTarget } from '../worker/src/status.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

function hashLinks(markup) {
  return [...markup.matchAll(/<a\b[^>]*href="#([^"]+)"/g)].map(([, id]) => id);
}

function exampleLabels(source, name) {
  const block = source.match(new RegExp(`const ${name} = \\[([\\s\\S]*?)\\n\\];`))?.[1] ?? '';
  return [...block.matchAll(/\blabel:\s*'([^']+)'/g)].map(([, label]) => label);
}

test('landing navigation follows the collection and section order', async () => {
  const html = await read('index.html');
  const nav = html.match(/<nav\b(?=[^>]*\bid="site-nav")[^>]*>([\s\S]*?)<\/nav>/)?.[1];
  const sections = [...html.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map(([, id]) => id);

  assert.ok(nav, 'main navigation exists');
  assert.deepEqual(hashLinks(nav), sections);
  assert.deepEqual(sections, [
    'collections', 'badges', 'headers', 'stats', 'charts', 'status', 'usage', 'agents', 'hosting'
  ]);
});

test('collection overview links each collection exactly once in page order', async () => {
  const html = await read('index.html');
  const overview = html.match(/<section\b[^>]*id="collections"[\s\S]*?<\/section>/)?.[0];

  assert.ok(overview, 'collection overview exists');
  assert.deepEqual(hashLinks(overview), ['badges', 'headers', 'stats', 'charts', 'status']);
});

test('mobile navigation and its resize behavior share the 1100px breakpoint', async () => {
  const [css, site] = await Promise.all([read('assets/css/style.css'), read('assets/js/site.js')]);

  assert.match(css, /@media\s*\(max-width:\s*1100px\)[\s\S]*?\.nav-toggle\s*\{[^}]*display:\s*flex/s);
  assert.match(css, /@media\s*\(max-width:\s*1100px\)[\s\S]*?\.nav\s*\{[^}]*display:\s*none/s);
  assert.match(css, /\.nav\.open\s*\{\s*display:\s*grid/);
  assert.match(css, /grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /\.nav a,\s*\.nav-group > summary\s*\{[^}]*white-space:\s*nowrap/s);
  assert.match(site, /window\.innerWidth\s*>\s*1100/);
  assert.match(css, /section\[id\]\s*\{[^}]*scroll-margin-top:/);
  assert.match(css, /\.nav\s*\{[^}]*max-height:\s*calc\(100(?:d)?vh\s*-\s*62px\)[^}]*overflow-y:\s*auto/s);
});

test('all pages group navigation destinations into the same native submenus', async () => {
  const pages = ['index.html', 'configurator.html', 'stats.html', 'charts.html', 'status.html', 'composer.html'];
  const expected = [
    { title: 'Browse', links: ['#collections', '#badges', '#headers', '#stats', '#charts', '#status'] },
    { title: 'Learn', links: ['#usage', '#agents', '#hosting'] },
    { title: 'Build', links: ['configurator.html', 'composer.html'] }
  ];

  for (const page of pages) {
    const html = await read(page);
    const nav = html.match(/<nav\b(?=[^>]*\bid="site-nav")[^>]*>([\s\S]*?)<\/nav>/)?.[1];
    assert.ok(nav, `${page} has navigation`);

    const groups = [...nav.matchAll(/<details\b[^>]*class="nav-group"[^>]*>([\s\S]*?)<\/details>/g)]
      .map(([, group]) => ({
        title: group.match(/<summary>([^<]+)<\/summary>/)?.[1],
        links: [...group.matchAll(/<a\b[^>]*href="([^"]+)"/g)]
          .map(([, href]) => href.replace(/^index\.html(?=#)/, ''))
      }));

    assert.deepEqual(groups, expected, `${page} uses the Browse, Learn and Build submenus`);
    assert.equal((nav.match(/<details\b[^>]*name="site-nav-menu"/g) || []).length, 3,
      `${page} uses one exclusive native disclosure group`);
    assert.match(nav, /<a href="https:\/\/github\.com\/benoitpetit\/tuile"[^>]*>GitHub ↗<\/a>/);
  }
});

test('desktop navigation dropdowns are readable and the final one stays inside the viewport', async () => {
  const css = await read('assets/css/style.css');
  const js = await read('assets/js/site.js');

  assert.match(css, /\.nav-group\s*\{[^}]*position:\s*relative/s);
  assert.match(css, /\.nav-submenu\s*\{[^}]*position:\s*absolute/s);
  assert.match(css, /\.nav-submenu\s*\{[^}]*min-width:\s*220px/s);
  assert.match(css, /\.nav-submenu a\s*\{[^}]*padding:\s*11px 12px/s);
  assert.match(css, /\.nav-submenu a\s*\{[^}]*font-size:\s*\.75rem/s);
  assert.match(css, /\.nav-group:last-of-type\s+\.nav-submenu\s*\{[^}]*left:\s*auto;[^}]*right:\s*0/s);
  assert.match(js, /querySelectorAll\('\.nav-group'\)/);
  assert.match(js, /querySelector\('summary'\)\?\.addEventListener\('click'/);
});

test('mobile navigation keeps two top-level columns and nests each submenu in one indented column', async () => {
  const css = await read('assets/css/style.css');

  assert.match(css, /@media\s*\(max-width:\s*1100px\)[\s\S]*?\.nav\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/s);
  assert.match(css, /@media\s*\(max-width:\s*1100px\)[\s\S]*?\.nav-group\[open\]\s*\{[^}]*grid-column:\s*1\s*\/\s*-1/s);
  assert.match(css, /@media\s*\(max-width:\s*1100px\)[\s\S]*?\.nav-submenu\s*\{[^}]*position:\s*static;[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\);[^}]*margin-left:\s*12px;[^}]*border-left:\s*1px solid var\(--line\)/s);
  assert.doesNotMatch(css, /@media\s*\(max-width:\s*1100px\)[\s\S]*?\.nav-submenu\s*\{[^}]*grid-template-columns:\s*repeat\(2/s);
});

test('hosting paths wrap without widening the mobile layout', async () => {
  const css = await read('assets/css/style.css');
  assert.match(css, /\.deploy code\s*\{[^}]*overflow-wrap:\s*anywhere/s);
});

test('all pages expose the same ordered navigation destinations', async () => {
  const pages = ['index.html', 'configurator.html', 'stats.html', 'charts.html', 'status.html', 'composer.html'];
  const expected = ['#collections', '#badges', '#headers', '#stats', '#charts', '#status', '#usage', '#agents', '#hosting', 'configurator.html', 'composer.html', 'https://github.com/benoitpetit/tuile'];
  for (const page of pages) {
    const html = await read(page);
    const nav = html.match(/<nav\b(?=[^>]*\bid="site-nav")[^>]*>([\s\S]*?)<\/nav>/)?.[1];
    assert.ok(nav, `${page} has navigation`);
    const links = [...nav.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(([, href]) => href.replace(/^index\.html(?=#)/, ''));
    assert.deepEqual(links, expected, `${page} navigation matches the landing page`);
    for (const link of links.filter((href) => href.startsWith('#'))) {
      assert.match(await read('index.html'), new RegExp(`id="${link.slice(1)}"`));
    }
  }
});

test('status gallery preview targets are accepted by the live endpoint', () => {
  for (const { label, group, description, type, ...values } of statusGalleryEntries()) {
    const params = new URLSearchParams({ ...values, theme: 'dark' });
    assert.doesNotThrow(() => statusTarget(type, Object.fromEntries(params)), `${label} preview URL is valid`);
  }
});

test('live example galleries have uniquely named models', async () => {
  const [stats, charts, status] = await Promise.all([
    read('assets/js/stats-catalog.js'),
    read('assets/js/charts-catalog.js'),
    read('assets/js/status-gallery-entries.js')
  ]);
  const labelsByCollection = [
    ['stats', exampleLabels(stats, 'EXAMPLES')],
    ['charts', exampleLabels(charts, 'EXAMPLES')],
    ['status', [...STATUS_CATALOG.map(({ name }) => name), ...exampleLabels(status, 'STATUS_VARIANTS')]]
  ];

  assert.deepEqual(labelsByCollection.map(([, labels]) => labels.length), [15, 15, STATUS_CATALOG.length + 5]);
  for (const [collection, labels] of labelsByCollection) {
    assert.equal(new Set(labels).size, labels.length, `${collection} model labels are unique`);
  }
});
