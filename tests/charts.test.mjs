import test from 'node:test';
import assert from 'node:assert/strict';
import { fetchChartData, renderChart, CHART_TYPES } from '../worker/src/charts.js';
import { liveConfig } from '../worker/src/live-config.js';

test('charts accept configurator-style overrides', () => {
  const data = { title: 'Activity', subtitle: 'last weeks', labels: [], values: [1, 4, 2, 6] };
  const cfg = liveConfig(new URLSearchParams(
    'accent=%2311aa77&font=serif&animation=blink&title=Mon+graphique&icon=chart'
  ));
  const svg = renderChart('events', data, 'dark', { style: 'line', config: cfg });
  assert.match(svg, /#11aa77/);
  assert.match(svg, /Mon graphique/);
  assert.match(svg, /Georgia/);
  assert.match(svg, /gc-blink/);
});

const response = (body, status = 200) => new Response(JSON.stringify(body), { status });

test('chart types are registered', () => {
  assert.ok(CHART_TYPES.includes('activity'));
  assert.ok(CHART_TYPES.includes('languages'));
  assert.ok(CHART_TYPES.includes('top-repos'));
  assert.ok(CHART_TYPES.includes('events'));
});

test('activity chart reads the 52-week commit activity of a repository', async () => {
  const weeks = Array.from({ length: 52 }, (_, i) => ({ total: i }));
  const fakeFetch = async (url) => {
    if (url.includes('/stats/commit_activity')) return response(weeks);
    throw new Error('unexpected URL ' + url);
  };
  const data = await fetchChartData({ type: 'activity', user: 'octocat', repo: 'hello', fetchImpl: fakeFetch });
  assert.equal(data.values.length, 52);
  assert.equal(data.values[51], 51);
  assert.match(data.title, /commit activity/i);
});

test('languages chart uses byte counts from the repository', async () => {
  const fakeFetch = async () => response({ TypeScript: 9000, CSS: 1000 });
  const data = await fetchChartData({ type: 'languages', user: 'octocat', repo: 'hello', fetchImpl: fakeFetch });
  assert.deepEqual(data.labels, ['TypeScript', 'CSS']);
  assert.deepEqual(data.values, [9000, 1000]);
});

test('top-repos chart sorts profile repositories by stars client-side', async () => {
  const fakeFetch = async (url) => {
    assert.match(url, /per_page=100/);
    assert.doesNotMatch(url, /sort=stars/);
    return response([
      { name: 'old-small', stargazers_count: 1, fork: false },
      { name: 'star-red', stargazers_count: 120, fork: false },
      { name: 'fork-big', stargazers_count: 900, fork: true },
      { name: 'star-mid', stargazers_count: 30, fork: false }
    ]);
  };
  const data = await fetchChartData({ type: 'top-repos', user: 'octocat', fetchImpl: fakeFetch });
  assert.deepEqual(data.labels, ['star-red', 'star-mid', 'old-small']);
  assert.deepEqual(data.values, [120, 30, 1]);
});

test('top-repos chart reads every page so starred repos are not missed', async () => {
  const urls = [];
  const fakeFetch = async (url) => {
    urls.push(url);
    const page = Number(new URL(url).searchParams.get('page'));
    if (page === 1) {
      return response(Array.from({ length: 100 }, (_, i) => ({
        name: `page1-${i}`, stargazers_count: i, fork: false
      })));
    }
    return response([{ name: 'star-red', stargazers_count: 120, fork: false }]);
  };
  const data = await fetchChartData({ type: 'top-repos', user: 'octocat', fetchImpl: fakeFetch });
  assert.deepEqual(data.labels, ['star-red', 'page1-99', 'page1-98', 'page1-97', 'page1-96']);
  assert.equal(urls.length, 2);
});

test('events chart groups public events by day', async () => {
  const events = Array.from({ length: 20 }, () => ({ type: 'PushEvent', created_at: new Date().toISOString() }));
  const fakeFetch = async () => response(events);
  const data = await fetchChartData({ type: 'events', user: 'octocat', fetchImpl: fakeFetch });
  assert.equal(data.values.length, 14);
  assert.equal(data.values.reduce((a, b) => a + b, 0), 20);
});

test('line and donut styles add two distinct chart shapes', () => {
  const series = { title: 'Activity', subtitle: 'last 14 days', labels: [], values: [2, 5, 3, 8, 4, 7] };
  const line = renderChart('events', series, 'dark', { style: 'line' });
  const donut = renderChart('languages', {
    title: 'Languages', subtitle: 'bytes', labels: ['TS', 'CSS'], values: [9000, 1000]
  }, 'light', { style: 'donut' });
  assert.match(line, /<polyline/);
  assert.match(line, /Activity/);
  assert.match(donut, /<circle/);
  assert.match(donut, /TS/);
  assert.match(donut, /stroke="#d4d4ce"/);
  assert.match(donut, /r="36"/);
  assert.doesNotMatch(donut, /r="44"/);
  assert.match(donut, /<rect x="24" y="72" width="912" height="104"/);
  assert.match(donut, /TOTAL/);
  assert.doesNotMatch(donut, /y="1\d{3}"/);
});

test('area and stacked styles add two more chart shapes', () => {
  const series = { title: 'Activity', subtitle: 'last 14 days', labels: [], values: [3, 6, 2, 9, 5] };
  const area = renderChart('events', series, 'dark', { style: 'area' });
  const stacked = renderChart('languages', {
    title: 'Languages', subtitle: 'bytes', labels: ['TS', 'CSS', 'HTML'], values: [6000, 3000, 1000]
  }, 'light', { style: 'stacked' });
  assert.match(area, /GITHUB \/ AREA/);
  assert.match(area, /<path/);
  assert.match(stacked, /GITHUB \/ STACKED/);
  assert.match(stacked, /TS/);
  assert.match(stacked, /CSS/);
  assert.match(stacked, /stroke="#d4d4ce"/);
});

test('invalid styles fall back to bars', () => {
  const data = { title: 'Activity', subtitle: '', labels: [], values: [1, 2, 3] };
  const svg = renderChart('events', data, 'dark', { style: 'unknown' });
  assert.doesNotMatch(svg, /<polyline/);
  assert.match(svg, /<rect/);
});

test('activity falls back to participation when commit activity is still computing', async () => {
  let call = 0;
  const fakeFetch = async (url) => {
    call++;
    if (url.includes('commit_activity')) return response({ status: 'computing' }, 202);
    if (url.includes('participation')) return response({ all: [1, 3, 2, 5], owner: [1, 2, 1, 4] });
    throw new Error('unexpected URL ' + url);
  };
  const data = await fetchChartData({
    type: 'activity', user: 'benoitpetit', repo: 'tuile', fetchImpl: fakeFetch
  });
  assert.deepEqual(data.values, [1, 3, 2, 5]);
  assert.equal(call, 4);
});

test('a 202 response is retried before giving up', async () => {
  let call = 0;
  const fakeFetch = async () => {
    call++;
    return call < 3 ? response({}, 202) : response([{ stargazers_count: 4, fork: false }]);
  };
  const data = await fetchChartData({
    type: 'top-repos', user: 'benoitpetit', fetchImpl: fakeFetch
  });
  assert.deepEqual(data.values, [4]);
  assert.equal(call, 3);
});

test('tiny donut slices show <1% instead of a misleading 0%', () => {
  const svg = renderChart('languages', {
    title: 'Languages', subtitle: '', labels: ['Main', 'Tiny'], values: [9999, 1]
  }, 'dark', { style: 'donut' });
  assert.match(svg, /&lt;1%/);
  assert.doesNotMatch(svg, /Tiny · 0%/);
});

test('chart data falls back to the public API when the token is refused', async () => {
  const calls = [];
  const fakeFetch = async (url, options) => {
    calls.push(!!options?.headers?.Authorization);
    if (options?.headers?.Authorization) return new Response('rate limited', { status: 403 });
    return response([{ name: 'tuile', stargazers_count: 12, fork: false }]);
  };
  const data = await fetchChartData({
    type: 'top-repos', user: 'benoitpetit', env: { GITHUB_TOKEN: 'test-token' }, fetchImpl: fakeFetch
  });
  assert.deepEqual(data.values, [12]);
  assert.deepEqual(calls, [true, false]);
});

test('charts render as valid SVG in dark and light with labels', () => {
  const data = { title: 'Languages', subtitle: 'hello', labels: ['TypeScript', 'CSS'], values: [9000, 1000] };
  const dark = renderChart('languages', data, 'dark', { user: 'octocat', repo: 'hello' });
  const light = renderChart('languages', data, 'light', { user: 'octocat', repo: 'hello' });
  assert.match(dark, /^<svg xmlns=/);
  assert.match(dark, /TypeScript/);
  assert.match(dark, /CSS/);
  assert.match(light, /stroke="#d4d4ce"/);
  assert.notEqual(dark, light);
});

test('trace animates the frame only, never the graph body', () => {
  const data = { title: 'Activity', subtitle: 'last 14 days', labels: [], values: [2, 5, 3, 8, 4, 7] };
  const cfg = liveConfig(new URLSearchParams('animation=trace'));
  const line = renderChart('events', data, 'dark', { style: 'line', config: cfg });
  assert.doesNotMatch(line, /<polyline[^>]*stroke-dasharray/);
  assert.match(line, /<rect x="\.5" y="\.5"[^>]*class="gc-trace gc-anim"/);
  assert.doesNotMatch(line, /<g class=/);
  const bars = renderChart('activity', data, 'dark', { config: cfg });
  assert.doesNotMatch(bars, /<(rect|line|polyline|path)[^>]*stroke-dasharray/);
});

test('shimmer adds a full-width shine sweep over the graph', () => {
  const data = { title: 'Activity', subtitle: 'last 14 days', labels: [], values: [2, 5, 3, 8] };
  const cfg = liveConfig(new URLSearchParams('animation=shimmer'));
  const svg = renderChart('activity', data, 'dark', { config: cfg });
  assert.match(svg, /<linearGradient id="gc-shine"/);
  assert.match(svg, /<rect x="-960" y="0" width="960" height="200" fill="url\(#gc-shine\)" class="gc-shimmer gc-anim" style="animation:gc-sweep /);
  assert.match(svg, /@keyframes gc-sweep\{to\{transform:translateX\(1920px\)\}\}/);
});

test('only trace puts a class on the frame; other effects leave the border still', () => {
  const data = { title: 'Languages', subtitle: 'bytes', labels: ['TS'], values: [9] };
  for (const animation of ['spin', 'orbit', 'wobble', 'float', 'breath', 'pulse']) {
    const svg = renderChart('languages', data, 'dark', {
      style: 'bars', config: liveConfig(new URLSearchParams(`animation=${animation}`))
    });
    assert.doesNotMatch(svg, /<rect x="\.5"[^>]*class=/, animation);
  }
});

test('animated accents and icon carry the animation class, not the body', () => {
  const data = { title: 'Languages', subtitle: 'bytes', labels: ['TS'], values: [9] };
  const cfg = liveConfig(new URLSearchParams('animation=spin&icon=chart'));
  const svg = renderChart('languages', data, 'dark', { style: 'bars', config: cfg });
  assert.match(svg, /<circle cx="930" cy="0" r="170" fill="#e08a63" fill-opacity="\.07" class="gc-spin gc-anim"\/>/);
  assert.match(svg, /<g class="gc-spin gc-anim"><g transform=/);
});

test('animation none renders no animation wrappers', () => {
  const data = { title: 'Activity', subtitle: 'last 14 days', labels: [], values: [2, 5] };
  const svg = renderChart('activity', data, 'dark', { config: liveConfig(new URLSearchParams()) });
  assert.doesNotMatch(svg, /class=""/);
  assert.doesNotMatch(svg, /<g class=/);
  assert.doesNotMatch(svg, /gc-shine/);
});
