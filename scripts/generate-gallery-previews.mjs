/**
 * Génère les aperçus statiques des galeries stats, charts et status.
 * Les fichiers sont commités : la page d'accueil ne fait aucun appel au
 * Worker pour afficher les modèles, seulement pour les configurateurs.
 *
 *   npm run previews
 */
import { mkdir, readdir, unlink, writeFile } from 'node:fs/promises';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { renderChart } from '../worker/src/charts.js';
import {
  renderStatsTile, renderStatsCard, renderStatsCompact,
  renderStatsSpark, renderStatsBadge
} from '../worker/src/stats.js';
import { renderStatusBadge, statusState } from '../assets/js/status-design.js';
import { liveConfig } from '../worker/src/live-config.js';
import {
  CHART_MODELS, STATS_MODELS, STATUS_MODELS, STATS_FEATURE
} from '../assets/js/gallery-models.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const previewRoot = resolve(root, 'previews');

/* ---------- Données de démonstration (aucun appel réseau) ---------- */

const hash = (text) => {
  let value = 2166136261;
  for (const char of String(text)) {
    value ^= char.codePointAt(0);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
};

const rng = (seed) => {
  let state = seed >>> 0;
  return () => {
    state = Math.imul(state, 1664525) + 1013904223 >>> 0;
    return state / 4294967296;
  };
};

const shuffled = (list, random) => {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const REPO_POOL = ['tuile', 'atlas', 'bento', 'forge', 'pixel', 'orbit', 'relay', 'canvas'];
const LANGUAGE_POOL = ['TypeScript', 'CSS', 'HTML', 'JavaScript', 'JSON', 'SVG'];
const PEOPLE_POOL = ['alice', 'bob', 'chloe', 'david', 'emma', 'frank', 'grace', 'hector'];

function chartData(model) {
  const random = rng(hash(`${model.user}/${model.repo || ''}/${model.type}/${model.label}`));

  if (model.type === 'activity') {
    const values = Array.from({ length: 52 }, (_, index) => Math.max(0, Math.round(
      8 + 6 * Math.sin((index + random() * 6) / 5) + 4 * Math.sin(index / 2.2) + random() * 9
    )));
    return {
      title: 'Commit activity',
      subtitle: `${model.user}/${model.repo} · last 52 weeks`,
      labels: [], values
    };
  }

  if (model.type === 'events') {
    return {
      title: 'Public activity',
      subtitle: `@${model.user} · last 14 days`,
      labels: [],
      values: Array.from({ length: 14 }, () => Math.round(random() * 11))
    };
  }

  if (model.type === 'languages') {
    const values = Array.from({ length: 6 }, (_, index) => Math.round(
      12000 * Math.pow(.52, index) + random() * 900
    )).sort((a, b) => b - a);
    return {
      title: 'Languages',
      subtitle: `${model.user}/${model.repo} · bytes of code`,
      labels: shuffled(LANGUAGE_POOL, random).slice(0, 6),
      values
    };
  }

  if (model.type === 'contributors') {
    const values = [92, 61, 38, 24, 15, 9]
      .map((value) => Math.max(1, value + Math.round(random() * 10 - 5)))
      .sort((a, b) => b - a);
    return {
      title: 'Contributors',
      subtitle: `${model.user}/${model.repo} · commits`,
      labels: shuffled(PEOPLE_POOL, random).slice(0, 6),
      values
    };
  }

  const values = [148, 97, 63, 36, 19]
    .map((value) => Math.max(1, value + Math.round(random() * 18)))
    .sort((a, b) => b - a);
  return {
    title: 'Top repositories',
    subtitle: `@${model.user} · stars`,
    labels: shuffled(REPO_POOL, random).slice(0, 5),
    values
  };
}

const PROFILES = {
  benoitpetit: { name: 'Benoit Petit', bio: 'Open-source developer and maintainer', followers: 128, repos: 48, stars: 214, forks: 36, gists: 7 },
  torvalds: { name: 'Linus Torvalds', bio: 'Creator of Linux and Git', followers: 218000, repos: 9, stars: 184000, forks: 27400, gists: 0 },
  sindresorhus: { name: 'Sindre Sorhus', bio: 'Full-time open-sourcerer', followers: 62000, repos: 1100, stars: 96000, forks: 6100, gists: 24 },
  octocat: { name: 'The Octocat', bio: 'GitHub mascot and example account', followers: 18400, repos: 8, stars: 12100, forks: 8400, gists: 3 },
  gaearon: { name: 'Dan Abramov', bio: 'Working on React and developer tools', followers: 94000, repos: 260, stars: 58000, forks: 5300, gists: 12 },
  yyx990803: { name: 'Evan You', bio: 'Creator of Vue.js and Vite', followers: 106000, repos: 190, stars: 72000, forks: 4100, gists: 5 },
  kentcdodds: { name: 'Kent C. Dodds', bio: 'Improving the world with quality software', followers: 37000, repos: 430, stars: 31000, forks: 2600, gists: 9 },
  addyosmani: { name: 'Addy Osmani', bio: 'Engineering lead working on Chrome', followers: 45000, repos: 240, stars: 54000, forks: 3900, gists: 14 }
};

function mockStats(model) {
  const random = rng(hash(model.user));
  const known = PROFILES[model.user];
  const name = known?.name || model.user.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  return {
    login: model.user,
    name,
    bio: known?.bio || 'Open-source developer',
    followers: known?.followers ?? Math.round(40 + random() * 2400),
    repos: known?.repos ?? Math.round(6 + random() * 110),
    stars: known?.stars ?? Math.round(20 + random() * 9000),
    forks: known?.forks ?? Math.round(3 + random() * 800),
    gists: known?.gists ?? Math.round(random() * 18),
    issues: Math.round(random() * 24),
    prs: Math.round(random() * 18)
  };
}

const STATUS_PREVIEWS = {
  build: ['build', 'passing', 'good'],
  checks: ['checks', 'passing', 'good'],
  coverage: ['coverage', '97.5%', 'good'],
  deployment: ['deployment', 'deployed', 'good'],
  release: ['release', 'v2.4.0', 'info'],
  service: ['github', 'operational', 'good'],
  issues: ['issues', '12 open', 'warning'],
  pulls: ['pull request', 'open', 'info'],
  repository: ['repository', 'active', 'good'],
  license: ['license', 'MIT', 'info'],
  stars: ['stars', '1.2k', 'info'],
  forks: ['forks', '56', 'info'],
  contributors: ['contributors', '42', 'info'],
  'last-commit': ['last-commit', 'abcdef1 · 0d ago', 'info'],
  package: ['package', '1.3.0', 'info'],
  uptime: ['uptime', 'up', 'good'],
  'gitlab-release': ['release', 'v2.4.0', 'info'],
  'gitlab-issues': ['issues', '12 open', 'warning'],
  'gitea-release': ['release', 'v1.2.3', 'info'],
  'jenkins-build': ['build', 'passing', 'good'],
  'circleci-build': ['build', 'passing', 'good'],
  'nuget-version': ['package', '2.1.0', 'info'],
  'discord-online': ['discord', '3 online', 'info']
};

/* ---------- Rendu ---------- */

const PRESENTATION_KEYS = new Set(['label', 'group', 'description', 'previewDark', 'previewLight']);

function configParams(model, theme) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(model)) {
    if (PRESENTATION_KEYS.has(key) || value === undefined || value === null) continue;
    params.set(key, String(value));
  }
  params.set('theme', theme);
  return params;
}

