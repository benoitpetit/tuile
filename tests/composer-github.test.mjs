import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

let composer;
try {
  composer = await import('../assets/js/composer-github.js');
} catch (error) {
  if (error.code !== 'ERR_MODULE_NOT_FOUND'
    || !error.url?.endsWith('/assets/js/composer-github.js')) throw error;
}

function implementation() {
  assert.ok(composer, 'assets/js/composer-github.js must exist and export its public API');
  return composer;
}

const jsonResponse = (body, status = 200, headers = {}) => new Response(
  JSON.stringify(body), { status, headers }
);

const manifest = JSON.parse(await readFile(new URL('../badges/manifest.json', import.meta.url), 'utf8'));

test('GitHub repository URLs are canonicalized without accepting subpaths', () => {
  const { parseGitHubRepositoryUrl } = implementation();

  assert.deepEqual(parseGitHubRepositoryUrl(' https://github.com/Acme/widget.git/ '), {
    owner: 'Acme',
    repo: 'widget',
    url: 'https://github.com/Acme/widget'
  });
  assert.deepEqual(parseGitHubRepositoryUrl('https://github.com/acme/widget?tab=readme#readme'), {
    owner: 'acme',
    repo: 'widget',
    url: 'https://github.com/acme/widget'
  });
});

test('GitHub repository URL parsing rejects unsafe hosts and non-repository paths', () => {
  const { parseGitHubRepositoryUrl } = implementation();

  for (const input of [
    'http://github.com/acme/widget',
    'https://github.com.evil.example/acme/widget',
    'https://user:pass@github.com/acme/widget',
    'https://github.com/acme/widget/tree/main',
    'https://github.com/acme',
    'https://github.com/acme/..'
  ]) {
    assert.equal(parseGitHubRepositoryUrl(input), null, input);
  }
});

test('Git repository URLs recognize common forges and self-hosted Gitea repositories', () => {
  const { parseGitRepositoryUrl } = implementation();
  assert.equal(typeof parseGitRepositoryUrl, 'function');

  assert.deepEqual(parseGitRepositoryUrl('https://codeberg.org/Acme/widget.git'), {
    provider: 'codeberg',
    owner: 'Acme',
    repo: 'widget',
    url: 'https://codeberg.org/Acme/widget'
  });
  assert.deepEqual(parseGitRepositoryUrl('https://gitlab.com/Acme/tools/widget'), {
    provider: 'gitlab',
    owner: 'Acme/tools',
    repo: 'widget',
    url: 'https://gitlab.com/Acme/tools/widget'
  });
  assert.deepEqual(parseGitRepositoryUrl('http://git.intra:3000/Acme/widget.git'), {
    provider: 'self-hosted',
    owner: 'Acme',
    repo: 'widget',
    url: 'http://git.intra:3000/Acme/widget'
  });
});

test('Git repository URL parsing rejects non-repository pages and unsafe addresses', () => {
  const { parseGitRepositoryUrl } = implementation();
  assert.equal(typeof parseGitRepositoryUrl, 'function');

  for (const input of [
    'https://github.com',
    'https://github.com/acme',
    'https://github.com/acme/widget/tree/main',
    'https://www.example.com',
    'https://www.example.com/about/team',
    'https://notgit.example.com/acme/widget',
    'https://digit.example.com/acme/widget',
    'https://docs.local/acme/widget',
    'https://codeberg.org:8443/acme/widget',
    'https://user:pass@git.intra/acme/widget',
    'javascript:alert(1)',
    'https://git.intra/acme%2Fteam/widget'
  ]) {
    assert.equal(parseGitRepositoryUrl(input), null, input);
  }
});

test('Git repository URL parsing rejects reserved routes on self-hosted forges', () => {
  const { parseGitRepositoryUrl } = implementation();

  for (const input of [
    'https://gitea.example.com/user/login',
    'https://forgejo.example.com/explore/code',
    'https://git.intra/api/v1'
  ]) {
    assert.equal(parseGitRepositoryUrl(input), null, input);
  }
});

