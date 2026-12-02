import test from 'node:test';
import assert from 'node:assert/strict';
import {
  liveConfig, fontFamily, palette, speedSeconds, animationClass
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
