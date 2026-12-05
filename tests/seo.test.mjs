import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const origin = 'https://benoitpetit.github.io/tuile/';

const pages = [
  {
    file: 'index.html',
    url: origin,
    title: 'Animated SVG badges and README header tiles | Tuile',
    description: 'Browse or create animated SVG badges and header tiles for GitHub, Gitea and GitLab READMEs.',
    type: 'WebSite'
  },
  {
    file: 'composer.html',
    url: `${origin}composer.html`,
    title: 'README badge composer | Tuile',
    description: "Compose a linked README badge block from Tuile's catalog, GitHub repository recommendations and live status badges.",
    heading: 'Compose a badge block for your README.',
    type: 'WebApplication'
  },
  {
    file: 'configurator.html',
    url: `${origin}configurator.html`,
    title: 'SVG badge and header tile builder | Tuile',
    description: 'Design an animated SVG badge or README header tile; customize text, icon, colors and motion, then export it.',
    heading: 'Build an SVG badge or README header tile.',
    type: 'WebApplication'
  },
  {
    file: 'stats.html',
    url: `${origin}stats.html`,
    title: 'Live GitHub stats badges for READMEs | Tuile',
    description: 'Create a live GitHub profile badge or stats tile showing public followers, repositories and stars in your README.',
    heading: 'Live stats for your README.',
    type: 'WebApplication'
  },
  {
    file: 'charts.html',
    url: `${origin}charts.html`,
    title: 'GitHub charts for README profiles | Tuile',
    description: 'Turn GitHub commit activity, languages, repositories, events and contributors into an SVG chart for your README.',
    heading: 'Turn GitHub data into README charts.',
    type: 'WebApplication'
  },
  {
    file: 'status.html',
    url: `${origin}status.html`,
    title: 'Live CI and release status badges | Tuile',
    description: 'Generate live CI, release, issue and service-status badges for a public repository README.',
    heading: 'Live GitHub status badges for your README.',
    type: 'WebApplication'
  }
];

function metaContent(html, key, attribute = 'name') {
  const tag = html.match(new RegExp(`<meta\\b(?=[^>]*\\b${attribute}="${key}")[^>]*>`))?.[0];
  return tag?.match(/\bcontent="([^"]*)"/)?.[1];
}

function canonicalUrl(html) {
  const tag = html.match(/<link\b(?=[^>]*\brel="canonical")[^>]*>/)?.[0];
  return tag?.match(/\bhref="([^"]*)"/)?.[1];
}

function jsonLd(html) {
  return [...html.matchAll(/<script\b(?=[^>]*\btype="application\/ld\+json")[^>]*>([\s\S]*?)<\/script>/g)]
    .map(([, json]) => JSON.parse(json));
}

function headingText(html) {
  const heading = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '';
  return heading.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

test('public pages have unique, accurate search metadata and descriptive tool headings', async () => {
  const titles = [];
  const descriptions = [];
  const canonicals = [];

  for (const page of pages) {
    const html = await read(page.file);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    const description = metaContent(html, 'description');
    const canonical = canonicalUrl(html);

    assert.equal(title, page.title, `${page.file} title`);
    assert.equal(description, page.description, `${page.file} description`);
    assert.equal(canonical, page.url, `${page.file} canonical URL`);
    assert.equal(metaContent(html, 'robots'), 'index, follow, max-image-preview:large', `${page.file} robots directive`);
    if (page.heading) assert.equal(headingText(html), page.heading, `${page.file} H1`);

    titles.push(title);
    descriptions.push(description);
    canonicals.push(canonical);
  }

  assert.equal(new Set(titles).size, pages.length, 'page titles are unique');
  assert.equal(new Set(descriptions).size, pages.length, 'page descriptions are unique');
  assert.equal(new Set(canonicals).size, pages.length, 'canonical URLs are unique');
});

test('every public page has complete, page-specific Open Graph and Twitter metadata', async () => {
  for (const page of pages) {
    const html = await read(page.file);

    for (const [property, value] of [
      ['og:type', 'website'],
      ['og:site_name', 'tuile'],
      ['og:locale', 'en_US'],
      ['og:url', page.url],
      ['og:title', page.title],
      ['og:description', page.description],
      ['og:image', `${origin}assets/og-image.png`],
      ['og:image:type', 'image/png'],
      ['og:image:width', '1200'],
      ['og:image:height', '630'],
      ['og:image:alt', 'tuile logo with a row of SVG badges for TypeScript, Go, React, Open Source and MIT']
    ]) {
      assert.equal(metaContent(html, property, 'property'), value, `${page.file} ${property}`);
    }

    for (const [name, value] of [
      ['twitter:card', 'summary_large_image'],
      ['twitter:title', page.title],
      ['twitter:description', page.description],
      ['twitter:image', `${origin}assets/og-image.png`],
      ['twitter:image:alt', 'tuile logo with a row of SVG badges for TypeScript, Go, React, Open Source and MIT']
    ]) {
      assert.equal(metaContent(html, name), value, `${page.file} ${name}`);
    }
  }
});

test('public pages expose valid structured data and the sitemap matches canonical URLs', async () => {
  for (const page of pages) {
    const html = await read(page.file);
    const entities = jsonLd(html);
    const entity = entities.find(({ '@type': type }) => type === page.type);

    assert.ok(entity, `${page.file} includes ${page.type} JSON-LD`);
    assert.equal(entity.url, page.url, `${page.file} structured-data URL`);
    assert.equal(entity.inLanguage, 'en', `${page.file} structured-data language`);
  }

  const sitemap = await read('sitemap.xml');
  const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url);
  assert.deepEqual([...sitemapUrls].sort(), pages.map(({ url }) => url).sort());

  const robots = await read('robots.txt');
  assert.match(robots, /^User-agent: \*\s+Allow: \/\s+Sitemap: https:\/\/benoitpetit\.github\.io\/tuile\/sitemap\.xml\s*$/);

  const image = await readFile(new URL('assets/og-image.png', root));
  assert.ok(image.length > 0, 'Open Graph image exists');
});
