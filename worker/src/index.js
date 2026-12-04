import { renderFromSearchParams } from './handler.js';
import {
  fetchGitHubStats, fetchOpenCounts, renderStatsTile, renderStatsBadge,
  renderStatsCard, renderStatsCompact, renderStatsSpark, renderUnavailable
} from './stats.js';
import { CHART_TYPES, fetchChartData, renderChart } from './charts.js';
import { liveConfig, truncatedLiveFields } from './live-config.js';
import { renderDynamicBadge, truncatedBadgeFields } from './live-badge.js';
import { checkRateLimit } from './rate-limit.js';
import { resolveDynamic, renderDynamicSvg, clampCacheSeconds } from './dynamic.js';
import { svgToPng } from './raster.js';
import { fetchStatus, statusTarget } from './status.js';
import { renderStatusBadge, statusState } from '../../assets/js/status-design.js';
import {
  verifySignature, readStatus, storeStatus, stateFromWebhook,
  readSecret, writeSecret, equal
} from './webhook.js';

const CACHE_TTL = 3600;
const LIVE_OPTION_FIELDS = [
  'theme', 'title', 'subtitle', 'metric', 'chips', 'accent', 'accent2',
  'font', 'animation', 'speed', 'icon', 'finish', 'style'
];
const STATS_CACHE_FIELDS = ['user', 'view', 'kind', ...LIVE_OPTION_FIELDS];
const CHART_CACHE_FIELDS = ['type', 'user', 'repo', ...LIVE_OPTION_FIELDS];
const MAX_WEBHOOK_BYTES = 64 * 1024;

/** Cache key limited to fields that actually change the rendered SVG. */
function renderCacheKey(url, path, fields) {
  const key = new URL(path, url.origin);
  for (const field of fields) {
    const value = url.searchParams.get(field);
    if (value !== null) key.searchParams.set(field, value);
  }
  return key;
}

async function readBoundedText(request, limit = MAX_WEBHOOK_BYTES) {
  if (!request.body) return '';
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      const error = new Error('Payload too large');
      error.status = 413;
      throw error;
    }
    text += decoder.decode(value, { stream: true });
  }
  return text + decoder.decode();
}

const STATUS_SOURCE_FIELDS = [
  'user', 'repo', 'workflow', 'branch', 'environment', 'pr', 'channel',
  'package', 'registry', 'site', 'image', 'job', 'host', 'group', 'artifact', 'server'
];
const STATUS_PRESENTATION_FIELDS = [
  'theme', 'title', 'label', 'accent', 'accent2', 'layout', 'finish', 'style',
  'font', 'icon', 'logo', 'animation', 'speed'
];

function statusRenderParams(url, type, target, theme) {
  const params = new URLSearchParams([['type', type]]);
  for (const field of STATUS_SOURCE_FIELDS) {
    if (target[field] !== undefined) params.set(field, String(target[field]));
  }
  for (const field of STATUS_PRESENTATION_FIELDS) {
    if (field === 'theme') continue;
    const value = url.searchParams.get(field);
    if (value !== null) params.set(field, value);
  }
  params.set('theme', theme);
  return params;
}

function statusCacheKeys(url, type, target, renderParams, webhookVersion) {
  const responseKey = new URL('/status', url.origin);
  responseKey.search = renderParams.toString();
  responseKey.searchParams.set('_v', '2');
  if (webhookVersion) responseKey.searchParams.set('_webhook', webhookVersion);

  const dataKey = new URL('/_internal/status-data', url.origin);
  dataKey.searchParams.set('_v', '2');
  dataKey.searchParams.set('type', type);
  for (const field of STATUS_SOURCE_FIELDS) {
    if (target[field] !== undefined) dataKey.searchParams.set(field, String(target[field]));
  }
  if (webhookVersion) dataKey.searchParams.set('_webhook', webhookVersion);
  return { responseKey, dataKey };
}

function statusCacheTTL(state) {
  const ttl = Number(state?.cacheTTL);
  return Number.isFinite(ttl) && ttl > 0 ? Math.min(Math.floor(ttl), CACHE_TTL) : 30;
}

async function cachedStatusState(key, fetchState) {
  const cached = await caches.default.match(key);
  if (cached) {
    try {
      const state = await cached.json();
      if (state && typeof state.message === 'string') return state;
    } catch {
      // Ignore malformed cached data and refresh it from the provider.
    }
  }

  const state = await fetchState();
  const ttl = statusCacheTTL(state);
  const response = new Response(JSON.stringify(state), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': `public, max-age=${ttl}`
    }
  });
  await caches.default.put(key, response);
  return state;
}

