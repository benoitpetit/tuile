import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { liveParams } from '../assets/js/live-options.js';
import { STATUS_CATALOG } from '../assets/js/status-catalog.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

test('liveParams forwards every provider source field', () => {
  const options = {
    type: 'gitea-release', host: 'gitea.com', job: 'https://jenkins.debian.net/job/a/api/json',
    server: '81384788765712384', theme: 'dark'
  };
  assert.deepEqual(Object.fromEntries(liveParams((key) => options[key])), options);
});

test('every catalog field has a visible control in the status configurator', async () => {
  const html = await read('status.html');
  const declared = new Set([...html.matchAll(/data-status-field="([^"]+)"/g)].map(([, field]) => field));
  for (const entry of STATUS_CATALOG) {
    for (const field of entry.fields || []) {
      assert.ok(declared.has(field), `${entry.type}: no control for ${field}`);
      assert.match(html, new RegExp(`id="${field}"`), `${entry.type}: no element #${field}`);
    }
  }
});

test('the status script knows provider fields and repository-free types', async () => {
  const js = await read('assets/js/status-page.js');
  for (const field of ['host', 'job', 'server']) {
    assert.match(js, new RegExp(`'${field}'`), `status-page.js must handle ${field}`);
  }
  for (const type of ['service', 'package', 'uptime', 'jenkins-build', 'nuget-version', 'discord-online']) {
    assert.match(js, new RegExp(`'${type}'`), `status-page.js must treat ${type} as repository-free`);
  }
});
test('the status configurator labels and validates repository-free providers', async () => {
  const js = await read('assets/js/status-validation.js');
  for (const type of ['jenkins-build', 'nuget-version', 'discord-online']) {
    assert.match(js, new RegExp(`'${type}'`));
  }
  assert.match(js, /public https Jenkins job URL/);
  assert.match(js, /numeric Discord server ID/);
});
test('every status type has a provider-appropriate target label', async () => {
  const { targetLabels } = await import('../assets/js/status-labels.js');
  assert.deepEqual(targetLabels('build'), { owner: 'GitHub owner', repo: 'Repository' });
  assert.deepEqual(targetLabels('gitlab-release'), { owner: 'GitLab namespace', repo: 'Project' });
  assert.deepEqual(targetLabels('gitlab-issues'), { owner: 'GitLab namespace', repo: 'Project' });
  assert.deepEqual(targetLabels('gitea-release', 'gitea.com'), { owner: 'Gitea owner', repo: 'Repository' });
  assert.deepEqual(targetLabels('gitea-release', 'codeberg.org'), { owner: 'Codeberg owner', repo: 'Repository' });
  assert.deepEqual(targetLabels('circleci-build'), { owner: 'GitHub owner', repo: 'Repository' });
  for (const entry of STATUS_CATALOG) {
    const labels = targetLabels(entry.type, entry.defaults?.host);
    assert.ok(labels.owner && labels.repo, `${entry.type} needs both labels`);
  }
  for (const type of ['gitlab-release', 'gitlab-issues', 'gitea-release']) {
    assert.doesNotMatch(targetLabels(type, 'gitea.com').owner, /GitHub/, `${type} must not claim GitHub ownership`);
  }
});

test('the status type list is the native grouped select again', async () => {
  const html = await read('status.html');
  const js = await read('assets/js/status-page.js');
  const css = await read('assets/css/style.css');
  assert.match(html, /<label for="type">Status type<\/label>/);
  assert.match(html, /<select id="type"><\/select>/);
  assert.match(html, /id="owner-label"/);
  assert.match(html, /id="repo-label"/);
  assert.match(js, /targetLabels/);
  assert.match(js, /optgroup/);
  assert.doesNotMatch(html, /type-picker/);
  assert.doesNotMatch(css, /\.type-picker/);
});
test('the native select holds every option so deep links select the right type', async () => {
  const js = await read('assets/js/status-page.js');
  assert.match(js, /new Option\(label, type\)/);
  assert.match(js, /\$\('type'\)\.append\(group\)/);
});
test('the status page script is versioned so browsers fetch the fixed controller', async () => {
  const html = await read('status.html');
  const js = await read('assets/js/status-page.js');
  assert.match(html, /status-page\.js\?v=\d{8}/);
  assert.match(js, /options\[0\]\.value/);
});

test('catalog badge editor posts a normalized badge only in Composer mode and retains the handoff URL', async () => {
  const html = await read('configurator.html');
  const js = await read('assets/js/configurator.js');

  assert.match(html, /<button[^>]*id="composer-apply"[^>]*hidden[^>]*>Use this badge<\/button>/);
  assert.match(js, /composerMode/);
  assert.match(js, /composerApply\.hidden\s*=\s*!composerMode\s*\|\|\s*mode\s*!==\s*'badge'/);
  assert.match(js, /type:\s*'tuile:composer:apply'/);
  assert.match(js, /kind:\s*'configured-badge'/);
  assert.match(js, /value:\s*normalizeBadge\(current\)/);
  assert.match(js, /postMessage\([\s\S]{0,300}location\.origin/);
  assert.match(js, /searchParams\.get\('requestId'\)/);
  assert.match(js, /pageParams\.set\('composer',\s*'1'\)/);
});

test('Use this badge stays in a fixed Composer-only action bar', async () => {
  const css = await read('assets/css/style.css');

  assert.match(css, /html\.composer-embed #composer-apply-row:not\(\[hidden\]\)\s*\{[^}]*position:\s*fixed;[^}]*bottom:\s*0;[^}]*z-index:\s*80/s);
  assert.match(css, /html\.composer-embed #composer-apply\s*\{[^}]*min-height:\s*42px;[^}]*padding-inline:\s*20px/s);
  assert.match(css, /html\.composer-embed body\s*\{\s*padding-bottom:\s*68px;\s*\}/);
});

test('unchanged badge animation stays disabled when its saved config uses none', async () => {
  const js = await read('assets/js/configurator.js');
  assert.match(js, /const\s+animOn\s*=\s*normalizedAnim\s*!==\s*'none'/);
  assert.match(js, /setAttribute\('aria-pressed',\s*String\(animOn\)\)/);
  assert.match(js, /animation'\)\.disabled\s*=\s*!animOn/);
});

test('Composer apply validates shared status parameters before posting them', async () => {
  const js = await read('assets/js/status-page.js');
  const bridge = await read('assets/js/composer-bridge.js');
  assert.match(js, /validateStatusParams\(params\)/);
  assert.match(js, /composerApply\.disabled\s*=\s*!composerMode\s*\|\|\s*Boolean\(error\)/);
  assert.match(bridge, /validateStatusParams\(statusParams\)/);
});

test('catalog editor keeps its standalone chrome and enters compact mode only for Composer query URLs', async () => {
  const html = await read('configurator.html');
  const js = await read('assets/js/configurator.js');
  const css = await read('assets/css/style.css');

  assert.match(html, /params\.get\('composer'\)\s*===\s*'1'[\s\S]{0,160}window\.parent\s*!==\s*window/);
  assert.match(js, /window\.parent\s*!==\s*window/);
  assert.match(html, /classList\.add\('composer-embed'\)/);
  assert.match(html, /id="composer-apply-row" hidden/);
  assert.match(css, /\[hidden\]\s*\{\s*display:\s*none\s*!important/);
  assert.match(css, /html\.composer-embed main\.container\s*\{/);
  assert.match(css, /html\.composer-embed \.config-layout/);
  assert.doesNotMatch(css, /\.config-layout\s*\{[^}]*display:\s*none/);
});

test('status apply action row and compact mode require an actual iframe handoff', async () => {
  const html = await read('status.html');
  const js = await read('assets/js/status-page.js');
  assert.match(html, /params\.get\('composer'\)\s*===\s*'1'[\s\S]{0,160}window\.parent\s*!==\s*window/);
  assert.match(html, /id="composer-apply-row" hidden/);
  assert.match(js, /composerApplyRow\.hidden\s*=\s*!composerMode/);
});

test('the Gitea host field is free text with two suggested instances', async () => {
  const html = await read('status.html');
  const js = await read('assets/js/status-page.js');
  assert.match(html, /<input id="host"[^>]*list="gitea-hosts"/);
  const datalist = html.match(/<datalist id="gitea-hosts">([\s\S]*?)<\/datalist>/)?.[1] || '';
  assert.match(datalist, /gitea\.com/);
  assert.match(datalist, /codeberg\.org/);
  assert.doesNotMatch(datalist, /git\.gay/);
  assert.match(js, /normalizeGiteaHost/);
});
