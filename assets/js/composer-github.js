import { STATUS_CATALOG } from './status-catalog.js';

const OWNER_PATTERN = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;
const REPO_PATTERN = /^[A-Za-z0-9._-]{1,100}$/;
const TOPIC_CATEGORIES = new Set(['Frameworks', 'Tools', 'AI & Agents']);
const RESERVED_REPOSITORY_PATHS = new Set([
  'about', 'codespaces', 'collections', 'contact', 'explore', 'features',
  'login', 'logout', 'marketplace', 'new', 'notifications', 'orgs',
  'organizations', 'pricing', 'search', 'settings', 'site', 'sponsors',
  'topics', 'trending', 'user', 'users'
]);
const GIT_FORGE_HOSTS = new Map([
  ['bitbucket.org', 'bitbucket'],
  ['codeberg.org', 'codeberg'],
  ['gitea.com', 'gitea'],
  ['git.sr.ht', 'sourcehut'],
  ['gitlab.com', 'gitlab']
]);
const GIT_PATH_SEGMENT_PATTERN = /^[A-Za-z0-9_~][A-Za-z0-9._~-]{0,99}$/;
const SELF_HOSTED_GIT_HOST_PATTERN = /(?:^|[.-])(?:git|gitlab|gitea|forgejo|gogs|forge|bitbucket|sourcehut)(?:[.-]|$)/i;
const RESERVED_FORGE_ROOT_PATHS = new Set([
  'about', 'admin', 'api', 'dashboard', 'explore', 'help', 'login',
  'logout', 'marketplace', 'new', 'notifications', 'pricing', 'search',
  'settings', 'site', 'sponsors', 'topics', 'trending', 'user', 'users'
]);
const normalizeName = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9]/g, '');
const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

function apiError(response) {
  if (response.status === 404) return 'not-found';
  if (response.status === 429
    || response.status === 403 && response.headers?.get?.('x-ratelimit-remaining') === '0') {
    return 'rate-limited';
  }
  return 'unavailable';
}

