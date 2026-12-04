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
  const js = await read('assets/js/status-page.js');
  for (const type of ['jenkins-build', 'nuget-version', 'discord-online']) {
    assert.match(js, new RegExp(`entry.type === '${type}'`));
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