/**
 * Génère le badge de secours utilisé quand ?local=1 est ajouté sur un hôte
 * de production. Le fichier est statique et peut être servi par GitHub Pages.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderBadge } from '../assets/js/tile-engine.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, 'assets/fallback/local-mode-fallback.svg');

const svg = renderBadge({
  label: '?local=1',
  message: 'DYNAMIC DATA NEEDS WORKER',
  icon: 'warning',
  style: 'flat',
  accent: '#b45309',
  animation: 'none'
});

await mkdir(dirname(out), { recursive: true });
await writeFile(out, svg, 'utf8');
console.log(`Fallback badge written: ${out}`);