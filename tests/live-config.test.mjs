import test from 'node:test';
import assert from 'node:assert/strict';
import {
  liveConfig, fontFamily, palette, speedSeconds, animationClass, animationCss
} from '../worker/src/live-config.js';

test('liveConfig validates the same options as the configurator', () => {
  const cfg = liveConfig(new URLSearchParams(
    'accent=%23123456&accent2=nope&font=mono&animation=pulse&speed=2.5'
    + '&title=Mon+projet&subtitle=Une+description&chips=CI,Tests&icon=star'
  ));
  assert.equal(cfg.accent, '#123456');
  assert.equal(cfg.accent2, '');
  assert.equal(cfg.font, 'mono');
  assert.equal(cfg.animation, 'pulse');
  assert.equal(cfg.speed, 2.5);
  assert.equal(cfg.title, 'Mon projet');
  assert.equal(cfg.subtitle, 'Une description');
  assert.deepEqual(cfg.chips, ['CI', 'Tests']);
  assert.equal(cfg.icon, 'star');
});

test('liveConfig rejects invalid values gracefully', () => {
  const cfg = liveConfig(new URLSearchParams('accent=red&font=wingdings&animation=evil&speed=99&icon=nope'));
  assert.equal(cfg.accent, '');
  assert.equal(cfg.font, 'sans');
  assert.equal(cfg.animation, 'none');
  assert.equal(cfg.speed, 4);
  assert.equal(cfg.icon, '');
});

test('palette, fonts and animation helpers apply overrides', () => {
  const base = { accent: '#e08a63', accent2: '#f3bd75', text: '#fff' };
  const cfg = liveConfig(new URLSearchParams('accent=%2300ff00&font=serif&animation=blink&speed=2'));
  assert.equal(palette(base, cfg).accent, '#00ff00');
  assert.match(fontFamily('serif'), /Georgia/);
  assert.equal(speedSeconds(cfg, 2), 1);
  assert.match(animationClass('u', cfg), /u-blink u-anim/);
  assert.equal(animationClass('u', liveConfig(new URLSearchParams())), '');
});

test('animationCss renders the unified live effects as continuous loops', () => {
  const orbit = animationCss('g1', liveConfig(new URLSearchParams('animation=orbit')));
  assert.ok(orbit.some((rule) => rule.includes('@keyframes g1-orbit') && rule.includes('rotate(360deg)')));
  assert.ok(orbit.some((rule) => rule.includes('.g1-orbit') && rule.includes('transform-box:fill-box')));

  const wobble = animationCss('g1', liveConfig(new URLSearchParams('animation=wobble')));
  assert.ok(wobble.some((rule) => rule.includes('@keyframes g1-wobble') && rule.includes('rotate(-4deg)') && rule.includes('rotate(4deg)')));

  const spin = animationCss('g1', liveConfig(new URLSearchParams('animation=spin')));
  assert.ok(spin.some((rule) => rule.includes('@keyframes g1-spin') && rule.includes('rotate(360deg)')));
  assert.ok(spin.some((rule) => rule.includes('.g1-spin') && rule.includes('linear infinite')));
});

test('liveConfig normalizes scan to shimmer and accepts every unified name', () => {
  assert.equal(liveConfig(new URLSearchParams('animation=scan')).animation, 'shimmer');
  for (const name of ['none', 'pulse', 'blink', 'shimmer', 'float', 'trace', 'breath', 'orbit', 'wobble', 'spin']) {
    assert.equal(liveConfig(new URLSearchParams(`animation=${name}`)).animation, name);
  }
  assert.equal(liveConfig(new URLSearchParams('animation=unknown')).animation, 'none');
});

test('every accepted live animation emits its class, reduced-motion rule once', () => {
  for (const name of ['pulse', 'blink', 'shimmer', 'float', 'trace', 'breath', 'orbit', 'wobble', 'spin']) {
    const css = animationCss('g1', liveConfig(new URLSearchParams(`animation=${name}`)));
    assert.ok(css.some((rule) => rule.includes(`.g1-${name}{`)), `class for ${name}`);
    assert.equal(css.filter((rule) => rule.includes('prefers-reduced-motion')).length, 1);
  }
});
