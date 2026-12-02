import { renderFromSearchParams } from './handler.js';
import { fetchGitHubStats, renderStatsTile, renderStatsBadge } from './stats.js';
import { CHART_TYPES, fetchChartData, renderChart } from './charts.js';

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
  if (!CHART_TYPES.includes(type)) return textResponse('Invalid chart type', 400);

  const cached = await caches.default.match(url);
  if (cached) return cached;

  let data;
  try {
    data = await fetchChartData({ type, user, repo, env });
  } catch (error) {
    return textResponse(`Chart data unavailable: ${error?.message || 'unknown error'}`, 502);
  }
  if (!data.values.length) return textResponse('No data for this chart', 404);

  const theme = url.searchParams.get('theme') === 'light' ? 'light' : 'dark';
  const svg = renderChart(type, data, theme, { user, repo });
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
  const kind = url.searchParams.get('kind') === 'badge' ? 'badge' : 'tile';

  const cached = await caches.default.match(url);
  if (cached) return cached;

  let stats;
  try {
    stats = await fetchGitHubStats(user, env);
  } catch (error) {
    return textResponse(`GitHub API unavailable: ${error?.message || 'unknown error'}`, 502);
  }
  if (!stats) return textResponse('GitHub user not found', 404);

  const svg = kind === 'badge'
    ? renderStatsBadge(stats, theme)
    : renderStatsTile(stats, theme);
  const response = imageResponse(svg, request.method, CACHE_TTL);
  await caches.default.put(url, response.clone());
  return response;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return textResponse('Method not allowed', 405);
    }

    if (url.pathname === '/stats') {
      return statsResponse(request, url, env);
    }
    if (url.pathname === '/chart') {
      return chartResponse(request, url, env);
    }

    if (url.pathname !== '/' && url.pathname !== '/svg') {
      return textResponse('Not found', 404);
    }

    const rendered = renderFromSearchParams(url.searchParams);
    if (!rendered) return textResponse('Invalid or missing configuration', 400);

    return imageResponse(rendered.svg, request.method, 31536000);
  }
};
