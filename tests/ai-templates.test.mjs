import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STYLE_IDS, ANIMATIONS, BADGE_STYLES, BADGE_ANIMATIONS, ICONS, renderTile
} from '../assets/js/tile-engine.js';
import { PRESETS, CATEGORIES, STYLE_LABELS } from '../assets/js/presets.js';
import { BADGES, BADGE_CATEGORIES } from '../assets/js/badges.js';
import { BRAND_ICONS } from '../assets/js/brand-icons.js';

test('the two new wide styles are registered in the engine', () => {
  assert.ok(STYLE_IDS.includes('agent'));
  assert.ok(STYLE_IDS.includes('metrics'));
});

test('agent tile renders a hub, links and tool nodes', () => {
  const svg = renderTile({
    style: 'agent', title: 'Agent', subtitle: 'Multi-tool runtime',
    chips: ['tools', 'memory', 'api'], animation: 'trace'
  });
  assert.match(svg, /AGENT \/ TOOLS/);
  assert.match(svg, />tools</);
  assert.match(svg, />memory</);
  assert.match(svg, />api</);
  assert.match(svg, /-trace/);
});

test('agent tile falls back to default tools when no chips are given', () => {
  const svg = renderTile({ style: 'agent', title: 'Agent', subtitle: '', chips: [] });
  assert.match(svg, />tools</);
  assert.match(svg, />memory</);
});

test('metrics tile renders the score and its label', () => {
  const svg = renderTile({
    style: 'metrics', title: 'Evals', subtitle: 'Benchmark score',
    progress: 92, animation: 'pulse', chips: []
  });
  assert.match(svg, /92%/);
  assert.match(svg, /SCORE/);
  assert.match(svg, /-pulse/);
});

const hasIcon = (icon) => icon === 'none' || !!ICONS[icon] || !!BRAND_ICONS[icon];

test('AI & Agents exists in both catalogs and the new styles are labelled', () => {
  assert.ok(CATEGORIES.includes('AI & Agents'));
  assert.ok(BADGE_CATEGORIES.includes('AI & Agents'));
  assert.ok(STYLE_LABELS.agent);
  assert.ok(STYLE_LABELS.metrics);
  assert.ok(PRESETS.some((p) => p.category === 'AI & Agents' && p.config.style === 'agent'));
  assert.ok(PRESETS.some((p) => p.category === 'AI & Agents' && p.config.style === 'metrics'));
});

test('every AI preset and badge resolves its style, animation and icon', () => {
  const presets = PRESETS.filter((p) => p.category === 'AI & Agents');
  assert.ok(presets.length >= 14);
  for (const preset of presets) {
    assert.ok(STYLE_IDS.includes(preset.config.style), `style ${preset.config.style}`);
    assert.ok(ANIMATIONS.includes(preset.config.animation), `animation ${preset.config.animation}`);
    assert.ok(hasIcon(preset.config.icon), `icon ${preset.config.icon}`);
  }

  const badges = BADGES.filter((b) => b.category === 'AI & Agents');
  assert.ok(badges.length >= 14);
  for (const badge of badges) {
    assert.ok(BADGE_STYLES.includes(badge.config.style), `badge style ${badge.config.style}`);
    assert.ok(BADGE_ANIMATIONS.includes(badge.config.animation), `badge animation ${badge.config.animation}`);
    assert.ok(hasIcon(badge.config.icon), `badge icon ${badge.config.icon}`);
  }
});

test('new styles still respect dark and light themes', () => {
  for (const style of ['agent', 'metrics']) {
    const dark = renderTile({ style, title: 'Test' }, { theme: 'dark' });
    const light = renderTile({ style, title: 'Test' }, { theme: 'light' });
    assert.notEqual(dark, light, `${style} has a light variant`);
    assert.match(light, /stroke="#d4d4ce"/);
  }
});
