import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatCount, fetchGitHubStats, renderStatsTile, renderStatsBadge,
  renderStatsCard, renderStatsCompact, renderUnavailable
} from '../worker/src/stats.js';
import { liveConfig } from '../worker/src/live-config.js';

const sample = {
  login: 'benoitpetit', name: 'Benoit', bio: 'Developer',
  followers: 1200, repos: 42, stars: 12500, forks: 320, gists: 7
};

test('formatCount keeps small numbers and compacts large ones', () => {
  assert.equal(formatCount(0), '0');
  assert.equal(formatCount(942), '942');
  assert.equal(formatCount(1200), '1.2k');
  assert.equal(formatCount(1250000), '1.3M');
});

test('fetchGitHubStats reads the profile and sums repository stars and forks', async () => {
  const calls = [];
  const fakeFetch = async (url) => {
    calls.push(url);
    if (url === 'https://api.github.com/users/benoitpetit') {
      return new Response(JSON.stringify({
        login: 'benoitpetit', name: 'Benoit', bio: 'Developer',
        followers: 42, public_repos: 2, public_gists: 7
      }), { status: 200 });
    }
    if (url.includes('/users/benoitpetit/repos')) {
      return new Response(JSON.stringify([
        { stargazers_count: 10, forks_count: 2 },
        { stargazers_count: 5, forks_count: 1 }
      ]), { status: 200 });
    }
    return new Response('', { status: 404 });
  };
  const stats = await fetchGitHubStats('benoitpetit', {}, fakeFetch);
  assert.deepEqual(stats, {
    login: 'benoitpetit', name: 'Benoit', bio: 'Developer',
    followers: 42, repos: 2, stars: 15, forks: 3, gists: 7
  });
  assert.equal(calls.length, 2);
});

test('fetchGitHubStats returns null for an unknown user', async () => {
  const fakeFetch = async () => new Response('', { status: 404 });
  assert.equal(await fetchGitHubStats('nobody-xyz', {}, fakeFetch), null);
});

test('fetchGitHubStats falls back to the public API when the token is refused', async () => {
  const authCalls = [];
  const fakeFetch = async (url, options) => {
    const authenticated = !!options?.headers?.Authorization;
    authCalls.push(authenticated);
    if (authenticated) return new Response('rate limited', { status: 403 });
    if (url.endsWith('/users/octocat')) {
      return new Response(JSON.stringify({
        login: 'octocat', name: 'The Octocat',
        followers: 9, public_repos: 8, public_gists: 1
      }), { status: 200 });
    }
    if (url.includes('/repos')) {
      return new Response(JSON.stringify([{ stargazers_count: 7, forks_count: 2 }]), { status: 200 });
    }
    return new Response('', { status: 404 });
  };
  const stats = await fetchGitHubStats('octocat', { GITHUB_TOKEN: 'test-token' }, fakeFetch);
  assert.equal(stats.stars, 7);
  assert.equal(stats.followers, 9);
  assert.deepEqual(authCalls, [true, false, false]);
});

test('an unknown user is not retried anonymously', async () => {
  let calls = 0;
  const fakeFetch = async () => { calls++; return new Response('', { status: 404 }); };
  assert.equal(await fetchGitHubStats('nobody-xyz', { GITHUB_TOKEN: 'test-token' }, fakeFetch), null);
  assert.equal(calls, 1);
});

test('stats tile shows the username and live counters in both themes', () => {
  const stats = {
    login: 'benoitpetit', name: 'Benoit', bio: 'Developer',
    followers: 1200, repos: 42, stars: 12500, forks: 320, gists: 7
  };
  const dark = renderStatsTile(stats, 'dark');
  const light = renderStatsTile(stats, 'light');
  for (const svg of [dark, light]) {
    assert.match(svg, /^<svg xmlns=/);
    assert.match(svg, /@benoitpetit/);
    assert.match(svg, /1\.2k/);
    assert.match(svg, /12\.5k/);
    assert.match(svg, /FOLLOWERS/);
    assert.match(svg, /STARS/);
  }
  assert.notEqual(dark, light);
  assert.match(light, /stroke="#d4d4ce"/);
});

test('card and compact views give the collection two more shapes', () => {
  const card = renderStatsCard(sample, 'dark');
  const compact = renderStatsCompact(sample, 'light');
  assert.match(card, /width="480" height="200"/);
  assert.match(card, /@benoitpetit/);
  assert.match(card, /1\.2k/);
  assert.match(compact, /width="960" height="120"/);
  assert.match(compact, /12\.5k/);
  assert.match(compact, /stroke="#d4d4ce"/);
});

test('unavailable profiles render a readable SVG instead of a broken image', () => {
  for (const kind of ['tile', 'card', 'compact', 'badge']) {
    const svg = renderUnavailable(kind, 'dark', 'Profile not found');
    assert.match(svg, /^<svg xmlns=/);
    assert.match(svg, /Profile not found/);
  }
});

test('stats views accept the same overrides as the configurator', () => {
  const cfg = liveConfig(new URLSearchParams(
    'accent=%2300aaff&font=serif&animation=pulse&title=Mes+stats&subtitle=Projet&icon=star&chips=FANS,DEPOTS,ETOILES'
  ));
  const tile = renderStatsTile(sample, 'dark', cfg);
  assert.match(tile, /#00aaff/);
  assert.match(tile, /Mes stats/);
  assert.match(tile, /Georgia/);
  assert.match(tile, /gs-pulse/);
  assert.match(tile, /FANS/);
  const badge = renderStatsBadge(sample, 'dark', cfg);
  assert.match(badge, /Mes stats/);
});

test('long subtitles are truncated before the metric columns', () => {
  const cfg = liveConfig(new URLSearchParams({ subtitle: 'A very long subtitle '.repeat(8) }));
  const svg = renderStatsTile(sample, 'dark', cfg);
  assert.match(svg, />A very long subtitle A very long subtitle…<\/text>/);
});

test('stats badge is a real engine badge with the star count', () => {
  const svg = renderStatsBadge({ stars: 12500 }, 'dark');
  assert.match(svg, /^<svg xmlns=/);
  assert.match(svg, /12\.5k stars/);
  assert.match(svg, /<title/);
  assert.match(svg, /width="[0-9]+" height="34"/);
});
test('a custom stats metric badge preserves its live value when the label changes', () => {
  const config = liveConfig(new URLSearchParams({ metric: 'followers', title: 'Community' }));
  const svg = renderStatsBadge({ followers: 42, stars: 900 }, 'light', config);
  assert.match(svg, /<title[^>]*>Community: 42<\/title>/);
});
