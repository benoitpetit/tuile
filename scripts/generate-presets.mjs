/**
 * Génère tous les SVG statiques du catalogue.
 * Les fichiers sont commités : GitHub Pages n'a besoin d'aucun serveur ni d'aucune action.
 *
 *   npm run presets
 */
import { mkdir, readdir, unlink, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderTile, renderBadge, BADGE_STYLES } from '../assets/js/tile-engine.js';

import { PRESETS } from '../assets/js/presets.js';
import { BADGES, badgeVariantId } from '../assets/js/badges.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

async function clean(dir, expected) {
  for (const file of await readdir(dir)) {
    if (file.endsWith('.svg') && !expected.has(file)) {
      await unlink(resolve(dir, file));
    }
  }
}

/* ---------- Vignettes techniques ---------- */
const badgeDir = resolve(root, 'badges');
const badgeStylesDir = resolve(badgeDir, 'styles');
await mkdir(badgeDir, { recursive: true });
await mkdir(badgeStylesDir, { recursive: true });

const badgeManifest = [];
const badgeVariants = {};
const styleSvgFiles = new Set();

// Plusieurs badges partagent le même libellé (C++, Patreon...). Les variantes
// doivent rester uniques : on ajoute le style par défaut en cas de collision.
const candidateVariantPaths = new Map();
for (const badge of BADGES) {
  for (const style of BADGE_STYLES) {
    if (style === badge.config.style) continue;
    const id = badgeVariantId(badge, style);
    for (const theme of ['dark', 'light']) {
      const file = `${id}-${theme}.svg`;
      candidateVariantPaths.set(file, (candidateVariantPaths.get(file) || 0) + 1);
    }
  }
}

for (const badge of BADGES) {
  const styles = {};
  for (const style of BADGE_STYLES) {
    const config = { ...badge.config, style };
    const isDefault = style === badge.config.style;
    const baseVariantId = badgeVariantId(badge, style);
    const collides = ['dark', 'light'].some((theme) => (candidateVariantPaths.get(`${baseVariantId}-${theme}.svg`) || 0) > 1);
    const id = isDefault ? badge.id : (collides ? `${badge.id}-${style}` : baseVariantId);
    const dir = isDefault ? badgeDir : badgeStylesDir;
    const darkFile = `${id}-dark.svg`;
    const lightFile = `${id}-light.svg`;
    for (const theme of ['dark', 'light']) {
      const svg = renderBadge(config, { theme });
      await writeFile(resolve(dir, `${id}-${theme}.svg`), svg, 'utf8');
      if (!isDefault) styleSvgFiles.add(`${id}-${theme}.svg`);
    }
    styles[style] = {
      dark: isDefault ? darkFile : `styles/${darkFile}`,
      light: isDefault ? lightFile : `styles/${lightFile}`
    };
  }
  badgeManifest.push({
    id: badge.id,
    name: badge.label,
    category: badge.category,
    kind: 'badge',
    description: `${badge.config.style} · ${badge.config.icon}`,
    dark: `${badge.id}-dark.svg`,
    light: `${badge.id}-light.svg`,
    config: badge.config
  });
  badgeVariants[badge.id] = {
    config: {
      label: badge.config.label,
      icon: badge.config.icon,
      accent: badge.config.accent,
      animation: badge.config.animation
    },
    styles
  };
}
await writeFile(resolve(badgeDir, 'manifest.json'), JSON.stringify(badgeManifest, null, 2) + '\n', 'utf8');
await clean(badgeDir, new Set(badgeManifest.flatMap((b) => [b.dark, b.light])));
await clean(badgeStylesDir, styleSvgFiles);
await writeFile(
  resolve(root, 'assets/js/badge-variants.js'),
  '/* Généré par scripts/generate-presets.mjs — ne pas éditer. */\n' +
  'export const BADGE_VARIANTS = ' + JSON.stringify(badgeVariants, null, 2) + ';\n',
  'utf8'
);

/* ---------- Tuiles d'en-tête ---------- */
const tileDir = resolve(root, 'tiles');
await mkdir(tileDir, { recursive: true });

const tileManifest = [];
for (const preset of PRESETS) {
  for (const theme of ['dark', 'light']) {
    const svg = renderTile(preset.config, { theme });
    await writeFile(resolve(tileDir, `${preset.id}-${theme}.svg`), svg, 'utf8');
  }
  tileManifest.push({
    id: preset.id,
    name: preset.name,
    category: preset.category,
    kind: 'tile',
    description: preset.description,
    tags: preset.tags,
    dark: `${preset.id}-dark.svg`,
    light: `${preset.id}-light.svg`,
    width: preset.config.width || 880,
    height: preset.config.height || 180,
    config: preset.config
  });
}
await writeFile(resolve(tileDir, 'manifest.json'), JSON.stringify(tileManifest, null, 2) + '\n', 'utf8');
await clean(tileDir, new Set(tileManifest.flatMap((p) => [p.dark, p.light])));

console.log(`${badgeManifest.length} badges × ${BADGE_STYLES.length} styles = ${badgeManifest.length * BADGE_STYLES.length} configurations (${badgeManifest.length * BADGE_STYLES.length * 2} fichiers SVG) dans badges/ + badges/styles/`);
console.log(`${tileManifest.length} tuiles d'en-tête générées dans tiles/`);
