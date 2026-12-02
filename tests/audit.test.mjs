import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { BADGES, BADGE_CATEGORIES } from '../assets/js/badges.js';
import { PRESETS, CATEGORIES } from '../assets/js/presets.js';
import {
  ICONS, STYLE_IDS, normalizeConfig, normalizeBadge
} from '../assets/js/tile-engine.js';
import { BRAND_ICONS } from '../assets/js/brand-icons.js';
import { renderStatsSpark } from '../worker/src/stats.js';
import { renderChart, CHART_TYPES } from '../worker/src/charts.js';

const root = new URL('../', import.meta.url);
const hasIcon = (icon) => icon === 'none' || !!ICONS[icon] || !!BRAND_ICONS[icon];

test('every catalog entry has both dark and light files, with no orphans', async () => {
  const badgeFiles = new Set((await readdir(new URL('badges/', root))).filter((f) => f.endsWith('.svg')));
  const tileFiles = new Set((await readdir(new URL('tiles/', root))).filter((f) => f.endsWith('.svg')));
  const expectedBadges = BADGES.flatMap((b) => [`${b.id}-dark.svg`, `${b.id}-light.svg`]);
  const expectedTiles = PRESETS.flatMap((p) => [`${p.id}-dark.svg`, `${p.id}-light.svg`]);
  assert.equal(new Set(expectedBadges).size, expectedBadges.length, 'badge ids are unique');
  assert.equal(new Set(expectedTiles).size, expectedTiles.length, 'preset ids are unique');
  for (const file of expectedBadges) assert.ok(badgeFiles.has(file), `missing badges/${file}`);
  for (const file of expectedTiles) assert.ok(tileFiles.has(file), `missing tiles/${file}`);
  assert.equal(badgeFiles.size, expectedBadges.length, 'no orphan badge SVG');
  assert.equal(tileFiles.size, expectedTiles.length, 'no orphan tile SVG');
});

test('all icons, styles and animations resolve', () => {
  for (const badge of BADGES) {
    assert.ok(hasIcon(badge.config.icon), `badge icon ${badge.config.icon}`);
    assert.ok(['chip', 'soft', 'outline', 'flat'].includes(badge.config.style));
    assert.ok(normalizeBadge(badge.config).animation);
  }
  for (const preset of PRESETS) {
    assert.ok(hasIcon(preset.config.icon), `tile icon ${preset.config.icon}`);
    assert.ok(STYLE_IDS.includes(preset.config.style));
    assert.ok(normalizeConfig(preset.config).animation);
  }
});

test('categories are populated and documented counts match', async () => {
  for (const category of BADGE_CATEGORIES.filter((c) => c !== 'All')) {
    assert.ok(BADGES.filter((b) => b.category === category).length >= 7, `badge category ${category}`);
  }
  for (const category of CATEGORIES.filter((c) => c !== 'All')) {
    assert.ok(PRESETS.filter((p) => p.category === category).length >= 8, `tile category ${category}`);
  }
  const readme = await readFile(new URL('README.md', root), 'utf8');
  assert.match(readme, new RegExp(`- ${BADGES.length} badges`));
  assert.match(readme, new RegExp(`- ${PRESETS.length} header tiles`));
});

test('new live shapes are registered and render', () => {
  const stats = {
    login: 'benoitpetit', name: 'Benoit', bio: 'Developer',
    followers: 12, repos: 3, stars: 42, forks: 1, gists: 2
  };
  const spark = renderStatsSpark(stats, 'dark');
  assert.match(spark, /width="960" height="100"/);
  assert.match(spark, /@benoitpetit/);
  const waterfall = renderChart('top-repos', {
    title: 'Top repos', subtitle: '', labels: ['a', 'b', 'c'], values: [5, 3, 1]
  }, 'dark', { style: 'waterfall' });
  assert.match(waterfall, /GITHUB \/ WATERFALL/);
  assert.ok(CHART_TYPES.includes('top-repos'));
});
