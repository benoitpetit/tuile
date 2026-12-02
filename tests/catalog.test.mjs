import test from 'node:test';
import assert from 'node:assert/strict';
import { BADGES, BADGE_CATEGORIES } from '../assets/js/badges.js';
import { PRESETS, CATEGORIES } from '../assets/js/presets.js';
import {
  ICONS, STYLE_IDS, ANIMATIONS, BADGE_STYLES, BADGE_ANIMATIONS,
  normalizeConfig, normalizeBadge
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