function imageResponse(svg, method, maxAge, extra = {}) {
  return new Response(method === 'HEAD' ? null : svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': `public, max-age=${maxAge}`,
      'Access-Control-Allow-Origin': '*',
      ...extra
    }
  });
}

function textResponse(message, status) {
  return new Response(message, {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*'
    }
  });
}

const truncationHeader = (fields) => fields.length
  ? { 'X-Tuile-Truncated': fields.join(',') }
  : {};

/** Même badge, SVG par défaut, PNG rasterisé sur `format=png`. */
async function renderedResponse(request, svg, params, maxAge, extra = {}) {
  if (params.get('format') !== 'png') return imageResponse(svg, request.method, maxAge, extra);
  const png = await svgToPng(svg);
  return new Response(request.method === 'HEAD' ? null : png, {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': `public, max-age=${maxAge}`,
      'Access-Control-Allow-Origin': '*',
      ...extra
    }
  });
}

/** 429 avec un SVG lisible : l'image reste compréhensible dans un README. */
function rateLimitResponse(method, retryAfter, theme) {
  return new Response(method === 'HEAD' ? null : renderUnavailable('badge', theme, 'rate limited'), {
    status: 429,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
      'Retry-After': String(retryAfter)
    }
  });
}

async function chartResponse(request, url, env) {
  const type = url.searchParams.get('type') || '';
  const user = url.searchParams.get('user') || '';
  const repo = url.searchParams.get('repo') || '';
  const theme = url.searchParams.get('theme') === 'light' ? 'light' : 'dark';
  if (!CHART_TYPES.includes(type)) return textResponse('Invalid chart type', 400);
  if (!/^[A-Za-z0-9-]{1,39}$/.test(user.replace(/^@/, ''))) {
    return textResponse('Invalid GitHub username', 400);
  }

  const cacheKey = renderCacheKey(url, '/chart', CHART_CACHE_FIELDS);
  const cached = await caches.default.match(cacheKey);
  if (cached) return cached;

  const unavailable = (message) => imageResponse(
    renderUnavailable('tile', theme, message), request.method, 300
  );
  let data;
  try {
    data = await fetchChartData({ type, user, repo, env });
  } catch {
    return unavailable('Chart data unavailable');
  }
  if (!data.values.length) return unavailable('No data for this chart');

  const style = url.searchParams.get('style') || 'bars';
  const svg = renderChart(type, data, theme, {
    user, repo, style, config: liveConfig(url.searchParams)
  });
  const response = imageResponse(
    svg, request.method, CACHE_TTL, truncationHeader(truncatedLiveFields(url.searchParams))
  );
  await caches.default.put(cacheKey, response.clone());
  return response;
}

async function statsResponse(request, url, env) {
  const user = url.searchParams.get('user') || '';
  if (!/^[A-Za-z0-9-]{1,39}$/.test(user.replace(/^@/, ''))) {
    return textResponse('Invalid GitHub username', 400);
  }
  const theme = url.searchParams.get('theme') === 'light' ? 'light' : 'dark';
  const requested = url.searchParams.get('view')
    || (url.searchParams.get('kind') === 'badge' ? 'badge' : 'tile');
  const view = ['tile', 'card', 'compact', 'spark', 'badge'].includes(requested) ? requested : 'tile';

  const unavailable = (message) => imageResponse(
    renderUnavailable(view, theme, message), request.method, 300
  );

  const cacheKey = renderCacheKey(url, '/stats', STATS_CACHE_FIELDS);
  const cached = await caches.default.match(cacheKey);
  if (cached) return cached;

  let stats;
  try {
    stats = await fetchGitHubStats(user, env);
  } catch {
    return unavailable('GitHub API unavailable');
  }
  if (!stats) return unavailable('Profile not found');

  if (view === 'badge' && ['issues', 'prs'].includes(url.searchParams.get('metric'))) {
    const counts = await fetchOpenCounts(user, env);
    if (counts) Object.assign(stats, counts);
  }

  const renderers = {
    tile: renderStatsTile, card: renderStatsCard,
    compact: renderStatsCompact, spark: renderStatsSpark, badge: renderStatsBadge
  };
  const svg = renderers[view](stats, theme, liveConfig(url.searchParams));
  const response = imageResponse(
    svg, request.method, CACHE_TTL, truncationHeader(truncatedLiveFields(url.searchParams))
  );
  await caches.default.put(cacheKey, response.clone());
  return response;
}

