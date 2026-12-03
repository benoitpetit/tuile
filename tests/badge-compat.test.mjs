import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeBadge, renderBadge, badgeConfigToHash, hashToBadgeConfig
} from '../assets/js/tile-engine.js';

/** Contraste WCAG, pour vérifier le résultat rendu et pas seulement la config. */
const luminance = (hex) => {
  const h = hex.replace('#', '');
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4))
    .reduce((acc, v, i) => acc + v * [.2126, .7152, .0722][i], 0);
};
const contrast = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + .05) / (lo + .05);
};

test('shields and legacy style aliases resolve to canonical badge finishes', () => {
  const aliases = {
    flat: 'flat', 'flat-square': 'flat', plastic: 'soft',
    'for-the-badge': 'chip', social: 'outline',
    glass: 'chip', terminal: 'chip', neon: 'outline', gradient: 'flat'
  };
  for (const [alias, canonical] of Object.entries(aliases)) {
    assert.equal(normalizeBadge({ style: alias }).style, canonical, alias);
    assert.ok(renderBadge({ style: alias }).startsWith('<svg'), alias);
  }
  for (const style of ['chip', 'soft', 'outline', 'flat']) {
    assert.equal(normalizeBadge({ style }).style, style);
  }
});

test('the shields flat alias keeps the flat finish, not chip', () => {
  const svg = renderBadge({ style: 'flat', accent: '#3178c6' });
  assert.match(svg, /<rect width="\d+" height="34" fill="#3178c6"\/>/);
});

test('for-the-badge uppercases label and message in title and text', () => {
  const cfg = normalizeBadge({ style: 'for-the-badge' });
  assert.equal(cfg.style, 'chip');
  assert.equal(cfg.uppercase, true);
  const svg = renderBadge({ label: 'build', message: 'passing', style: 'for-the-badge' });
  assert.match(svg, /<title[^>]*>BUILD: PASSING<\/title>/);
  assert.match(svg, />BUILD<\/text>/);
  assert.match(svg, />PASSING<\/text>/);
  const regular = renderBadge({ label: 'build', message: 'passing', style: 'chip' });
  assert.match(regular, />build<\/text>/);
});

test('for-the-badge survives a shared-config hash round trip', () => {
  const hash = badgeConfigToHash({ label: 'build', message: 'passing', style: 'for-the-badge' });
  const cfg = hashToBadgeConfig(hash);
  assert.equal(cfg.uppercase, true);
  assert.match(renderBadge(cfg), />BUILD<\/text>/);
  assert.match(renderBadge(cfg), />PASSING<\/text>/);
});

test('labelColor paints the left segment up to the message and keeps text readable', () => {
  const svg = renderBadge({ label: 'build', message: 'passing', labelColor: '#111213' });
  const rect = svg.match(/<rect x="0" width="([\d.]+)" height="34" fill="#111213"\/>/);
  assert.ok(rect, 'left label background uses labelColor');
  const W = Number(svg.match(/width="(\d+)" height="34" viewBox/)[1]);
  assert.ok(Number(rect[1]) < W, 'label background stops before the message end');
  const text = svg.match(/fill="(#[0-9a-f]{6})">build<\/text>/);
  assert.ok(text, 'label text is rendered');
  assert.ok(contrast(text[1], '#111213') >= 4.5, 'label text contrasts its background');
  assert.match(svg, />passing<\/text>/, 'message segment is untouched');
});

test('labelColor fills the whole badge when there is no message', () => {
  const svg = renderBadge({ label: 'build', labelColor: '#ffffff' });
  const W = Number(svg.match(/width="(\d+)" height="34" viewBox/)[1]);
  assert.match(svg, new RegExp(`<rect x="0" width="${W}" height="34" fill="#ffffff"/>`));
  const text = svg.match(/fill="(#[0-9a-f]{6})">build<\/text>/);
  assert.ok(text);
  assert.ok(contrast(text[1], '#ffffff') >= 4.5);
});

