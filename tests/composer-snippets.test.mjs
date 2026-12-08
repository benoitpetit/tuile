import test from 'node:test';
import assert from 'node:assert/strict';
import { badgeConfigToHash } from '../assets/js/tile-engine.js';
import { BADGE_VARIANTS } from '../assets/js/badge-variants.js';
import { STATUS_BASE } from '../assets/js/status-catalog.js';

const originalBrowserGlobals = new Map(
  ['document', 'window', 'localStorage'].map((key) => [key, Object.getOwnPropertyDescriptor(globalThis, key)])
);
Object.defineProperties(globalThis, {
  document: { configurable: true, value: {
    documentElement: { dataset: {} },
    querySelectorAll: () => [],
    querySelector: () => null,
    getElementById: () => null
  } },
  window: { configurable: true, value: {
    matchMedia: () => ({ matches: false, addEventListener() {} })
  } },
  localStorage: { configurable: true, value: { getItem: () => null, setItem() {} } }
});
const { PUBLIC_BASE, SVG_BASE } = await import('../assets/js/site.js');
for (const [key, descriptor] of originalBrowserGlobals) {
  if (descriptor) Object.defineProperty(globalThis, key, descriptor);
  else delete globalThis[key];
}

let snippets;
try {
  snippets = await import('../assets/js/composer-snippets.js');
} catch (error) {
  if (error.code !== 'ERR_MODULE_NOT_FOUND'
    || !error.url?.endsWith('/assets/js/composer-snippets.js')) throw error;
}

function implementation() {
  assert.ok(snippets, 'assets/js/composer-snippets.js must exist and export its public API');
  return snippets;
}

test('catalog badge images resolve the manifest filenames against the Tuile public base', () => {
  const { badgeImageUrls } = implementation();
  assert.deepEqual(badgeImageUrls({
    kind: 'catalog',
    darkFile: 'typescript-chip-dark.svg',
    lightFile: 'typescript-chip-light.svg'
  }), {
    dark: new URL('badges/typescript-chip-dark.svg', PUBLIC_BASE).href,
    light: new URL('badges/typescript-chip-light.svg', PUBLIC_BASE).href
  });
});

test('configured badge image URLs use the real badge hash and explicit themes', () => {
  const { badgeImageUrls } = implementation();
  const config = { label: 'Build & test', icon: 'check', accent: '#3178c6', animation: 'pulse' };
  const urls = badgeImageUrls({ kind: 'configured-badge', config });

  for (const [theme, value] of Object.entries(urls)) {
    const url = new URL(value);
    assert.equal(url.origin + url.pathname, SVG_BASE);
    assert.equal(url.searchParams.get('c'), badgeConfigToHash(config));
    assert.equal(url.searchParams.get('theme'), theme);
  }
});

test('configured badge matching a catalog style uses the static variant', () => {
  const { badgeImageUrls } = implementation();
  const config = { ...BADGE_VARIANTS['c-flat'].config, style: 'soft' };
  const urls = badgeImageUrls({ kind: 'configured-badge', config });

  assert.equal(urls.dark, new URL('badges/styles/c-flat-soft-dark.svg', PUBLIC_BASE).href);
  assert.equal(urls.light, new URL('badges/styles/c-flat-soft-light.svg', PUBLIC_BASE).href);
});

test('live status image URLs preserve supported parameters and set each theme', () => {
  const { badgeImageUrls } = implementation();
  const urls = badgeImageUrls({
    kind: 'live-status',
    statusParams: { type: 'stars', user: 'acme&co', repo: 'widget' }
  });

  for (const [theme, value] of Object.entries(urls)) {
    const url = new URL(value);
    assert.equal(url.origin + url.pathname, STATUS_BASE);
    assert.equal(url.searchParams.get('type'), 'stars');
    assert.equal(url.searchParams.get('user'), 'acme&co');
    assert.equal(url.searchParams.get('repo'), 'widget');
    assert.equal(url.searchParams.get('theme'), theme);
  }
});

