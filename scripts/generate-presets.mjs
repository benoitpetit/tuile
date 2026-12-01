/**
 * Génère tous les SVG statiques du catalogue.
 * Les fichiers sont commités : GitHub Pages n'a besoin d'aucun serveur ni d'aucune action.
 *
 *   npm run presets
 */
import { mkdir, readdir, unlink, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderTile, renderBadge } from '../assets/js/tile-engine.js';

import { PRESETS } from '../assets/js/presets.js';
import { BADGES } from '../assets/js/badges.js';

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
await mkdir(badgeDir, { recursive: true });

const badgeManifest = [];
for (const badge of BADGES) {
  for (const theme of ['dark', 'light']) {
    const svg = renderBadge(badge.config, { theme });
    await writeFile(resolve(badgeDir, `${badge.id}-${theme}.svg`), svg, 'utf8');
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
}
await writeFile(resolve(badgeDir, 'manifest.json'), JSON.stringify(badgeManifest, null, 2) + '\n', 'utf8');
await clean(badgeDir, new Set(badgeManifest.flatMap((b) => [b.dark, b.light])));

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

console.log(`${badgeManifest.length} vignettes générées dans badges/`);
console.log(`${tileManifest.length} tuiles d'en-tête générées dans tiles/`);
