/**
 * Vérifie que skills/tuile/SKILL.md ne dérive pas des sources du dépôt :
 * ids de catalogue, familles d'URL, paramètres et tables d'alias.
 * Lecture seule : aucun fichier n'est modifié.
 */
import { readFile } from 'node:fs/promises';
import { parseBadgePath } from '../worker/src/live-badge.js';
import { CHART_TYPES } from '../worker/src/charts.js';
import { STATUS_TYPES } from '../assets/js/status-catalog.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');

const STATS_METRICS = ['stars', 'followers', 'repos', 'forks', 'gists', 'issues', 'prs'];
const CHART_STYLES = ['bars', 'line', 'area', 'donut', 'stacked', 'waterfall'];
const DYNAMIC_FORMATS = ['json', 'xml', 'yaml', 'toml', 'regex'];
const SHIELDS_STYLES = ['flat', 'flat-square', 'plastic', 'for-the-badge', 'social'];
const BADGE_FORMATS = ['svg', 'png'];
const SUGGESTED_GITEA_HOSTS = ['gitea.com', 'codeberg.org'];
const RETIRED_STATUS_TYPES = ['docker-pulls', 'coverage-coveralls', 'maven-version'];
const STATUS_PROVIDER_PARAMS = ['host', 'job', 'server'];
const VERIFIED_TARGETS = [
  'codecov/example-python', 'gitlab-org/gitlab-runner', 'gitea/tea',
  'circleci/circleci-docs', 'jenkins.debian.net',
  '81384788765712384'
];
const ANIMATIONS = [
  'none', 'shimmer', 'pulse', 'float', 'orbit', 'scan', 'blink', 'trace',
  'breath', 'wobble', 'spin', 'typing', 'reveal', 'grow', 'draw', 'pop'
];

const normalizeGiteaHost = (value) => {
  let raw = String(value ?? '').trim();
  if (!raw) return '';
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) {
    if (!/^https:\/\//i.test(raw)) return '';
    let url;
    try { url = new URL(raw); } catch { return ''; }
    if (url.username || url.password || url.pathname !== '/' || url.search || url.hash) return '';
    raw = url.host;
  }
  if (!/^[A-Za-z0-9][A-Za-z0-9.-]*(?::\d{1,5})?$/.test(raw)) return '';
  const [name, port] = raw.split(':');
  if (port && (Number(port) < 1 || Number(port) > 65535)) return '';
  const host = name.replace(/\.+$/, '').toLowerCase();
  if (!host || /^[\d.]+$/.test(host) || host.length > 253 || host === 'localhost'
    || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) return '';
  return port ? `${host}:${port}` : host;
};

const COMMON = [
  'font', 'animation', 'speed', 'accent', 'accent2', 'icon', 'finish',
  'title', 'subtitle', 'chips', 'logo', 'theme'
];
const PARAMS = {
  svg: ['c', 'theme'],
  stats: ['user', 'view', 'kind', 'metric', ...COMMON],
  chart: ['type', 'user', 'repo', 'style', ...COMMON],
  status: [
    'type', 'user', 'repo', 'workflow', 'branch', 'environment', 'channel',
    'pr', 'package', 'registry', 'site', 'layout', ...STATUS_PROVIDER_PARAMS, ...COMMON
  ],
  badge: [
    'label', 'message', 'color', 'messageColor', 'labelColor', 'colorA',
    'logo', 'logoColor', 'style', 'link', 'theme', 'format', ...COMMON
  ],
  dynamic: [
    'url', 'query', 'search', 'replace', 'flags', 'prefix', 'suffix', 'format',
    'cacheSeconds', 'label', 'message', 'color', 'messageColor', 'labelColor',
    'colorA', 'logo', 'logoColor', 'style', 'link', ...COMMON
  ],
  endpoint: [
    'url', 'message', 'prefix', 'suffix', 'format', 'cacheSeconds', 'label',
    'color', 'messageColor', 'labelColor', 'colorA', 'logo', 'logoColor',
    'style', 'link', ...COMMON
  ]
};

const VALUES = {
  theme: ['dark', 'light'],
  view: ['tile', 'card', 'compact', 'spark', 'badge'],
  kind: ['tile', 'badge'],
  metric: STATS_METRICS,
  style: CHART_STYLES,
  layout: ['split', 'inline'],
  channel: ['stable', 'prerelease', 'tag'],
  registry: ['npm', 'pypi', 'crates'],
  finish: ['chip', 'soft', 'outline', 'flat'],
  font: ['sans', 'mono', 'serif'],
  animation: ANIMATIONS
};

