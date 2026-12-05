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

test('Composer starts with a repository welcome and offers a manual route into the builder', async () => {
  const html = await read('composer.html');
  const js = await read('assets/js/composer.js');

  assert.match(html, /<section class="composer-welcome" id="composer-welcome"[^>]*>[\s\S]*<h1[^>]*>Everything starts with a README\.<\/h1>/);
  assert.match(html, /<section class="panel composer-import" id="composer-import-panel">[\s\S]*<input id="repo-url"/);
  assert.match(html, /id="composer-start-link"[^>]*>I'd rather do it myself<\/a>/);
  assert.match(html, /<div id="composer-layout" class="composer-layout" hidden>/);
  assert.match(html, /<div id="composer-import-slot"><\/div>/);
  assert.match(js, /function startComposer\(\)/);
  assert.match(js, /composerImportSlot\.append\(composerImportPanel\)/);
  assert.match(js, /composerWelcome\.hidden\s*=\s*true/);
  assert.match(js, /composerLayout\.hidden\s*=\s*false/);
  assert.match(js, /composerStartLink\.addEventListener\('click'/);
  assert.match(js, /repoImportForm\.addEventListener\('submit',\s*analyzeRepository\)/);
});

test('repository input rejects non-forge addresses and accepts configured Git forge URLs', async () => {
  const html = await read('composer.html');
  const js = await read('assets/js/composer.js');

  assert.match(html, /<label for="repo-url">Git repository URL<\/label>/);
  assert.match(html, /<input id="repo-url" type="url"[^>]*required/);
  assert.match(js, /parseGitRepositoryUrl/);
  assert.match(js, /function validateRepositoryInput\(\)/);
  assert.match(js, /repoUrl\.setCustomValidity/);
  assert.match(js, /repoUrl\.reportValidity\(\)/);
  assert.match(js, /if\s*\(parsedRepository\.provider !== 'github'\)/);
  assert.match(js, /Automatic suggestions are available only for public GitHub repositories/);
});

test('welcome uses an animated wall of real catalog badges that respects reduced motion', async () => {
  const html = await read('composer.html');
  const js = await read('assets/js/composer.js');
  const css = await read('assets/css/style.css');

  assert.match(html, /<div class="composer-badge-wall" id="composer-badge-wall" aria-hidden="true"><\/div>/);
  assert.match(js, /function renderWelcomeBadgeWall\(\)/);
  assert.match(js, /badgeWall\.replaceChildren\(\)/);
  assert.match(js, /image\.src = badgeImageUrls\(badgeDescriptor\(entry\)\)\[pageTheme\(\)\]/);
  assert.match(js, /track\.className = 'composer-badge-wall-track'/);
  assert.match(js, /renderWelcomeBadgeWall\(\)/);
  assert.match(css, /\.composer-badge-wall-track\s*\{[^}]*animation:/s);
  assert.match(css, /html\[data-theme="dark"\]\s+\.composer-badge-wall\s*\{[^}]*opacity:/s);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)[\s\S]*?\.composer-badge-wall-track,\s*\.composer-badge-wall-track\[data-direction="reverse"\]\s*\{[^}]*animation:\s*none/s);
});

test('reduced motion disables both travel directions on the badge wall', async () => {
  const css = await read('assets/css/style.css');
  const reducedMotion = [...css.matchAll(/@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?)\n\}/g)].at(-1)?.[1] || '';

  assert.match(reducedMotion, /\.composer-badge-wall-track\[data-direction="reverse"\]\s*\{[^}]*animation:\s*none/s);
});