export function shieldsStatusPath(pathname) {
  const build = /^\/github\/actions\/workflow\/status\/([^/]+)\/([^/]+)(?:\/([^/]+))?\/?$/.exec(pathname);
  if (build) {
    const [, user, repo, workflow] = build;
    return { type: 'build', user, repo, ...(workflow ? { workflow } : {}) };
  }
  const match = /^\/github\/(v\/release|issues|checks|issues-pr|deployments|license|stars|forks|contributors|last-commit)\/([^/]+)\/([^/]+)\/?$/.exec(pathname);
  if (match) return {
    type: { 'v/release': 'release', 'issues-pr': 'pulls', deployments: 'deployment' }[match[1]] || match[1],
    user: match[2], repo: match[3]
  };
  const pkg = /^\/(npm|crates|pypi)\/v\/([^/]+)\/?$/.exec(pathname);
  if (pkg) return { type: 'package', package: pkg[2], registry: pkg[1] };
  return null;
}

async function badgeResponse(request, url) {
  const params = new URLSearchParams(url.searchParams);
  params.set('path', url.pathname);
  if (url.pathname.endsWith('.png')) params.set('format', 'png');
  const theme = params.get('theme') === 'light' ? 'light' : 'dark';
  const svg = renderDynamicBadge(params, theme);
  return renderedResponse(
    request, svg, params, 300, truncationHeader(truncatedBadgeFields(params))
  );
}

const DYNAMIC_PARAMS = [
  'url', 'query', 'search', 'replace', 'flags', 'prefix', 'suffix', 'format',
  'label', 'message', 'color', 'theme', 'labelColor', 'colorA', 'logoColor',
  'logo', 'style', 'font', 'animation', 'speed', 'accent', 'accent2', 'finish',
  'icon', 'title', 'subtitle', 'chips'
];

async function dynamicResponse(request, url, kind) {
  const params = new URLSearchParams(url.searchParams);
  const theme = params.get('theme') === 'light' ? 'light' : 'dark';
  const format = params.get('format');
  const wantJson = format === 'json';
  const wantPng = format === 'png';
  const cacheKey = new URL(`/dynamic-cache/${kind}`, url.origin);
  for (const field of DYNAMIC_PARAMS) {
    const value = params.get(field);
    if (value !== null) cacheKey.searchParams.set(field, value);
  }
  const cached = await caches.default.match(cacheKey);
  if (cached) return cached;

  let ttl = clampCacheSeconds(params.get('cacheSeconds'));
  let meta;
  try {
    meta = await resolveDynamic(params, kind);
  } catch {
    meta = { label: String(params.get('label') || 'badge'), message: 'invalid', color: '#ef4444', isError: true };
    ttl = 60;
  }
  let body;
  let contentType;
  if (wantJson) {
    body = JSON.stringify(meta);
    contentType = 'application/json; charset=utf-8';
  } else {
    const svg = renderDynamicSvg(meta, params, theme);
    body = wantPng ? await svgToPng(svg) : svg;
    contentType = wantPng ? 'image/png' : 'image/svg+xml; charset=utf-8';
  }
  const response = new Response(request.method === 'HEAD' ? null : body, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': `public, max-age=${ttl}`,
      'Access-Control-Allow-Origin': '*'
    }
  });
  await caches.default.put(cacheKey, response.clone());
  return response;
}

async function statusResponse(request, url, env) {
  const type = url.searchParams.get('type') || 'build';
  const theme = url.searchParams.get('theme') === 'light' ? 'light' : 'dark';
  let target;
  try {
    target = statusTarget(type, Object.fromEntries(url.searchParams));
  } catch (error) {
    return textResponse(error.message, 400);
  }

  const renderParams = statusRenderParams(url, type, target, theme);
  const webhookEligible = type === 'build' && !target.workflow && !target.branch;
  let webhook = null;
  if (webhookEligible) {
    try {
      webhook = await readStatus(env.BUILD_STATE, target.user, target.repo);
    } catch {
      const svg = renderStatusBadge(statusState(type, 'unavailable'), renderParams, theme);
      return imageResponse(svg, request.method, 30);
    }
  }
  const webhookVersion = webhook ? JSON.stringify(webhook) : '';
  const { responseKey, dataKey } = statusCacheKeys(
    url, type, target, renderParams, webhookVersion
  );
  const cached = await caches.default.match(responseKey);
  if (cached) return request.method === 'HEAD' ? new Response(null, cached) : cached;

  let state;
  try {
    state = await cachedStatusState(dataKey, async () => {
      try {
        return await fetchStatus({ type, ...target, env, webhook });
      } catch (error) {
        console.error(JSON.stringify({
          event: 'status_provider_failed',
          type,
          errorName: error instanceof Error ? error.name : 'UnknownError',
          status: Number.isInteger(error?.status) ? error.status : null
        }));
        const label = type === 'service' ? 'github' : type;
        const message = error.status === 404 ? 'not found' : 'unavailable';
        return { ...statusState(label, message), cacheTTL: 30 };
      }
    });
  } catch (error) {
    const label = type === 'service' ? 'github' : type;
    const message = error.status === 404 ? 'not found' : 'unavailable';
    const svg = renderStatusBadge(statusState(label, message), renderParams, theme);
    return imageResponse(svg, request.method, 30);
  }

  const svg = renderStatusBadge(state, renderParams, theme);
  const response = imageResponse(svg, request.method, statusCacheTTL(state));
  if (request.method === 'GET') await caches.default.put(responseKey, response.clone());
  return response;
}

