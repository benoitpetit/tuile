import { STATUS_CATALOG } from './status-catalog.js';
import { normalizeGiteaHost } from './gitea-host.js';

const REPOSITORY_FREE_TYPES = new Set([
  'service', 'package', 'uptime', 'jenkins-build', 'nuget-version', 'discord-online'
]);
const OWNER_PATTERN = /^[A-Za-z0-9-]{1,39}$/;
const REPO_PATTERN = /^[A-Za-z0-9._-]{1,100}$/;
const FIELD_PATTERNS = {
  workflow: /^[\w.-]+$/,
  branch: /^[\w./-]{1,255}$/,
  environment: /^[\w ./_-]{1,255}$/,
  pr: /^[1-9]\d{0,14}$/,
  channel: /^(stable|prerelease|tag)$/,
  package: /^(?:@[\w.~-]+\/)?[\w.~-]+$/,
  registry: /^(npm|pypi|crates)$/,
  'nuget-package': /^[A-Za-z0-9][A-Za-z0-9_.-]{0,127}$/,
  server: /^\d{1,20}$/
};

function valueOf(params, key) {
  const value = typeof params?.get === 'function' ? params.get(key) : params?.[key];
  return typeof value === 'string' ? value : '';
}

function publicHostname(hostname) {
  const host = hostname.replace(/\.+$/, '').toLowerCase();
  return !host.startsWith('[')
    && !/^[\d.]+$/.test(host)
    && host !== 'localhost'
    && !host.endsWith('.localhost')
    && !host.endsWith('.local')
    && !host.endsWith('.internal');
}

function publicSite(value) {
  if (!/^https:\/\/[^\s/]+$/.test(value)) return false;
  try {
    const url = new URL(value);
    return !url.username && !url.password && publicHostname(url.hostname);
  } catch {
    return false;
  }
}

function validJenkinsJob(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:' || url.username || url.password || !publicHostname(url.hostname)
    || url.search || url.hash) return false;
  const segments = url.pathname.split('/').filter(Boolean);
  return segments.length >= 4
    && segments[0] === 'job'
    && segments.at(-2) === 'api'
    && segments.at(-1) === 'json';
}

/** Returns the same validation message used by the editor, or null when safe to apply. */
export function validateStatusParams(params) {
  const type = valueOf(params, 'type');
  const entry = STATUS_CATALOG.find((item) => item.type === type);
  if (!entry) return 'Choose a supported status type.';

  const user = valueOf(params, 'user').trim().replace(/^@/, '');
  const repo = valueOf(params, 'repo').trim();
  if (!REPOSITORY_FREE_TYPES.has(type)
    && (!OWNER_PATTERN.test(user)
      || !REPO_PATTERN.test(repo)
      || repo === '.'
      || repo === '..')) {
    return 'Enter a valid owner and repository.';
  }

  for (const field of entry.fields || []) {
    const value = valueOf(params, field).trim();
    if (!value) continue;
    const pattern = type === 'nuget-version' && field === 'package'
      ? FIELD_PATTERNS['nuget-package']
      : FIELD_PATTERNS[field];
    if (value.length > 255 || pattern && !pattern.test(value) || ['.', '..'].includes(value)) {
      if (field === 'workflow') return 'Enter a workflow file name or ID.';
      if (field === 'pr') return 'Enter a valid pull request number.';
      if (field === 'job') return 'Enter a public https Jenkins job URL.';
      if (field === 'server') return 'Enter a numeric Discord server ID.';
      return `Enter a valid ${field}.`;
    }
    if (field === 'site' && !publicSite(value)) {
      return 'Preview: set an https:// URL.';
    }
    if (field === 'job' && !validJenkinsJob(value)) {
      return 'Enter a public https Jenkins job URL.';
    }
    if (field === 'host' && !normalizeGiteaHost(value)) return 'Enter a valid Gitea or Forgejo host.';
  }

  const required = {
    'jenkins-build': ['job'],
    'nuget-version': ['package'],
    'discord-online': ['server']
  };
  for (const field of required[type] || []) {
    if (!valueOf(params, field).trim()) {
      if (type === 'discord-online') return 'Enter a numeric Discord server ID.';
      if (type === 'jenkins-build') return 'Enter a public https Jenkins job URL.';
      return 'Preview: set a package name.';
    }
  }
  const packageName = valueOf(params, 'package');
  if (type === 'package' && !packageName) return 'Preview: set a name.';

  const site = valueOf(params, 'site');
  if (type === 'uptime' && !publicSite(site)) {
    return 'Preview: set an https:// URL.';
  }

  return null;
}