test('Composer links normalize valid HTTP URLs and reject empty, invalid and unsupported schemes', () => {
  const { normalizeComposerLink } = implementation();

  assert.equal(normalizeComposerLink(' https://example.com/path?q=a&x=b '),
    'https://example.com/path?q=a&x=b');
  assert.equal(normalizeComposerLink('http://example.com'), 'http://example.com/');
  for (const value of ['', '   ', 'not a URL', 'javascript:alert(1)', 'data:text/html,hi',
    'ftp://example.com/file', 'https://user:pass@example.com/']) {
    assert.equal(normalizeComposerLink(value), null, JSON.stringify(value));
  }
});

test('README output contains light and dark sources and renders linked images without underlines', () => {
  const { buildComposerSnippet } = implementation();
  const snippet = buildComposerSnippet([{
    name: 'Build & Test',
    dark: 'https://images.example/badge.svg?c=abc&theme=dark',
    light: 'https://images.example/badge.svg?c=abc&theme=light',
    href: 'https://github.com/acme/widget?tab=readme&view=1'
  }]);

  assert.match(snippet, /<p align="center">/);
  assert.match(snippet, /<source media="\\?\(prefers-color-scheme: light\)" srcset="https:\/\/images\.example\/badge\.svg\?c=abc&amp;theme=light">/);
  assert.match(snippet, /<img src="https:\/\/images\.example\/badge\.svg\?c=abc&amp;theme=dark" alt="Build &amp; Test" style="display:inline-block;vertical-align:middle;border:0;height:auto">/);
  assert.match(snippet, /<a href="https:\/\/github\.com\/acme\/widget\?tab=readme&amp;view=1" style="display:inline-block;text-decoration:none;line-height:0">/);
  assert.match(snippet, /<a [^>]+><picture[^>]*><source[^>]+><img[^>]+><\/picture><\/a>/);
  assert.doesNotMatch(snippet, /<a [^>]+>\s+<picture|<\/picture>\s+<\/a>/);
  assert.doesNotMatch(snippet, /(?<!amp);theme=(?:dark|light)/);
});

test('README snippet supports left, center and right alignment and all three layouts', () => {
  const { buildComposerSnippet } = implementation();
  const items = Array.from({ length: 4 }, (_, index) => ({
    name: `Badge ${index + 1}`,
    dark: `https://images.example/${index}-dark.svg`,
    light: `https://images.example/${index}-light.svg`,
    href: ''
  }));

  for (const alignment of ['left', 'center', 'right']) {
    assert.match(buildComposerSnippet(items, { alignment }), new RegExp(`<p align="${alignment}">`));
  }

  const inline = buildComposerSnippet(items, { layout: 'inline' });
  assert.equal((inline.match(/<picture>/g) || []).length, 4);
  assert.doesNotMatch(inline, /<br>/);
  assert.match(inline, /<\/picture> <picture/);

  const stacked = buildComposerSnippet(items, { layout: 'stacked' });
  assert.equal((stacked.match(/<br>/g) || []).length, 3);

  const grid = buildComposerSnippet(items, { layout: 'grid' });
  assert.equal((grid.match(/<picture>/g) || []).length, 4);
  assert.equal((grid.match(/<br>/g) || []).length, 1);
  assert.match(grid, /<\/picture> <picture/);
});

test('invalid links become unlinked images and invalid image URLs are omitted', () => {
  const { buildComposerSnippet } = implementation();
  const snippet = buildComposerSnippet([
    {
      name: '<img onerror="alert(1)">',
      dark: 'https://images.example/good-dark.svg',
      light: 'https://images.example/good-light.svg',
      href: 'javascript:alert(1)'
    },
    {
      name: 'Unsafe image',
      dark: 'data:image/svg+xml,<svg/>',
      light: 'https://images.example/unsafe-light.svg',
      href: 'https://example.com'
    }
  ]);

  assert.equal((snippet.match(/<picture>/g) || []).length, 1);
  assert.doesNotMatch(snippet, /<a href=/);
  assert.match(snippet, /alt="&lt;img onerror=&quot;alert\(1\)&quot;&gt;"/);
  assert.doesNotMatch(snippet, /data:image/);
});

test('unknown layouts and alignments fall back to safe defaults', () => {
  const { buildComposerSnippet } = implementation();
  const snippet = buildComposerSnippet([], { alignment: 'center" onmouseover="x', layout: 'anything' });

  assert.match(snippet, /^<p align="center">/);
  assert.doesNotMatch(snippet, /onmouseover/);
});
