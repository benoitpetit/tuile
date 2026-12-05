import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { STATUS_CATALOG } from '../assets/js/status-catalog.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

test('Composer page exposes the repository, catalog, live badge, selection and output controls', async () => {
  const html = await read('composer.html');
  for (const id of [
    'repo-url', 'repo-import-form', 'repo-status', 'suggestions',
    'catalog-search', 'catalog-category', 'catalog-grid',
    'live-type', 'add-live-badge', 'selected-list', 'selection-empty',
    'alignment', 'layout', 'composer-preview', 'composer-snippet', 'copy-snippet',
    'editor-dialog', 'editor-dialog-title', 'editor-frame', 'editor-dialog-close'
  ]) {
    assert.match(html, new RegExp(`\\bid="${id}"`), `missing #${id}`);
  }
  assert.match(html, /<dialog\b[^>]*id="editor-dialog"/);
  assert.match(html, /<iframe\b[^>]*id="editor-frame"[^>]*title="[^"]+"/);
  assert.match(html, /<textarea\b[^>]*id="composer-snippet"[^>]*readonly/);
  assert.match(html, /<button\b[^>]*id="copy-snippet"[^>]*>[^<]+<\/button>/);
});

test('Composer page shares the site logo, theme switch and Composer navigation destination', async () => {
  const html = await read('composer.html');
  const nav = html.match(/<nav\b(?=[^>]*\bid="site-nav")[^>]*>([\s\S]*?)<\/nav>/)?.[1] || '';

  assert.match(html, /class="brand-logo"[^>]*src="assets\/logo-mark\.png"/);
  assert.match(html, /data-theme-toggle/);
  assert.match(nav, /href="composer\.html" aria-current="page">Composer<\/a>/);
});

test('Composer controller loads the real catalog and supported live types through existing modules', async () => {
  const js = await read('assets/js/composer.js');

  assert.match(js, /from '\.\/composer-github\.js'/);
  assert.match(js, /from '\.\/composer-snippets\.js'/);
  assert.match(js, /from '\.\/composer-bridge\.js'/);
  assert.match(js, /from '\.\/composer-state\.js'/);
  assert.match(js, /STATUS_CATALOG/);
  assert.match(js, /badges\/manifest\.json/);
  assert.match(js, /recommendRepositoryBadges/);
  assert.match(js, /badgeImageUrls/);
  assert.match(js, /buildComposerSnippet/);
});

test('catalog suggestions can be added, selected badges can be edited and removed separately', async () => {
  const html = await read('composer.html');
  const js = await read('assets/js/composer.js');
  const state = await read('assets/js/composer-state.js');

  assert.match(html, /id="catalog-grid"/);
  assert.match(html, /id="selected-list"/);
  assert.match(js, /dataset\.editKey/);
  assert.match(js, /dataset\.removeKey/);
  assert.match(js, /createComposerEditorUrl/);
  assert.match(js, /updateComposerBadge/);
  assert.match(js, /selectedBadges\.some\(\(selected\) => sourceIdentity\(selected\) === identity\)/);
  assert.match(js, /function toggleBadge\(item, focusTarget\)/);
  assert.match(state, /export function removeComposerBadge\(items, key\)/);
  assert.match(js, /removeComposerBadge\(selectedBadges, remove\.dataset\.removeKey\)/);
  assert.match(js, /renderSelectionViews\(focusTarget\)/);
});

test('catalog and suggestion choices preserve native button semantics for assistive technology', async () => {
  const html = await read('composer.html');
  const js = await read('assets/js/composer.js');

  assert.match(html, /id="catalog-grid" role="group"/);
  assert.match(js, /list\.setAttribute\('role', 'group'\)/);
  assert.doesNotMatch(js, /button\.setAttribute\('role',\s*'listitem'\)/);
});

test('public GitHub import has explicit loading, failure and no-match states without disabling manual selection', async () => {
  const html = await read('composer.html');
  const js = await read('assets/js/composer.js');

  assert.match(html, /id="repo-status"[^>]*role="status"[^>]*aria-live="polite"/);
  assert.match(js, /fetchGitHubRepository/);
  assert.match(js, /Analyzing public repository/);
  assert.match(js, /not-found/);
  assert.match(js, /rate-limited/);
  assert.match(js, /unavailable/);
  assert.match(js, /No matching catalog badges/);
  assert.match(js, /repoUrl\.addEventListener\('input'/);
  assert.match(js, /importGuard\.invalidate\(value\)/);
  assert.match(js, /importGuard\.isCurrent\(request,\s*repoUrl\.value\.trim\(\)\)/);
  assert.equal(STATUS_CATALOG.some(({ type }) => type === 'stars'), true);
  assert.match(js, /suggestions/);
});

test('native editor dialog checks origin, iframe source and request ID and does not apply on cancel', async () => {
  const html = await read('composer.html');
  const js = await read('assets/js/composer.js');

  assert.match(html, /<dialog\b[^>]*id="editor-dialog"/);
  assert.match(js, /editorDialog\.showModal\(\)/);
  assert.match(js, /readComposerMessage\(event,\s*\{[\s\S]{0,180}origin:\s*location\.origin/);
  assert.match(js, /source:\s*editorFrame\.contentWindow/);
  assert.match(js, /requestId:\s*activeEdit\.requestId/);
  assert.match(js, /addEventListener\('cancel'/);
  assert.match(js, /editorDialog\.close\(\)/);
});

test('preview, README code and copy action update from the selected block and layout controls', async () => {
  const html = await read('composer.html');
  const js = await read('assets/js/composer.js');

  assert.match(html, /id="alignment"/);
  assert.match(html, /id="layout"/);
  assert.match(html, /id="composer-preview"/);
  assert.match(html, /id="composer-snippet"/);
  assert.match(js, /composerPreview\.replaceChildren/);
  assert.match(js, /composerSnippet\.value\s*=\s*buildComposerSnippet/);
  assert.match(js, /copy\(composerSnippet\.value/);
});

test('preview destinations open separately so testing a badge does not leave the Composer', async () => {
  const js = await read('assets/js/composer.js');
  assert.match(js, /link\.target\s*=\s*'_blank'/);
  assert.match(js, /link\.rel\s*=\s*'noopener noreferrer'/);
});

test('the live badge can be added from a valid repository URL without successful API analysis', async () => {
  const js = await read('assets/js/composer.js');
  assert.match(js, /parseGitHubRepositoryUrl\(repoUrl\.value\)/);
  assert.doesNotMatch(js, /if\s*\(!repository\)\s*\{\s*repoStatus\.textContent\s*=\s*'Analyze a public GitHub repository/);
});

test('Composer styling follows Tuile tokens and collapses to one column on mobile', async () => {
  const css = await read('assets/css/style.css');

  assert.match(css, /\.composer-layout\s*\{[^}]*display:\s*grid/s);
  assert.match(css, /--paper/);
  assert.match(css, /--panel/);
  assert.match(css, /--line/);
  assert.match(css, /@media\s*\(max-width:\s*900px\)[\s\S]*?\.composer-layout\s*\{[^}]*grid-template-columns:\s*1fr/s);
  assert.match(css, /\.composer-dialog\s*\{[^}]*max-height:/s);
});