test('badge wall fills the full welcome height with responsive rows on mobile and desktop', async () => {
  const js = await read('assets/js/composer.js');
  const css = await read('assets/css/style.css');

  assert.match(js, /Math\.ceil\(composerWelcome\.clientHeight \/ BADGE_WALL_ROW_HEIGHT\) \+ 1/);
  assert.match(js, /trackIndex < trackCount/);
  assert.match(js, /Math\.ceil\(window\.innerWidth \/ BADGE_WALL_BADGE_WIDTH\)/);
  assert.match(js, /window\.addEventListener\('resize',\s*renderWelcomeBadgeWall\)/);
  assert.match(css, /grid-template-rows:\s*repeat\(var\(--composer-badge-wall-rows\),\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /\.composer-badge-wall\s*\{[^}]*width:\s*100vw/s);
  assert.doesNotMatch(css, /@media\s*\(max-width:\s*640px\)[\s\S]*?\.composer-badge-wall\s*\{[^}]*display:\s*none/s);
});

test('GitHub suggestions reuse catalog card styling and responsive columns', async () => {
  const js = await read('assets/js/composer.js');
  const css = await read('assets/css/style.css');

  assert.match(js, /button\.className = 'composer-catalog-card composer-suggestion'/);
  assert.match(js, /name\.className = 'composer-catalog-name'/);
  assert.match(js, /action\.className = 'composer-catalog-category composer-suggestion-action'/);
  assert.match(css, /\.composer-suggestion-list\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/s);
  assert.match(css, /@media\s*\(max-width:\s*640px\)[\s\S]*?\.composer-suggestion-list\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/s);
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
  assert.match(js, /Analyzing public GitHub repository/);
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

test('Composer puts configuration beside a preview-only sticky panel', async () => {
  const html = await read('composer.html');
  const css = await read('assets/css/style.css');

  assert.match(
    html,
    /<div class="composer-workspace">[\s\S]*<section class="panel composer-selection">[\s\S]*<textarea id="composer-snippet"[\s\S]*?<\/section>\s*<\/div>\s*<section class="panel composer-preview-panel">\s*<div class="panel-head">Preview<\/div>\s*<div class="composer-preview" id="composer-preview"/,
  );
  assert.equal((html.match(/id="composer-preview"/g) || []).length, 1);
  assert.match(css, /\.composer-layout\s*\{[^}]*grid-template-columns:\s*minmax\(310px,\s*380px\)\s+minmax\(0,\s*1fr\)/s);
  assert.match(css, /\.composer-preview-panel\s*\{[^}]*position:\s*sticky;[^}]*top:\s*78px/s);
  assert.match(css, /@media\s*\(max-width:\s*900px\)[\s\S]*?\.composer-preview-panel\s*\{[^}]*position:\s*sticky;[^}]*top:\s*62px/s);
});

test('Composer styling follows Tuile tokens and keeps its mobile preview compact', async () => {
  const css = await read('assets/css/style.css');

  assert.match(css, /\.composer-layout\s*\{[^}]*display:\s*grid/s);
  assert.match(css, /--paper/);
  assert.match(css, /--panel/);
  assert.match(css, /--line/);
  assert.match(css, /@media\s*\(max-width:\s*900px\)[\s\S]*?\.composer-layout\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)/s);
  assert.match(css, /@media\s*\(max-width:\s*900px\)[\s\S]*?\.composer-preview\s*\{[^}]*height:\s*104px/s);
  assert.match(css, /\.composer-dialog\s*\{[^}]*max-height:/s);
});

test('welcome repository input gets a luminous signal border in dark mode', async () => {
  const css = await read('assets/css/style.css');

  assert.match(css, /\.composer-welcome \.composer-import-row input\[type="url"\]\s*\{[^}]*border-color:\s*var\(--signal\)/s);
  assert.match(css, /html\[data-theme="dark"\]\s+\.composer-welcome \.composer-import-row input\[type="url"\]\s*\{[^}]*box-shadow:[^;]*color-mix\(in srgb,\s*var\(--signal\)/s);
  assert.match(css, /\.composer-welcome \.composer-import-row input\[type="url"\]:focus-visible\s*\{[^}]*outline:/s);
});

test('Composer panels do not inherit the site-wide section padding', async () => {
  const css = await read('assets/css/style.css');

  assert.match(css, /\.composer-page \.panel\s*\{[^}]*padding:\s*0\s*;/s);
});
