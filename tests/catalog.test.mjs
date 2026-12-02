import test from 'node:test';
import assert from 'node:assert/strict';
import { BADGES, BADGE_CATEGORIES } from '../assets/js/badges.js';
import { PRESETS, CATEGORIES } from '../assets/js/presets.js';
import {
  ICONS, STYLE_IDS, ANIMATIONS, BADGE_STYLES, BADGE_ANIMATIONS,
  normalizeConfig, normalizeBadge, renderTile, renderBadge
} from '../assets/js/tile-engine.js';
import { BRAND_ICONS } from '../assets/js/brand-icons.js';

const hasIcon = (icon) => icon === 'none' || !!ICONS[icon] || !!BRAND_ICONS[icon];

test('every catalog entry resolves its icon, style and animation', () => {
  for (const preset of PRESETS) {
    assert.ok(STYLE_IDS.includes(preset.config.style), `tile style ${preset.config.style}`);
    assert.ok(ANIMATIONS.includes(normalizeConfig(preset.config).animation));
    assert.ok(hasIcon(preset.config.icon), `tile icon ${preset.config.icon}`);
  }
  for (const badge of BADGES) {
    assert.ok(BADGE_STYLES.includes(badge.config.style), `badge style ${badge.config.style}`);
    assert.ok(BADGE_ANIMATIONS.includes(normalizeBadge(badge.config).animation));
    assert.ok(hasIcon(badge.config.icon), `badge icon ${badge.config.icon}`);
  }
});

test('prototype keys in style and animation resolve to safe defaults', () => {
  assert.equal(normalizeBadge({ style: 'constructor' }).style, 'chip');
  assert.equal(normalizeConfig({ style: 'toString' }).style, 'solstice');
  assert.equal(normalizeConfig({ style: 'papier' }).style, 'paper');

  const badge = renderBadge({ style: 'constructor', animation: 'constructor' });
  assert.ok(badge.startsWith('<svg'));
  const tile = renderTile({ style: 'toString' });
  assert.ok(tile.startsWith('<svg'));
});

test('badge catalog uses the canonical breath animation, never the shimmer alias', () => {
  assert.equal(BADGES.filter((b) => b.config.animation === 'shimmer').length, 0);
  assert.ok(BADGES.some((b) => b.config.animation === 'breath'));
});

test('new language, framework, tool and AI badges are present', () => {
  const labels = (category) => BADGES.filter((b) => b.category === category).map((b) => b.label);
  for (const label of ['C', 'Haskell', 'Julia', 'R', 'Nim', 'Perl', 'Erlang', 'F#', 'Crystal', 'Solidity']) {
    assert.ok(labels('Languages').includes(label), `missing ${label} language badge`);
  }
  for (const label of ['Laravel', 'Rails', 'Flutter', '.NET', 'htmx']) {
    assert.ok(labels('Frameworks').includes(label), `missing ${label} framework badge`);
  }
  for (const label of ['Cloudflare', 'Jenkins', 'CircleCI', 'Helm', 'Ansible', 'Neovim', 'Obsidian']) {
    assert.ok(labels('Tools').includes(label), `missing ${label} tool badge`);
  }
  for (const label of ['vLLM', 'Qwen', 'Perplexity', 'OpenRouter', 'Pydantic AI']) {
    assert.ok(labels('AI & Agents').includes(label), `missing ${label} AI badge`);
  }
  for (const label of ['Deploys', 'Lighthouse', 'Issues closed', 'Packages']) {
    assert.ok(labels('Stats').includes(label), `missing ${label} stats badge`);
  }
  for (const label of ['Python', 'JavaScript', 'C++', 'Ruby', 'PHP', 'Node.js', 'Kubernetes', 'Terraform', 'Vite', 'Gemini']) {
    const entry = BADGES.find((b) => b.category === 'Static' && b.label === label);
    assert.ok(entry, `missing static ${label} badge`);
    assert.equal(entry.config.style, 'chip');
    assert.equal(entry.config.animation, 'none');
  }
});