test('malformed GitHub URL spellings and reserved pages are rejected before fetching', async () => {
  const { fetchGitHubRepository } = implementation();
  const rejected = [
    'https:github.com/acme/widget',
    'https://github.com/acme//widget',
    'https://github.com/topics/javascript',
    'https://github.com/marketplace/actions'
  ];

  for (const input of rejected) {
    let calls = 0;
    const result = await fetchGitHubRepository(input, {
      fetchImpl: async () => { calls++; throw new Error('must not fetch'); }
    });
    assert.deepEqual(result, { ok: false, error: 'invalid-url' }, input);
    assert.equal(calls, 0, input);
  }
});

test('GitHub API lookup returns complete public repository and language metadata', async () => {
  const { fetchGitHubRepository } = implementation();
  const requests = [];
  const fetchImpl = async (url, options) => {
    requests.push({ url, options });
    if (url.endsWith('/languages')) {
      return jsonResponse({ TypeScript: 1200, JavaScript: 500 });
    }
    return jsonResponse({
      owner: { login: 'Acme' },
      name: 'widget',
      html_url: 'https://github.com/Acme/widget',
      topics: ['react', 'vite'],
      license: { spdx_id: 'MIT', name: 'MIT License' },
      stargazers_count: 12,
      forks_count: 3,
      open_issues_count: 2,
      has_issues: true
    });
  };

  const result = await fetchGitHubRepository('https://github.com/Acme/widget', { fetchImpl });

  assert.deepEqual(result, {
    ok: true,
    repository: {
      owner: 'Acme',
      repo: 'widget',
      url: 'https://github.com/Acme/widget',
      topics: ['react', 'vite'],
      languages: [
        { name: 'TypeScript', bytes: 1200 },
        { name: 'JavaScript', bytes: 500 }
      ],
      license: { spdxId: 'MIT', name: 'MIT License' },
      stars: 12,
      forks: 3,
      openIssues: 2,
      hasIssues: true
    }
  });
  assert.deepEqual(requests.map(({ url }) => url), [
    'https://api.github.com/repos/Acme/widget',
    'https://api.github.com/repos/Acme/widget/languages'
  ]);
  assert.ok(requests.every(({ options }) => options.headers.Accept === 'application/vnd.github+json'));
});

test('invalid repository URLs never trigger a GitHub API request', async () => {
  const { fetchGitHubRepository } = implementation();
  let calls = 0;

  const result = await fetchGitHubRepository('https://github.com/acme/widget/issues', {
    fetchImpl: async () => { calls++; throw new Error('must not fetch'); }
  });

  assert.deepEqual(result, { ok: false, error: 'invalid-url' });
  assert.equal(calls, 0);
});

test('GitHub API failures map to readable repository errors', async () => {
  const { fetchGitHubRepository } = implementation();
  const cases = [
    { status: 404, headers: {}, error: 'not-found' },
    { status: 429, headers: {}, error: 'rate-limited' },
    { status: 403, headers: { 'x-ratelimit-remaining': '0' }, error: 'rate-limited' },
    { status: 403, headers: { 'x-ratelimit-remaining': '1' }, error: 'unavailable' },
    { status: 500, headers: {}, error: 'unavailable' }
  ];

  for (const { status, headers, error } of cases) {
    const result = await fetchGitHubRepository('https://github.com/acme/widget', {
      fetchImpl: async () => jsonResponse({ message: 'failure' }, status, headers)
    });
    assert.deepEqual(result, { ok: false, error }, `status ${status}, remaining ${headers['x-ratelimit-remaining']}`);
  }

  const networkFailure = await fetchGitHubRepository('https://github.com/acme/widget', {
    fetchImpl: async () => { throw new Error('network down'); }
  });
  assert.deepEqual(networkFailure, { ok: false, error: 'unavailable' });
});

test('changing the repository URL invalidates an earlier pending import', () => {
  const createGuard = implementation().createRepositoryRequestGuard;
  assert.equal(typeof createGuard, 'function');
  if (typeof createGuard !== 'function') return;

  const guard = createGuard();
  const request = guard.begin('https://github.com/acme/old');

  assert.equal(guard.isCurrent(request, 'https://github.com/acme/old'), true);
  guard.invalidate('https://github.com/acme/new');
  assert.equal(guard.isCurrent(request, 'https://github.com/acme/new'), false);
  assert.equal(guard.isCurrent(request, 'https://github.com/acme/old'), false);

  const latest = guard.begin('https://github.com/acme/new');
  assert.equal(guard.isCurrent(latest, 'https://github.com/acme/new'), true);
  assert.equal(guard.isCurrent(latest, 'https://github.com/acme/other'), false);
});

