import test from 'node:test';
import assert from 'node:assert/strict';
import { renderTile, ANIMATIONS, STYLE_IDS, STYLE_ANIMATIONS } from '../assets/js/tile-engine.js';

const motionAnimations = ANIMATIONS.filter((a) => a !== 'none');
// Le style orbit anime son emblème natif avec la clé `spin` (conservée à l'identique).
const KEYFRAME_NAME = { orbit: 'orbit|spin' };
const ICON_WRAPPED = ['pulse', 'float', 'blink'];

const carrierClass = (name) => new RegExp('class="[^"]*-(' + name + ') [^"]*-anim"');

test('every style × animation combination produces continuous motion', () => {
  for (const style of STYLE_IDS) {
    for (const animation of motionAnimations) {
      const svg = renderTile({ style, animation, title: 'T' });
      const label = `${style} × ${animation}`;
      const name = KEYFRAME_NAME[animation] || animation;
      assert.match(svg, new RegExp('-(' + name + ')[- ]'), `${label}: no keyframe or class`);
      assert.match(svg, carrierClass(name), `${label}: no element carries the animation class`);
      assert.match(svg, /animation:/, `${label}: no animation rule`);
      assert.match(svg, /prefers-reduced-motion/, `${label}: reduced-motion rule missing`);
    }
  }
});

test('icon-less tiles carry the motion on a visible fallback element', () => {
  for (const style of STYLE_IDS) {
    for (const animation of motionAnimations) {
      const svg = renderTile({ style, animation, icon: 'none', title: 'T' });
      const label = `${style} × ${animation} without icon`;
      const name = KEYFRAME_NAME[animation] || animation;
      assert.match(svg, /animation:/, `${label}: no animation rule`);
      assert.match(svg, carrierClass(name), `${label}: no element carries the animation class`);
      if (ICON_WRAPPED.includes(animation) && !STYLE_ANIMATIONS[style].includes(animation)) {
        assert.match(svg, new RegExp('<circle cx="900" cy="100" r="5" fill="[^"]+" class="[^"]*-' + animation + ' '),
          `${label}: fallback circle missing`);
      }
      if (animation === 'orbit' && !STYLE_ANIMATIONS[style].includes('orbit')) {
        assert.match(svg, /<g transform="translate\(900 100\)"><g class="[^"]*-orbit /,
          `${label}: satellites not anchored on the fallback position`);
      }
    }
  }
});

test('generic pulse, float and blink wrap the icon group in the carrier class', () => {
  for (const style of STYLE_IDS) {
    for (const animation of ICON_WRAPPED) {
      if (STYLE_ANIMATIONS[style].includes(animation)) continue;
      const svg = renderTile({ style, animation, icon: 'rocket', title: 'T' });
      // Le style orbit ne dessine aucune icône : son effet passe par la pastille de repli.
      const carrier = style === 'orbit'
        ? new RegExp('<circle cx="900" cy="100" r="5" fill="[^"]+" class="[^"]*-' + animation + ' ')
        : new RegExp('<g class="[^"]*-' + animation + ' [^"]*-anim"><g transform="translate');
      assert.match(svg, carrier, `${style} × ${animation} with icon: carrier element missing`);
    }
  }
});

test('animations native to a style are listed in STYLE_ANIMATIONS', () => {
  assert.deepEqual(Object.keys(STYLE_ANIMATIONS).sort(), [...STYLE_IDS].sort());
  assert.deepEqual(STYLE_ANIMATIONS.solstice, ['shimmer', 'float']);
  assert.deepEqual(STYLE_ANIMATIONS.trace, ['trace']);
});

test('no animation is rendered when animation is none', () => {
  for (const style of STYLE_IDS) {
    const svg = renderTile({ style, animation: 'none', title: 'T' });
    assert.doesNotMatch(svg, /@keyframes/, `${style}: keyframes present with animation none`);
  }
});

test('generic orbit attaches satellites to the icon position', () => {
  const svg = renderTile({ style: 'paper', animation: 'orbit', icon: 'rocket', title: 'T' });
  assert.match(svg, /@keyframes t\w+-orbit\{from\{transform:rotate\(0deg\)\}to\{transform:rotate\(360deg\)\}\}/);
  assert.match(svg, /transform="translate\(\d+(\.\d+)? \d+(\.\d+)?\)"><g class="t\w+-orbit t\w+-anim">/);
});

test('generic shimmer and scan use unique gradient ids', () => {
  const svg = renderTile({ style: 'stack', animation: 'shimmer', title: 'T' });
  assert.match(svg, /<linearGradient id="t\w+-gshine"/);
  assert.doesNotMatch(renderTile({ style: 'solstice', animation: 'shimmer' }), /-gshine/);
});