function renderChartModel(model, theme) {
  return renderChart(model.type, chartData(model), theme, {
    user: model.user,
    repo: model.repo,
    style: model.style || 'bars',
    config: liveConfig(configParams(model, theme))
  });
}

const STATS_RENDERERS = {
  tile: renderStatsTile,
  card: renderStatsCard,
  compact: renderStatsCompact,
  spark: renderStatsSpark,
  badge: renderStatsBadge
};

function renderStatsModel(model, theme) {
  const render = STATS_RENDERERS[model.view] || renderStatsBadge;
  return render(mockStats(model), theme, liveConfig(configParams(model, theme)));
}

function renderStatusModel(model, theme) {
  const [label, message, tone] = STATUS_PREVIEWS[model.type] || [model.type, 'unknown', 'neutral'];
  const state = statusState(label, message, tone);
  return renderStatusBadge(state, configParams(model, theme), theme);
}

/* ---------- Écriture et nettoyage ---------- */

async function clean(directory, expected) {
  for (const file of await readdir(directory)) {
    if (file.endsWith('.svg') && !expected.has(file)) {
      await unlink(resolve(directory, file));
    }
  }
}

const COLLECTIONS = [
  ['charts', CHART_MODELS, renderChartModel],
  ['stats', STATS_MODELS, renderStatsModel],
  ['status', STATUS_MODELS, renderStatusModel]
];

await mkdir(previewRoot, { recursive: true });
const manifest = [];

for (const [collection, models, render] of COLLECTIONS) {
  const directory = resolve(previewRoot, collection);
  await mkdir(directory, { recursive: true });
  const expected = new Set();

  for (const model of models) {
    for (const theme of ['dark', 'light']) {
      const path = theme === 'dark' ? model.previewDark : model.previewLight;
      await writeFile(resolve(root, path), render(model, theme), 'utf8');
      expected.add(basename(path));
    }
    manifest.push({
      collection,
      label: model.label,
      dark: model.previewDark,
      light: model.previewLight
    });
  }

  if (collection === 'stats') {
    for (const model of Object.values(STATS_FEATURE)) {
      for (const theme of ['dark', 'light']) {
        const path = theme === 'dark' ? model.previewDark : model.previewLight;
        await writeFile(resolve(root, path), render(model, theme), 'utf8');
        expected.add(basename(path));
      }
    }
  }

  await clean(directory, expected);
}

await writeFile(
  resolve(previewRoot, 'manifest.json'),
  JSON.stringify(manifest, null, 2) + '\n',
  'utf8'
);

console.log(`${CHART_MODELS.length} aperçus de graphiques générés dans previews/charts/`);
console.log(`${STATS_MODELS.length} aperçus de statistiques générés dans previews/stats/`);
console.log(`${STATUS_MODELS.length} aperçus de statuts générés dans previews/status/`);