test('logoColor colors brand icons (fill) and generic icons (stroke) with contrast', () => {
  const brand = renderBadge({ icon: 'typescript', logoColor: '#ef4444' });
  const brandIcon = brand.match(/<g transform="[^"]+" fill="(#[0-9a-f]{6})">/);
  assert.ok(brandIcon, 'brand logo uses a fill');
  assert.equal(brandIcon[1], '#ef4444');

  const generic = renderBadge({ icon: 'check', logoColor: '#ef4444' });
  const stroke = generic.match(/<g transform="[^"]+" fill="none" stroke="(#[0-9a-f]{6})" stroke-width="2"/);
  assert.ok(stroke, 'generic icon uses a stroke');
  assert.equal(stroke[1], '#ef4444');
  const pastille = generic.match(/<rect x="[\d.]+" y="[\d.]+" width="[\d.]+" height="[\d.]+" rx="[\d.]+" fill="(#[0-9a-f]{6})"\/>/);
  assert.ok(pastille, 'icon keeps its pastille');
  assert.ok(contrast(pastille[1], '#ef4444') >= 3, 'icon contrasts its pastille');
});

test('logoColor does not break badges without an icon', () => {
  const svg = renderBadge({ icon: 'none', label: 'hello', logoColor: 'green' });
  assert.ok(svg.startsWith('<svg'));
  assert.doesNotMatch(svg, /stroke-width="2"/);
  assert.doesNotMatch(svg, /<g transform="translate\(/);
});

test('shields named colors normalize for every badge color option', () => {
  const named = {
    green: '#22c55e', brightgreen: '#4ade80', red: '#ef4444', orange: '#f97316',
    yellow: '#eab308', blue: '#3b82f6', cyan: '#06b6d4', purple: '#8b5cf6',
    pink: '#ec4899', grey: '#6b7280', white: '#e5e7eb'
  };
  for (const [name, hex] of Object.entries(named)) {
    for (const option of ['labelColor', 'logoColor', 'messageColor', 'segmentColor', 'color']) {
      assert.equal(normalizeBadge({ [option]: name })[option], hex, `${option}=${name}`);
    }
  }
  assert.equal(normalizeBadge({ labelColor: 'not-a-color' }).labelColor, '');
  assert.equal(normalizeBadge({ logoColor: '#12ab' }).logoColor, '');
  assert.equal(normalizeBadge({ segmentColor: 'javascript:alert(1)' }).segmentColor, '');
});

test('named colors reach the rendered segment rectangles', () => {
  const svg = renderBadge({ label: 'build', message: 'passing', color: 'green', labelColor: 'blue' });
  assert.match(svg, /<rect x="0" width="[\d.]+" height="34" fill="#3b82f6"\/>/);
  assert.match(svg, /<rect x="[\d.]+" width="[\d.]+" height="34" fill="#22c55e"\/>/);
  const invalid = renderBadge({ label: 'build', message: 'passing', labelColor: 'nope' });
  assert.doesNotMatch(invalid, /fill="nope"/);
});

test('cacheSeconds stays an HTTP concern, not a badge engine option', () => {
  assert.equal(normalizeBadge({ cacheSeconds: 600 }).cacheSeconds, undefined);
});

test('badge rendering stays deterministic and keeps accessibility scaffolding', () => {
  for (const style of ['chip', 'soft', 'outline', 'flat']) {
    for (const animation of ['none', 'breath', 'pulse', 'trace', 'wobble', 'float', 'spin']) {
      const input = { label: 'build', message: 'passing', style, animation, accent: '#3178c6' };
      const svg = renderBadge(input);
      assert.equal(svg, renderBadge(input), `${style}/${animation} is deterministic`);
      assert.match(svg, /role="img"/);
      assert.match(svg, /<title[^>]*>build: passing<\/title>/);
      assert.match(svg, /@media\(prefers-reduced-motion:reduce\)/);
    }
  }
});