test('malformed GitHub responses are unavailable instead of partial metadata', async () => {
  const { fetchGitHubRepository } = implementation();
  const malformed = await fetchGitHubRepository('https://github.com/acme/widget', {
    fetchImpl: async () => new Response('{bad json', { status: 200 })
  });
  assert.deepEqual(malformed, { ok: false, error: 'unavailable' });

  const missingLanguages = await fetchGitHubRepository('https://github.com/acme/widget', {
    fetchImpl: async (url) => url.endsWith('/languages')
      ? jsonResponse({}, 502)
      : jsonResponse({ owner: { login: 'acme' }, name: 'widget', has_issues: false })
  });
  assert.deepEqual(missingLanguages, { ok: false, error: 'unavailable' });
});

test('recommendations use the largest known languages, matching topics and supported live badges', () => {
  const { recommendRepositoryBadges } = implementation();
  const repository = {
    owner: 'Acme',
    repo: 'widget',
    url: 'https://github.com/Acme/widget',
    topics: ['react', 'vite', 'docker', 'tailwindcss', 'unknown', 'react'],
    languages: [
      { name: 'TypeScript', bytes: 1000 },
      { name: 'JavaScript', bytes: 900 },
      { name: 'Python', bytes: 800 },
      { name: 'Rust', bytes: 700 },
      { name: 'Unknown', bytes: 600 }
    ],
    license: { spdxId: 'MIT', name: 'MIT License' },
    stars: 12,
    forks: 3,
    openIssues: 2,
    hasIssues: true
  };

  const recommendations = recommendRepositoryBadges(repository, manifest);
  const catalogItems = recommendations.filter(({ kind }) => kind === 'catalog');
  const liveItems = recommendations.filter(({ kind }) => kind === 'live-status');

  assert.deepEqual(catalogItems.map(({ catalogId }) => catalogId), [
    'typescript-chip', 'javascript-chip', 'python-flat',
    'react-chip', 'vite-outline', 'docker-flat'
  ]);
  assert.ok(catalogItems.every((item) => manifest.some(({ id }) => id === item.catalogId)));
  assert.ok(catalogItems.every((item) => item.darkFile && item.lightFile && item.config));
  assert.deepEqual(liveItems.map(({ statusParams }) => statusParams.type), [
    'license', 'stars', 'forks', 'issues'
  ]);
  assert.ok(recommendations.every(({ href }) => href === repository.url));
  assert.ok(recommendations.every(({ kind, statusParams }) => kind !== 'live-status'
    || statusParams.user === 'Acme' && statusParams.repo === 'widget'));
});

test('recommendations omit unavailable license and issue badges and tolerate unknown metadata', () => {
  const { recommendRepositoryBadges } = implementation();
  const recommendations = recommendRepositoryBadges({
    owner: 'Acme',
    repo: 'empty',
    url: 'https://github.com/Acme/empty',
    topics: ['unknown'],
    languages: [{ name: 'Unknown', bytes: 10 }],
    license: null,
    stars: 0,
    forks: 0,
    openIssues: 0,
    hasIssues: false
  }, manifest);

  assert.deepEqual(recommendations.map(({ kind, statusParams }) => (
    kind === 'live-status' ? statusParams.type : kind
  )), ['stars', 'forks']);
});

test('recommendations count distinct languages and require an identified license', () => {
  const { recommendRepositoryBadges } = implementation();
  const recommendations = recommendRepositoryBadges({
    owner: 'Acme',
    repo: 'duplicates',
    url: 'https://github.com/Acme/duplicates',
    topics: [],
    languages: [
      { name: 'TypeScript', bytes: 100 },
      { name: 'TypeScript', bytes: 90 },
      { name: 'JavaScript', bytes: 80 },
      { name: 'Python', bytes: 70 },
      { name: 'Rust', bytes: 60 }
    ],
    license: {},
    stars: 0,
    forks: 0,
    openIssues: 0,
    hasIssues: false
  }, manifest);

  assert.deepEqual(recommendations.filter(({ kind }) => kind === 'catalog').map(({ catalogId }) => catalogId), [
    'typescript-chip', 'javascript-chip', 'python-flat'
  ]);
  assert.ok(!recommendations.some(({ kind, statusParams }) => kind === 'live-status'
    && statusParams.type === 'license'));
});