const DYNAMIC_VALUES = {
  theme: ['dark', 'light'],
  format: ['json', 'svg', 'png'],
  style: SHIELDS_STYLES
};

const objectEntries = (source, name) => {
  const match = new RegExp(`const ${name}\\s*=\\s*\\{([^}]*)\\}`).exec(source);
  if (!match) return [];
  return [...match[1].matchAll(/(\w+)\s*:\s*'([^']+)'/g)].map(([, alias, canonical]) => [alias, canonical]);
};

const alternatives = (source, marker) => {
  const line = source.split('\n').find((entry) => entry.includes(marker));
  const match = line && /\(([^)]+)\)/.exec(line);
  return match ? match[1].split('|').map((token) => token.replace(/\\\//g, '/')) : [];
};

const isTemplate = (value) => !value || value === '…' || value === 'PLACEHOLDER'
  || /[|{},<>]/.test(value);

export async function validateSkill(input) {
  const skill = input ?? await read('skills/tuile/SKILL.md');
  const [readme, badges, tiles, indexJs, tileEngineJs, liveConfigJs, liveBadgeJs, handlerJs] = await Promise.all([
    read('README.md'), read('badges/manifest.json'), read('tiles/manifest.json'),
    read('worker/src/index.js'), read('assets/js/tile-engine.js'),
    read('worker/src/live-config.js'), read('worker/src/live-badge.js'),
    read('worker/src/handler.js')
  ]);
  const badgeIds = new Set(JSON.parse(badges).map((entry) => entry.id));
  const tileIds = new Set(JSON.parse(tiles).map((entry) => entry.id));
  const errors = [];
  const checked = { urls: 0, ids: 0, aliases: 0, params: 0 };

  const clean = skill.replace(/&amp;/g, '&')
    .replace(/\\\|/g, '|')
    .replace(/\{dark,light\}/g, 'dark')
    .replace(/<[^>\s]+>/g, 'PLACEHOLDER');

  const checkParams = (url, endpoint) => {
    for (const [key, value] of url.searchParams) {
      checked.params++;
      if (!PARAMS[endpoint].includes(key)) {
        errors.push(`Unknown parameter \`${key}\` on /${endpoint}`);
        continue;
      }
      if (endpoint === 'status' && key === 'type'
        && RETIRED_STATUS_TYPES.includes(value.toLowerCase())) {
        errors.push(`Retired status type \`${value}\` on /status — no longer available`);
        continue;
      }
      const values = endpoint === 'chart' && key === 'type' ? CHART_TYPES
        : endpoint === 'status' && key === 'type' ? STATUS_TYPES
          : endpoint === 'badge' && key === 'format' ? BADGE_FORMATS
            : ['dynamic', 'endpoint'].includes(endpoint) ? DYNAMIC_VALUES[key]
              : endpoint === 'badge' && key === 'style' ? SHIELDS_STYLES : VALUES[key];
      if (values && !isTemplate(value) && !values.includes(value.toLowerCase())) {
        errors.push(`Invalid \`${key}=${value}\` on /${endpoint}`);
      }
      if (key === 'url' && !isTemplate(value) && value && !/^https:\/\//i.test(value)) {
        errors.push(`Source \`url\` must be HTTPS: ${value}`);
      }
      if (endpoint === 'status' && key === 'host' && !isTemplate(value)
        && !normalizeGiteaHost(value)) {
        errors.push(`Invalid \`host=${value}\` on /status — a public HTTPS Gitea/Forgejo host is required`);
      }
      if (endpoint === 'status' && key === 'job' && !isTemplate(value)) {
        let job;
        try { job = new URL(value); } catch { /* reported below */ }
        if (!job || job.protocol !== 'https:' || job.username || job.password
          || /^[\d.]+$/.test(job.hostname) || job.hostname === 'localhost'
          || job.hostname.endsWith('.local') || job.hostname.endsWith('.internal')) {
          errors.push(`Invalid \`job=${value}\` on /status — HTTPS public URL required`);
        }
      }
      if (key === 'cacheSeconds' && !isTemplate(value)) {
        const seconds = Number(value);
        if (!Number.isInteger(seconds) || seconds < 60 || seconds > 3600) {
          errors.push(`Invalid \`cacheSeconds=${value}\` — allowed range is 60–3600`);
        }
      }
    }
  };

  const checkCatalog = (url, segments) => {
    const [kind, file] = segments;
    if (!file || !/-(dark|light)\.svg$/.test(file)) {
      errors.push(`Catalog URL must end in -dark.svg / -light.svg: ${url}`);
      return;
    }
    const id = file.replace(/-(dark|light)\.svg$/, '');
    if (id === 'PLACEHOLDER') return; // `<id>` template, not a concrete example
    checked.ids++;
    const manifest = kind === 'badges' ? badgeIds : kind === 'tiles' ? tileIds : null;
    if (!manifest || !manifest.has(id)) errors.push(`Unknown catalog id: ${kind}/${id}`);
  };

  const checkWorker = (url, segments) => {
    const endpoint = segments[0] || '';
    if (endpoint === 'svg') return checkParams(url, 'svg');
    if (endpoint === 'badge' && segments[1] === 'dynamic') {
      const kind = segments[2] || '';
      if (!DYNAMIC_FORMATS.includes(kind)) {
        errors.push(`Unknown dynamic badge format: /badge/dynamic/${kind}`);
      } else if (kind === 'regex') {
        if (url.searchParams.has('query')) {
          errors.push('`query` is not valid on /badge/dynamic/regex; use `search`');
        }
        if (!url.searchParams.has('search')) {
          errors.push('`search` is required on /badge/dynamic/regex');
        }
      } else if (url.searchParams.has('search')) {
        errors.push('`search` is only valid on /badge/dynamic/regex; use `query`');
      }
      return checkParams(url, 'dynamic');
    }
    if (endpoint === 'endpoint') return checkParams(url, 'endpoint');
    if (['stats', 'chart', 'status', 'badge'].includes(endpoint)) {
      if (endpoint === 'badge' && segments[1] && !parseBadgePath(url.pathname)) {
        errors.push(`Invalid shields badge path: ${url.pathname}`);
      }
      return checkParams(url, endpoint);
    }
    if (endpoint === 'github') {
      checked.aliases++;
      if (segments[1] === 'actions' && segments[2] === 'workflow' && segments[3] === 'status') return;
      const shields = alternatives(indexJs, 'const match = /^\\/github');
      if (!shields.includes(segments[1])) errors.push(`Unknown /github alias: /github/${segments[1]}`);
      return;
    }
    if (['npm', 'crates', 'pypi'].includes(endpoint)) {
      const registries = alternatives(indexJs, 'const pkg = /^\\/(');
      if (segments[1] !== 'v' || !segments[2] || !registries.includes(endpoint)) {
        errors.push(`Invalid package URL: ${url.pathname}`);
      }
      return;
    }
    errors.push(`Unknown worker endpoint: /${endpoint}`);
  };

  for (const raw of clean.match(/https?:\/\/[^\s`"'"'<>]+/g) || []) {
    checked.urls++;
    const href = raw.replace(/[).,;]+$/, ''); // Markdown image/link closing punctuation
    let url;
    try { url = new URL(href); } catch { errors.push(`Malformed URL: ${href}`); continue; }
    const host = url.hostname.toLowerCase();
    const segments = url.pathname.split('/').filter(Boolean);
    if (host === 'benoitpetit.github.io') {
      if (segments[0] === 'tuile') segments.shift();
    } else if (host.endsWith('.github.io')) {
      segments.shift(); // fork repository path
    }
    if (host === 'benoitpetit.github.io' || host.endsWith('.github.io')) {
      if (segments.length === 0) continue; // a documented fork base
      if (['badges', 'tiles'].includes(segments[0])) checkCatalog(url, segments);
      else errors.push(`Unknown static URL family: ${raw}`);
    } else if (/^[a-z0-9.-]+\.workers\.dev$/.test(host)) {
      checkWorker(url, segments);
    } else {
      errors.push(`Unknown URL family (${host}): ${raw}`);
    }
  }

  // One alias can be valid in two vocabularies (typing→scan and typing→breath).
  const pairs = new Map();
  for (const [, alias, canonical] of skill.matchAll(/`([a-z-]+)`\s*→\s*`([a-z-]+)`/g)) {
    if (!pairs.has(alias)) pairs.set(alias, new Set());
    pairs.get(alias).add(canonical);
  }
  const animations = [
    ...objectEntries(tileEngineJs, 'ANIM_ALIASES'),
    ...objectEntries(liveConfigJs, 'ANIM_ALIASES')
  ];
  for (const [alias, canonical] of animations) {
    checked.aliases++;
    if (!pairs.get(alias)?.has(canonical)) {
      errors.push(`Animation alias \`${alias}\`→\`${canonical}\` missing from SKILL.md`);
    }
  }
  const shields = alternatives(indexJs, 'const match = /^\\/github');
  for (const alias of shields) {
    checked.aliases++;
    if (!skill.includes(`/github/${alias}/`)) errors.push(`Shields alias /github/${alias}/ missing from SKILL.md`);
  }
  for (const registry of alternatives(indexJs, 'const pkg = /^\\/(')) {
    checked.aliases++;
    if (!skill.includes(`/${registry}/v/`)) errors.push(`Package alias /${registry}/v/ missing from SKILL.md`);
  }
  for (const token of ['`_`', '`__`', '`--`', '%23', '%25']) {
    if (!skill.includes(token)) errors.push(`Shields escaping rule ${token} missing from SKILL.md`);
  }
  if (!skill.includes('decoded up to twice')) errors.push('Double URL decoding is not documented');

  for (const format of DYNAMIC_FORMATS) {
    checked.urls++;
    if (!skill.includes(`/badge/dynamic/${format}`)) {
      errors.push(`Dynamic format /badge/dynamic/${format} missing from SKILL.md`);
    }
  }
  if (!skill.includes('/endpoint?url=')) errors.push('/endpoint?url= family missing from SKILL.md');
  for (const token of [
    '`format=png`', '`.png`', '`image/png`', '`raster`', '`@cf-wasm/resvg`',
    'embedded font', '/badge/<label>-<message>-<color>.png'
  ]) {
    if (!skill.includes(token)) errors.push(`PNG rule ${token} missing from SKILL.md`);
  }
  for (const type of STATUS_TYPES) {
    if (!skill.includes(`\`${type}\``)) errors.push(`Status type \`${type}\` missing from SKILL.md`);
  }
  for (const type of RETIRED_STATUS_TYPES) {
    if (skill.includes(type) || readme.includes(type)) {
      errors.push(`Retired status type \`${type}\` must no longer be documented`);
    }
  }
  for (const [name, doc] of [['SKILL.md', skill], ['README.md', readme]]) {
    if (/\bDOCKER_TOKEN\b/.test(doc)) {
      errors.push(`DOCKER_TOKEN must no longer be documented in ${name}`);
    }
  }
  if (skill.includes('\`image\`') || skill.includes('image=')) {
    errors.push('\`image\` is no longer a /status parameter');
  }
  for (const target of VERIFIED_TARGETS) {
    if (!skill.includes(target)) {
      errors.push(`Verified example target \`${target}\` missing from SKILL.md`);
    }
  }
  for (const name of STATUS_PROVIDER_PARAMS) {
    if (!skill.includes(`\`${name}\``)) errors.push(`Status parameter \`${name}\` missing from SKILL.md`);
  }
  for (const host of SUGGESTED_GITEA_HOSTS) {
    if (!skill.includes(host)) errors.push(`Suggested Gitea host ${host} missing from SKILL.md`);
  }
  if (!skill.includes('any public Gitea/Forgejo instance')) {
    errors.push('SKILL.md must say any public Gitea/Forgejo instance is accepted');
  }
  if (!/normaliz/i.test(skill)) {
    errors.push('SKILL.md must document that the Gitea host is normalized');
  }
  for (const [name, doc] of [['SKILL.md', skill], ['README.md', readme]]) {
    if (/host[^\n]{0,80}(?:limited to|restricted to|∈)/i.test(doc)) {
      errors.push(`Bounded Gitea host wording must be removed from ${name}`);
    }
  }
  for (const token of [
    '`format=json`', '`isError`', '`query`', '`search`',
    '`HTTPS only`', '30 requests per client per minute'
  ]) {
    if (!skill.includes(token)) errors.push(`Dynamic rule ${token} missing from SKILL.md`);
  }
  for (const style of SHIELDS_STYLES) {
    if (!skill.includes(`\`${style}\``)) errors.push(`Shields style \`${style}\` missing from SKILL.md`);
  }

  const documented = new Set([liveBadgeJs, liveConfigJs, indexJs, handlerJs, tileEngineJs]
    .flatMap((source) => [...source.matchAll(/(?:searchParams|params)\.get\('([\w-]+)'\)/g)]
      .map(([, name]) => name)));
  for (const name of documented) {
    if (name === 'path') continue; // set by the worker itself, never by a reader
    checked.params++;
    const mentioned = [`\`${name}\``, `<${name}>`, `${name}=`].some((form) => skill.includes(form));
    if (!mentioned) errors.push(`Parameter \`${name}\` missing from SKILL.md`);
  }
  for (const name of ['PUBLIC_BASE', 'SVG_BASE', 'STATS_BASE', 'CHART_BASE', 'npx skills add benoitpetit/tuile']) {
    if (!skill.includes(name)) errors.push(`Fork/discovery note ${name} missing from SKILL.md`);
  }

  return { errors, checked };
}

export default validateSkill;
