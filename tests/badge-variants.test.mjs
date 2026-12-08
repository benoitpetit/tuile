import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { BADGES } from '../assets/js/badges.js';
import { BADGE_VARIANTS } from '../assets/js/badge-variants.js';
import { findStaticVariant } from '../assets/js/badge-variant.js';
import { renderBadge, BADGE_STYLES } from '../assets/js/tile-engine.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const badgesDir = resolve(root, 'badges');
const THEMES = ['dark', 'light'];

async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

test('every badge has four styles, both themes, and unique files', async () => {
  assert.equal(Object.keys(BADGE_VARIANTS).length, BADGES.length);
  const paths = new Set();
  for (const badge of BADGES) {
    const entry = BADGE_VARIANTS[badge.id];
    assert.ok(entry, `missing variants for ${badge.id}`);
    assert.deepEqual(Object.keys(entry.styles).sort(), [...BADGE_STYLES].sort());
    for (const style of BADGE_STYLES) {
      const files = entry.styles[style];
      for (const theme of THEMES) {
        const path = files[theme];
        assert.ok(!paths.has(path), `duplicate path ${path}`);
        paths.add(path);
        assert.ok(await exists(resolve(badgesDir, path)), `missing ${path}`);
      }
    }
  }
  assert.equal(paths.size, BADGES.length * BADGE_STYLES.length * THEMES.length);
  const styleFiles = (await readdir(resolve(badgesDir, 'styles'))).filter((f) => f.endsWith('.svg'));
  assert.equal(styleFiles.length, BADGES.length * 3 * 2);
});

test('variant SVGs match the badge engine for every style and theme', async () => {
  for (const badge of BADGES) {
    const entry = BADGE_VARIANTS[badge.id];
    for (const style of BADGE_STYLES) {
      for (const theme of THEMES) {
        const expected = renderBadge({ ...badge.config, style }, { theme });
        const actual = await readFile(resolve(badgesDir, entry.styles[style][theme]), 'utf8');
        assert.equal(actual, expected, `${badge.id}/${style}/${theme}`);
      }
    }
  }
});

test('findStaticVariant returns the matching built-in style without dynamic data', () => {
  const entry = BADGE_VARIANTS['typescript-chip'];
  const base = {
    ...entry.config,
    font: 'sans',
    message: '',
    speed: 1,
    customIcon: '',
    accent2: ''
  };

  const soft = findStaticVariant({ ...base, style: 'soft', theme: 'light' }, BADGE_VARIANTS);
  assert.equal(soft.style, 'soft');
  assert.equal(soft.dark, 'styles/typescript-soft-dark.svg');
  assert.equal(soft.light, 'styles/typescript-soft-light.svg');

  const flat = findStaticVariant({ ...base, style: 'flat' }, BADGE_VARIANTS);
  assert.equal(flat.dark, entry.styles.flat.dark);
  assert.equal(flat.light, entry.styles.flat.light);

  // Badge au libellé partagé : la variante doit rester unique.
  const cFlat = BADGE_VARIANTS['c-flat'];
  const cSoft = findStaticVariant({ ...cFlat.config, style: 'soft' }, BADGE_VARIANTS);
  assert.equal(cSoft.dark, cFlat.styles.soft.dark);
  assert.equal(cSoft.light, cFlat.styles.soft.light);
  assert.notEqual(cSoft.dark, 'styles/c-soft-dark.svg');
  assert.match(cSoft.dark, /c-flat-soft-/);
});

test('findStaticVariant falls back to the Worker as soon as data is dynamic', () => {
  const entry = BADGE_VARIANTS['typescript-chip'];
  const base = {
    ...entry.config,
    font: 'sans',
    message: '',
    speed: 1,
    customIcon: '',
    accent2: ''
  };

  for (const override of [
    { message: 'v1.2.3' },
    { font: 'mono' },
    { accent2: '#000000' },
    { surfaceTint: '#123456' },
    { labelColor: '#ffffff' },
    { speed: 2 },
    { customIcon: 'M0 0h24v24H0z' },
    { uppercase: true },
    { label: 'Not a badge' }
  ]) {
    assert.equal(findStaticVariant({ ...base, style: 'soft', ...override }, BADGE_VARIANTS), null, JSON.stringify(override));
  }

  // Un style inconnu est normalisé en `chip` par le moteur : la variante
  // statique par défaut reste valide.
  const unknownStyle = findStaticVariant({ ...base, style: 'unknown' }, BADGE_VARIANTS);
  assert.equal(unknownStyle.style, 'chip');
  assert.equal(unknownStyle.dark, entry.styles.chip.dark);
});