async function webhookResponse(request, env) {
  let body;
  try {
    body = await readBoundedText(request);
  } catch (error) {
    return textResponse(error.message, error.status || 400);
  }
  let payload;
  try {
    payload = JSON.parse(body);
  } catch {
    return textResponse('Invalid JSON', 400);
  }
  const repo = payload?.repository || {};
  const owner = repo.owner?.login || '';
  const name = repo.name || '';
  const secret = await readSecret(env.BUILD_STATE, owner, name);
  if (!secret) return textResponse('Invalid signature', 401);

  const valid = await verifySignature(body, request.headers.get('X-Hub-Signature-256'), secret);
  if (!valid) return textResponse('Invalid signature', 401);
  if (request.headers.get('X-GitHub-Event') !== 'workflow_run') {
    return textResponse('Event ignored', 202);
  }
  const state = stateFromWebhook(payload);
  if (!state) return textResponse('No workflow run in payload', 202);
  await storeStatus(env.BUILD_STATE, owner, name, state);
  return textResponse('OK', 200);
}

/** Réservé au mainteneur : crée le secret d'un dépôt à partir du secret global. */
async function setupResponse(request, env) {
  const token = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!env.BUILD_TOKEN || !equal(token, env.BUILD_TOKEN)) {
    return textResponse('Unauthorized', 401);
  }
  let input;
  try {
    input = await request.json();
  } catch {
    return textResponse('Invalid JSON', 400);
  }
  const owner = String(input.owner || '').replace(/^@/, '');
  const repo = String(input.repo || '');
  if (!/^[A-Za-z0-9-]{1,39}$/.test(owner) || !/^[A-Za-z0-9._-]{1,100}$/.test(repo)) {
    return textResponse('Invalid repository', 400);
  }
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  const secret = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  await writeSecret(env.BUILD_STATE, owner, repo, secret);
  return new Response(JSON.stringify({
    owner, repo, secret,
    url: new URL('/webhook/github', request.url).toString()
  }), { status: 200, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/webhook/github' && request.method === 'POST') {
      return webhookResponse(request, env);
    }
    if (url.pathname === '/webhook/setup' && request.method === 'POST') {
      return setupResponse(request, env);
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return textResponse('Method not allowed', 405);
    }
    const shields = shieldsStatusPath(url.pathname);
    const dynamicKind = url.pathname.startsWith('/badge/dynamic/')
      ? url.pathname.split('/')[3]
      : (url.pathname === '/endpoint' ? 'endpoint' : '');
    const wantsPng = url.pathname.endsWith('.png') || url.searchParams.get('format') === 'png';
    const family = dynamicKind ? 'dynamic'
      : url.pathname === '/stats' ? 'stats'
        : url.pathname === '/chart' ? 'chart'
          : (url.pathname === '/status' || shields) ? 'status'
            : (wantsPng && url.pathname.startsWith('/badge')) ? 'raster' : '';
    if (family) {
      const decision = await checkRateLimit(request, env, family);
      if (!decision.allowed) {
        const theme = url.searchParams.get('theme') === 'light' ? 'light' : 'dark';
        return rateLimitResponse(request.method, decision.retryAfter, theme);
      }
    }
    if (shields) {
      for (const [key, value] of Object.entries(shields)) url.searchParams.set(key, value);
      return statusResponse(request, url, env);
    }
    if (dynamicKind) return dynamicResponse(request, url, dynamicKind);

    if (url.pathname === '/stats') {
      return statsResponse(request, url, env);
    }
    if (url.pathname === '/chart') {
      return chartResponse(request, url, env);
    }
    if (url.pathname === '/status') {
      return statusResponse(request, url, env);
    }
    if (url.pathname === '/badge' || url.pathname.startsWith('/badge/')) {
      return badgeResponse(request, url);
    }

    if (url.pathname !== '/' && url.pathname !== '/svg') {
      return textResponse('Not found', 404);
    }

    const rendered = renderFromSearchParams(url.searchParams);
    if (!rendered) return textResponse('Invalid or missing configuration', 400);

    return imageResponse(rendered.svg, request.method, 31536000);
  }
};
