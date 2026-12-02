import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

test('the tuile skill is valid and discoverable', async () => {
  const skill = await read('skills/tuile/SKILL.md');
  assert.match(skill, /^---\nname: tuile\ndescription: Use when /);
  assert.match(skill, /badges\/manifest\.json/);
  assert.match(skill, /configToHash\(normalizeConfig/);
  assert.match(skill, /workers\.dev\/stats/);
  assert.match(skill, /workers\.dev\/chart/);
  assert.match(skill, /prefers-color-scheme: light/);
  assert.match(skill, /data:/);
  for (const dir of ['.claude', '.agents', '.opencode']) {
    const link = await readFile(new URL(`${dir}/skills/tuile/SKILL.md`, root), 'utf8');
    assert.equal(link, skill, `${dir} discovery copy matches`);
  }
});

test('the landing page advertises the agent skill', async () => {
  const html = await read('index.html');
  assert.match(html, /id="agents"/);
  assert.match(html, /Agent ready/);
  assert.match(html, /skills\/tuile\/SKILL\.md/);
  assert.match(html, /npx skills add benoitpetit\/tuile/);
  assert.match(html, /class="agent-pill"/);
  const css = await read('assets/css/style.css');
  assert.match(css, /\.agent-pill/);
});

test('chart catalog examples are known to expose data', async () => {
  const js = await read('assets/js/charts-catalog.js');
  assert.doesNotMatch(js, /sindresorhus\/sindresorhus/);
  assert.match(js, /repo: 'ky'/);
});

test('an Agent ready badge exists in the AI catalog', async () => {
  const { BADGES } = await import('../assets/js/badges.js');
  assert.ok(BADGES.some((b) => b.label === 'Agent ready' && b.category === 'AI & Agents'));
});
