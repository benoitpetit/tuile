import { renderFromSearchParams } from './handler.js';
import {
  fetchGitHubStats, renderStatsTile, renderStatsBadge,
  renderStatsCard, renderStatsCompact, renderStatsSpark, renderUnavailable
} from './stats.js';
import { CHART_TYPES, fetchChartData, renderChart } from './charts.js';
import { liveConfig } from './live-config.js';
import { renderDynamicBadge, NAMED_COLORS } from './live-badge.js';
import { STATUS_TYPES, fetchStatus } from './status.js';
import { verifySignature, readStatus, storeStatus, stateFromWebhook } from './webhook.js';

const CACHE_TTL = 3600;

function imageResponse(svg, method, maxAge) {
  return new Response(method === 'HEAD' ? null : svg, {
    status: 200,
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': `public, max-age=${maxAge}`,
      'Access-Control-Allow-Origin': '*'
    }
  });
}

function textResponse(message, status) {
  return new Response(message, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

async function chartResponse(request, url, env) {
  const type = url.searchParams.get('type') || '';
  const user = url.searchParams.get('user') || '';
  const repo = url.searchParams.get('repo') || '';
  const theme = url.searchParams.get('theme') === 'light' ? 'light' : 'dark';
  if (!CHART_TYPES.includes(type)) return textResponse('Invalid chart type', 400);

  const cached = await caches.default.match(url);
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
  const response = imageResponse(svg, request.method, CACHE_TTL);
  await caches.default.put(url, response.clone());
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

  const cached = await caches.default.match(url);
  if (cached) return cached;

  let stats;
  try {
    stats = await fetchGitHubStats(user, env);
  } catch {
    return unavailable('GitHub API unavailable');
  }
  if (!stats) return unavailable('Profile not found');

  const renderers = {
    tile: renderStatsTile, card: renderStatsCard,
    compact: renderStatsCompact, spark: renderStatsSpark, badge: renderStatsBadge
  };
  const svg = renderers[view](stats, theme, liveConfig(url.searchParams));
  const response = imageResponse(svg, request.method, CACHE_TTL);
  await caches.default.put(url, response.clone());
  return response;
}

async function badgeResponse(request, url) {
  const params = new URLSearchParams(url.searchParams);
  params.set('path', url.pathname);
  const theme = params.get('theme') === 'light' ? 'light' : 'dark';
  const svg = renderDynamicBadge(params, theme);
  return imageResponse(svg, request.method, 300);
}

async function statusResponse(request, url, env) {
  const type = url.searchParams.get('type') || 'build';
  const user = (url.searchParams.get('user') || '').replace(/^@/, '');
  const repo = url.searchParams.get('repo') || '';
  const theme = url.searchParams.get('theme') === 'light' ? 'light' : 'dark';
  if (!STATUS_TYPES.includes(type)) return textResponse('Invalid status type', 400);

  const cached = await caches.default.match(url);
  if (cached) return cached;

  let state = null;
  if (type === 'build') state = await readStatus(env.BUILD_STATE, user, repo);
  if (!state) {
    try {
      state = await fetchStatus({ type, user, repo, env });
    } catch {
      return textResponse('GitHub status unavailable', 502);
    }
  }

  const color = NAMED_COLORS[state.color] || NAMED_COLORS.grey;
  const params = new URLSearchParams(url.searchParams);
  params.delete('label');
  params.delete('message');
  const styled = renderBadgeWithState(state, color, params, theme);
  const response = imageResponse(styled, request.method, state.cacheTTL || 300);
  await caches.default.put(url, response.clone());
  return response;
}

/** Applique l'état au badge rendu en remplaçant le libellé et la couleur. */
function renderBadgeWithState(state, color, params, theme) {
  return renderDynamicBadge(new URLSearchParams({
    ...Object.fromEntries(params),
    label: params.get('label') || params.get('title') || state.label,
    message: state.message,
    color,
    logo: params.get('logo') || state.icon,
    animation: params.get('animation') || state.animation
  }), theme);
}

async function webhookResponse(request, env) {
  if (!env.BUILD_TOKEN) return textResponse('Webhook secret not configured', 503);
  const body = await request.text();
  const valid = await verifySignature(body, request.headers.get('X-Hub-Signature-256'), env.BUILD_TOKEN);
  if (!valid) return textResponse('Invalid signature', 401);

  let payload;
  try {
    payload = JSON.parse(body);
  } catch {
    return textResponse('Invalid JSON', 400);
  }
  if (request.headers.get('X-GitHub-Event') !== 'workflow_run') {
    return textResponse('Event ignored', 202);
  }
  const state = stateFromWebhook(payload);
  if (!state) return textResponse('No workflow run in payload', 202);
  const repo = payload.repository || {};
  await storeStatus(env.BUILD_STATE, repo.owner?.login || '', repo.name || '', state);
  await caches.default.delete(new URL('/status?type=build', request.url));
  return textResponse('OK', 200);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/webhook/github' && request.method === 'POST') {
      return webhookResponse(request, env);
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return textResponse('Method not allowed', 405);
    }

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