test('new Stats category and technical badges are present', () => {
  assert.ok(BADGE_CATEGORIES.includes('Stats'));
  assert.ok(CATEGORIES.includes('AI & Agents'));
  const stats = BADGES.filter((b) => b.category === 'Stats');
  assert.ok(stats.length >= 11);
  for (const label of [
    'GitHub stars', 'Forks', 'Followers', 'Contributors', 'Live stats',
    'Stars today', 'Star growth', 'Watchers', 'Merged PRs', 'Uptime',
    'Code size', 'Response time', 'Total stars'
  ]) {
    assert.ok(stats.some((b) => b.label === label), `missing ${label} badge`);
  }
  for (const label of ['API uptime', 'Page views', 'Bundle size', 'Error rate', 'Trending', 'Data']) {
    assert.ok(stats.some((b) => b.label === label), `missing ${label} badge`);
  }
  assert.ok(stats.length >= 30);
  const data = PRESETS.filter((p) => p.category === 'Data');
  assert.ok(data.length >= 8);
  assert.ok(data.some((p) => p.config.style === 'metrics'));
  assert.ok(data.some((p) => p.config.style === 'status'));
  for (const label of ['Deno', 'Vitest', 'Biome', 'OpenTelemetry', 'WebAssembly', 'Kafka']) {
    assert.ok(BADGES.some((b) => b.label === label), `missing ${label} badge`);
  }
});

test('social collection is registered in badges and tiles', () => {
  assert.ok(BADGE_CATEGORIES.includes('Social'));
  assert.ok(CATEGORIES.includes('Social'));
  const socialBadges = BADGES.filter((b) => b.category === 'Social');
  const socialTiles = PRESETS.filter((p) => p.category === 'Social');
  assert.ok(socialBadges.length >= 12, `social badges: ${socialBadges.length}`);
  assert.ok(socialTiles.length >= 6, `social tiles: ${socialTiles.length}`);
  for (const label of ['X', 'Mastodon', 'Bluesky', 'TikTok', 'YouTube']) {
    assert.ok(socialBadges.some((b) => b.label === label), `missing ${label} social badge`);
  }
  for (const badge of socialBadges) {
    assert.ok(BRAND_ICONS[badge.config.icon], `social badge ${badge.label} uses a brand logo`);
  }
  assert.ok(!BADGES.some((b) => b.label === 'LinkedIn'), 'LinkedIn is not in the catalog');
});

test('donations collection is registered in badges and tiles', () => {
  assert.ok(BADGE_CATEGORIES.includes('Donations'));
  assert.ok(CATEGORIES.includes('Donations'));
  const donationBadges = BADGES.filter((b) => b.category === 'Donations');
  const donationTiles = PRESETS.filter((p) => p.category === 'Donations');
  assert.ok(donationBadges.length >= 12, `donation badges: ${donationBadges.length}`);
  assert.ok(donationTiles.length >= 4, `donation tiles: ${donationTiles.length}`);
  for (const label of ['PayPal', 'Liberapay', 'Open Collective', 'Ko-fi', 'Bitcoin']) {
    assert.ok(donationBadges.some((b) => b.label === label), `missing ${label} donation badge`);
  }
  for (const badge of donationBadges) {
    assert.ok(hasIcon(badge.config.icon), `donation icon ${badge.config.icon}`);
  }
  assert.ok(!BADGES.some((b) => b.label === 'CB'), 'CB is not in simple-icons');
});

test('spark and heatmap styles, five palettes and balance presets are registered', async () => {
  const { STYLE_LABELS, PALETTES } = await import('../assets/js/presets.js');
  assert.ok(STYLE_IDS.includes('spark'));
  assert.ok(STYLE_IDS.includes('heatmap'));
  assert.equal(STYLE_LABELS.spark, 'Sparkline panel');
  assert.equal(STYLE_LABELS.heatmap, 'Contribution grid');
  assert.deepEqual(PALETTES.teal, ['#0d9488', '#5eead4']);
  assert.deepEqual(PALETTES.cyan, ['#0891b2', '#67e8f9']);
  assert.deepEqual(PALETTES.lime, ['#65a30d', '#bef264']);
  assert.deepEqual(PALETTES.fuchsia, ['#c026d3', '#f0abfc']);
  assert.deepEqual(PALETTES.stone, ['#57534e', '#d6d3d1']);
  assert.equal(PRESETS.filter((p) => p.config.style === 'spark').length, 2);
  assert.equal(PRESETS.filter((p) => p.config.style === 'heatmap').length, 2);
  assert.ok(PRESETS.some((p) => p.config.title === 'Star this repo'));
  assert.ok(!PRESETS.some((p) => p.config.title === 'Star ce repo'));
});
