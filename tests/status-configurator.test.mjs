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