function count(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

/**
 * Accepts a public GitHub repository root, not an arbitrary URL or subpage.
 * Query strings and fragments are ignored; an optional `.git` suffix is removed.
 */
export function parseGitHubRepositoryUrl(input) {
  if (typeof input !== 'string' || !input.trim()) return null;

  const literal = input.trim();
  const literalMatch = literal.match(/^https:\/\/github\.com\/([^/?#]+)\/([^/?#]+)\/?(?:[?#].*)?$/i);
  if (!literalMatch) return null;

  let url;
  try {
    url = new URL(literal);
  } catch {
    return null;
  }

  if (url.protocol !== 'https:' || url.hostname.toLowerCase() !== 'github.com'
    || url.username || url.password || url.port) return null;

  const owner = literalMatch[1];
  const repo = literalMatch[2].replace(/\.git$/i, '');
  if (!OWNER_PATTERN.test(owner)
    || !REPO_PATTERN.test(repo)
    || ['.', '..'].includes(repo)
    || RESERVED_REPOSITORY_PATHS.has(owner.toLowerCase())) return null;

  return { owner, repo, url: `https://github.com/${owner}/${repo}` };
}

/**
 * Accepts repository page URLs from supported public forges and self-hosted
 * Gitea/Forgejo-style hosts. Self-hosted URLs are checked by shape only;
 * private instances cannot be verified without their credentials.
 */
export function parseGitRepositoryUrl(input) {
  if (typeof input !== 'string' || !input.trim()) return null;

  const literal = input.trim();
  if (!/^https?:\/\//i.test(literal)) return null;

  let url;
  try {
    url = new URL(literal);
  } catch {
    return null;
  }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null;

  const hostname = url.hostname.toLowerCase().replace(/\.$/, '');
  if (hostname === 'github.com') {
    const github = parseGitHubRepositoryUrl(literal);
    return github ? { provider: 'github', ...github } : null;
  }

  const knownProvider = GIT_FORGE_HOSTS.get(hostname);
  const isSelfHostedForge = !knownProvider
    && (SELF_HOSTED_GIT_HOST_PATTERN.test(hostname) || hostname === 'localhost');
  if (!knownProvider && !isSelfHostedForge) return null;
  if (knownProvider && (url.protocol !== 'https:' || url.port)) return null;

  if (url.pathname.includes('//')) return null;
  const rawSegments = url.pathname.split('/').slice(1);
  if (rawSegments.at(-1) === '') rawSegments.pop();
  if (rawSegments.length < 2 || rawSegments.some((segment) => !segment)) return null;

  let segments;
  try {
    segments = rawSegments.map((segment) => decodeURIComponent(segment));
  } catch {
    return null;
  }
  if (segments.some((segment) => /[\/\\\u0000]/.test(segment)
    || !GIT_PATH_SEGMENT_PATTERN.test(segment)
    || segment === '.' || segment === '..')) return null;

  if (knownProvider === 'gitlab') {
    if (segments.includes('-') || RESERVED_FORGE_ROOT_PATHS.has(segments[0].toLowerCase())) return null;
  } else if (segments.length !== 2) {
    return null;
  } else if (knownProvider && RESERVED_FORGE_ROOT_PATHS.has(segments[0].toLowerCase())) {
    return null;
  }

  if (knownProvider === 'sourcehut' && !segments[0].startsWith('~')) return null;

  const repo = segments.at(-1).replace(/\.git$/i, '');
  if (!REPO_PATTERN.test(repo) || ['.', '..'].includes(repo)) return null;
  const owner = segments.slice(0, -1).join('/');
  const path = [...segments.slice(0, -1), repo].map(encodeURIComponent).join('/');
  const provider = knownProvider || 'self-hosted';

  return {
    provider,
    owner,
    repo,
    url: `${url.protocol}//${url.host}/${path}`
  };
}

/** Tracks the current repository input so stale lookup responses cannot be applied. */
export function createRepositoryRequestGuard() {
  let sequence = 0;
  let currentValue = '';

  return {
    begin(value) {
      currentValue = value;
      return Object.freeze({ sequence: ++sequence, value });
    },
    invalidate(value) {
      currentValue = value;
      sequence++;
    },
    isCurrent(request, value) {
      return request?.sequence === sequence
        && request.value === currentValue
        && request.value === value;
    }
  };
}

/**
 * Reads only the public GitHub repository and language endpoints.
 * The fetch implementation is injectable so tests never call the network.
 */
export async function fetchGitHubRepository(input, { fetchImpl = fetch } = {}) {
  const parsed = parseGitHubRepositoryUrl(input);
  if (!parsed) return { ok: false, error: 'invalid-url' };

  const headers = { Accept: 'application/vnd.github+json' };
  const base = `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(parsed.repo)}`;

  try {
    const repositoryResponse = await fetchImpl(base, { headers });
    if (!repositoryResponse.ok) return { ok: false, error: apiError(repositoryResponse) };
    const repositoryData = await repositoryResponse.json();
    if (!isRecord(repositoryData) || !isRecord(repositoryData.owner)
      || typeof repositoryData.owner.login !== 'string' || typeof repositoryData.name !== 'string') {
      return { ok: false, error: 'unavailable' };
    }

    const languagesResponse = await fetchImpl(`${base}/languages`, { headers });
    if (!languagesResponse.ok) return { ok: false, error: apiError(languagesResponse) };
    const languagesData = await languagesResponse.json();
    if (!isRecord(languagesData)) return { ok: false, error: 'unavailable' };

    const languages = Object.entries(languagesData)
      .filter(([, bytes]) => Number.isFinite(Number(bytes)) && Number(bytes) >= 0)
      .map(([name, bytes]) => ({ name, bytes: Number(bytes) }));
    const sourceLicense = repositoryData.license;

    return {
      ok: true,
      repository: {
        owner: repositoryData.owner.login,
        repo: repositoryData.name,
        url: `https://github.com/${repositoryData.owner.login}/${repositoryData.name}`,
        topics: Array.isArray(repositoryData.topics)
          ? repositoryData.topics.filter((topic) => typeof topic === 'string')
          : [],
        languages,
        license: isRecord(sourceLicense)
          ? {
            spdxId: typeof sourceLicense.spdx_id === 'string' ? sourceLicense.spdx_id : '',
            name: typeof sourceLicense.name === 'string' ? sourceLicense.name : ''
          }
          : null,
        stars: count(repositoryData.stargazers_count),
        forks: count(repositoryData.forks_count),
        openIssues: count(repositoryData.open_issues_count),
        hasIssues: repositoryData.has_issues === true
      }
    };
  } catch {
    return { ok: false, error: 'unavailable' };
  }
}

function catalogDescriptor(item, href) {
  return {
    key: `catalog:${item.id}`,
    kind: 'catalog',
    name: item.name,
    href,
    catalogId: item.id,
    config: item.config,
    darkFile: item.dark,
    lightFile: item.light
  };
}

function statusDescriptor(type, repository) {
  const status = STATUS_CATALOG.find((item) => item.type === type);
  if (!status) return null;
  return {
    key: `status:${type}`,
    kind: 'live-status',
    name: status.name,
    href: repository.url,
    statusParams: { type, user: repository.owner, repo: repository.repo }
  };
}

/**
 * Builds an ordered, bounded suggestion set from exact catalog matches.
 */
export function recommendRepositoryBadges(repository, badgeManifest) {
  if (!repository || !Array.isArray(badgeManifest)) return [];

  const recommendations = [];
  const seenCatalog = new Set();
  const addCatalog = (entry) => {
    if (!entry || seenCatalog.has(entry.id)) return false;
    seenCatalog.add(entry.id);
    recommendations.push(catalogDescriptor(entry, repository.url));
    return true;
  };

  const languageEntries = (Array.isArray(repository.languages) ? repository.languages : [])
    .filter((language) => language && typeof language.name === 'string')
    .slice()
    .sort((a, b) => count(b.bytes) - count(a.bytes));
  const seenLanguages = new Set();
  let matchedLanguages = 0;
  for (const language of languageEntries) {
    const languageKey = language.name.toLowerCase();
    if (seenLanguages.has(languageKey)) continue;
    seenLanguages.add(languageKey);
    const entry = badgeManifest.find((badge) => badge.category === 'Languages'
      && badge.name.toLowerCase() === language.name.toLowerCase());
    if (!entry) continue;
    if (addCatalog(entry)) matchedLanguages++;
    if (matchedLanguages === 3) break;
  }

  let matchedTopics = 0;
  for (const topic of repository.topics) {
    const normalizedTopic = normalizeName(topic);
    if (!normalizedTopic) continue;
    const entry = badgeManifest.find((badge) => TOPIC_CATEGORIES.has(badge.category)
      && normalizeName(badge.name) === normalizedTopic);
    if (!entry || seenCatalog.has(entry.id)) continue;
    addCatalog(entry);
    matchedTopics++;
    if (matchedTopics === 3) break;
  }

  if (repository.license && (repository.license.spdxId || repository.license.name)) {
    const license = statusDescriptor('license', repository);
    if (license) recommendations.push(license);
  }
  for (const type of ['stars', 'forks']) {
    const status = statusDescriptor(type, repository);
    if (status) recommendations.push(status);
  }
  if (repository.hasIssues) {
    const issues = statusDescriptor('issues', repository);
    if (issues) recommendations.push(issues);
  }

  return recommendations;
}
