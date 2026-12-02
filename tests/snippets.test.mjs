import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSnippets } from '../assets/js/snippet.js';

const darkSvg = '<svg id="dark"><title>DEVBYBEN.FR</title></svg>';
const lightSvg = '<svg id="light"><title>DEVBYBEN.FR</title></svg>';

test('hosted: no base URL produces relative files next to the README', () => {
  const { markdown, html } = buildSnippets({
    name: 'devbyben-fr', alt: 'DEVBYBEN.FR', base: '', darkSvg, lightSvg, source: 'hosted'
  });
  assert.match(markdown, /src="devbyben-fr-dark\.svg"/);
  assert.match(markdown, /srcset="devbyben-fr-light\.svg"/);
  assert.match(html, /src="devbyben-fr-dark\.svg"/);
  assert.doesNotMatch(markdown + html, /benoitpetit\.github\.io\/tuile\/badges\//);
});

test('hosted: a custom folder URL is used, with exactly one trailing slash', () => {
  const { markdown } = buildSnippets({
    name: 'devbyben-fr', alt: 'DEVBYBEN.FR',
    base: 'https://raw.githubusercontent.com/me/repo/main/badges/',
    darkSvg, lightSvg, source: 'hosted'
  });
  assert.match(markdown, /src="https:\/\/raw\.githubusercontent\.com\/me\/repo\/main\/badges\/devbyben-fr-dark\.svg"/);
  assert.doesNotMatch(markdown, /badges\/\/devbyben/);

  const withoutSlash = buildSnippets({
    name: 'devbyben-fr', alt: 'DEVBYBEN.FR',
    base: './assets', darkSvg, lightSvg, source: 'hosted'
  });
  assert.match(withoutSlash.markdown, /src="\.\/assets\/devbyben-fr-dark\.svg"/);
});

test('public: the Worker URL is used for both themes, with no local file', () => {
  const { markdown, html } = buildSnippets({
    name: 'devbyben-fr', alt: 'DEVBYBEN.FR',
    publicDark: 'https://tuile-svg.devbyben.workers.dev/svg?c=abc&theme=dark',
    publicLight: 'https://tuile-svg.devbyben.workers.dev/svg?c=abc&theme=light',
    darkSvg, lightSvg, source: 'public'
  });
  assert.match(markdown, /src="https:\/\/tuile-svg\.devbyben\.workers\.dev\/svg\?c=abc&amp;theme=dark"/);
  assert.match(markdown, /srcset="https:\/\/tuile-svg\.devbyben\.workers\.dev\/svg\?c=abc&amp;theme=light"/);
  assert.match(html, /src="https:\/\/tuile-svg\.devbyben\.workers\.dev\/svg\?c=abc&amp;theme=dark"/);
  assert.doesNotMatch(markdown, /devbyben-fr-(dark|light)\.svg/);
});

test('inline: both themes are embedded as data URIs, with no external URL', () => {
  const { markdown, html } = buildSnippets({
    name: 'devbyben-fr', alt: 'DEVBYBEN.FR', base: 'ignored/', darkSvg, lightSvg, source: 'inline'
  });
  const darkUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(darkSvg);
  const lightUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(lightSvg);
  assert.ok(markdown.includes(darkUri), 'markdown embeds the dark SVG');
  assert.ok(markdown.includes(lightUri), 'markdown embeds the light SVG');
  assert.ok(html.includes(darkUri), 'html embeds the dark SVG');
  assert.doesNotMatch(markdown, /devbyben-fr-(dark|light)\.svg/);
  assert.doesNotMatch(markdown, /benoitpetit\.github\.io/);
});

test('alt text is escaped in both snippets', () => {
  const { markdown, html } = buildSnippets({
    name: 'x', alt: 'A "quoted" & <tagged> label', base: '', darkSvg, lightSvg, source: 'hosted'
  });
  assert.match(markdown, /alt="A &quot;quoted&quot; &amp; <tagged> label"/);
  assert.match(html, /alt="A &quot;quoted&quot; &amp; <tagged> label"/);
});
