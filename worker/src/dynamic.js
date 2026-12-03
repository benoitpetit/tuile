/**
 * Badges dynamiques à source arbitraire, dans l'esprit de shields.io.
 * Le Worker fait la requête côté serveur (une image ne peut pas le faire),
 * avec une frontière SSRF stricte et un corps borné.
 */
import { renderBadge } from '../../assets/js/tile-engine.js';
import { liveConfig } from './live-config.js';
import { NAMED_COLORS } from './live-badge.js';

export const DYNAMIC_KINDS = ['json', 'xml', 'yaml', 'toml', 'regex'];
const MAX_BYTES = 1_000_000;
const MAX_PATTERN = 256;
const TIMEOUT_MS = 5000;

export function isPublicUrl(value) {
  const raw = String(value || '');
  if (!/^https:\/\/[^\s/]+/i.test(raw)) return false;
  let url;
  try { url = new URL(raw); } catch { return false; }
  if (url.username || url.password) return false;
  if (url.port && url.port !== '443') return false;
  const host = url.hostname.replace(/\.+$/, '').toLowerCase();
  return !host.startsWith('[') && !/^[\d.]+$/.test(host)
    && host.length <= 253
    && host !== 'localhost' && !host.endsWith('.localhost')
    && !host.endsWith('.local') && !host.endsWith('.internal');
}

export function clampCacheSeconds(value) {
  const seconds = Number(value);
  if (!value || !Number.isFinite(seconds) || seconds <= 0) return 300;
  return Math.min(3600, Math.max(60, Math.floor(seconds)));
}

async function readBounded(response) {
  if (!response.body?.getReader) return await response.text();
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel();
      throw new Error('Response too large');
    }
    text += decoder.decode(value, { stream: true });
  }
  return text + decoder.decode();
}

const stripScalar = (value) => String(value ?? '')
  .trim().replace(/^(['"])(.*)\1$/, '$2');

function pathParts(query) {
  return String(query || '').trim().replace(/^\$/, '')
    .replace(/\[(\d+|\*)\]/g, '.$1')
    .split('.').filter(Boolean)
    .map((part) => (/^\d+$/.test(part) ? Number(part) : part));
}

function atPath(data, query) {
  if (!String(query || '').trim() || query === '$') {
    return typeof data === 'string' ? data : JSON.stringify(data);
  }
  let current = data;
  for (const part of pathParts(query)) {
    if (current == null) return undefined;
    if (part === '*') current = Array.isArray(current) ? current[0] : Object.values(current)[0];
    else current = current[part];
  }
  return current;
}

function decodeEntities(text) {
  return String(text)
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'").replace(/&amp;/g, '&');
}

const localName = (tag) => tag.replace(/^[A-Za-z_][\w.-]*:/, '').toLowerCase();

function findElement(xml, name, depth = 0) {
  if (depth > 4) return null;
  const pattern = /<((?:[\w.-]+:)?[\w.-]+)([^>]*)>([\s\S]*?)<\/\1>/gi;
  let match;
  while ((match = pattern.exec(xml))) {
    if (name === '*' || localName(match[1]) === name.toLowerCase()) {
      return { attrs: match[2], content: match[3] };
    }
  }
  // The first match may be a container: descend until the requested tag appears.
  pattern.lastIndex = 0;
  while ((match = pattern.exec(xml))) {
    const nested = findElement(match[3], name, depth + 1);
    if (nested) return nested;
  }
  return null;
}

function attributeValue(attrs, name) {
  const match = new RegExp(`(?:^|\\s)(?:[\\w.-]+:)?${name}\\s*=\\s*["']([^"']*)["']`, 'i')
    .exec(String(attrs || ''));
  return match ? decodeEntities(match[1]) : undefined;
}

function xmlValue(text, query) {
  if (!String(query || '').trim()) return decodeEntities(text.replace(/<[^>]+>/g, '')).trim();
  const normalized = String(query)
    .replace(/\*\[local-name\(\)\s*=\s*(['"])(.*?)\1\]/gi, '$2')
    .replace(/\[local-name\(\)\s*=\s*(['"])(.*?)\1\]/gi, '$2')
    .replace(/\/text\(\)/gi, '')
    .replace(/^\/+/, '');
  let content = text;
  let attrs = '';
  for (const segment of normalized.split('/').filter(Boolean)) {
    if (segment.startsWith('@')) return attributeValue(attrs, segment.slice(1));
    const found = findElement(content, segment);
    if (!found) return undefined;
    content = found.content;
    attrs = found.attrs;
  }
  return decodeEntities(content.replace(/<[^>]+>/g, '')).trim()
    || attributeValue(attrs, 'value');
}

function yamlObject(text) {
  const root = {};
  const stack = [{ indent: -1, object: root }];
  for (const line of String(text).split(/\r?\n/)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    const indent = line.length - line.trimStart().length;
    const pair = /^([\w.-]+)\s*:\s*(.*)$/.exec(line.trim());
    if (!pair) continue;
    while (stack.length > 1 && stack[stack.length - 1].indent >= indent) stack.pop();
    const parent = stack[stack.length - 1].object;
    const value = stripScalar(pair[2]);
    if (value === '') {
      const child = {};
      parent[pair[1]] = child;
      stack.push({ indent, object: child });
    } else {
      parent[pair[1]] = value;
    }
  }
  return root;
}

function tomlObject(text) {
  const root = {};
  let section = root;
  for (const line of String(text).split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const header = /^\[([\w.-]+)\]$/.exec(trimmed);
    if (header) {
      section = root;
      for (const part of header[1].split('.')) section = section[part] ||= {};
      continue;
    }
    const pair = /^([\w.-]+)\s*=\s*(.*)$/.exec(trimmed);
    if (pair) section[pair[1]] = stripScalar(pair[2]);
  }
  return root;
}

function regexValue(text, params) {
  const pattern = String(params.get('search') || '');
  if (!pattern || pattern.length > MAX_PATTERN) throw new Error('Invalid search pattern');
  const flags = String(params.get('flags') || '');
  if (!/^[ims]{0,3}$/.test(flags)) throw new Error('Invalid regex flags');
  const replace = params.get('replace');
  const matched = new RegExp(pattern, flags).exec(text);
  if (!matched) return undefined;
  if (replace === null) return matched[1] ?? matched[0];
  return matched[0].replace(new RegExp(pattern, flags), replace);
}

function colorValue(value) {
  const raw = String(value || '').trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(raw)) return raw;
  return NAMED_COLORS[raw] || '';
}

/** Résout la source en métadonnées de badge, sans jamais faire confiance au JSON distant. */
export async function resolveDynamic(params, kind, fetchImpl = fetch) {
  if (kind !== 'endpoint' && !DYNAMIC_KINDS.includes(kind)) throw new Error('Unsupported dynamic format');
  const url = String(params.get('url') || '');
  if (!isPublicUrl(url)) throw new Error('Invalid or private source URL');

  const response = await fetchImpl(url, {
    headers: { Accept: 'application/json, application/xml, text/plain', 'User-Agent': 'tuile-dynamic' },
    redirect: 'manual',
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  if (response.status >= 300 && response.status < 400) throw new Error('Redirect refused');
  if (!response.ok) throw new Error(`Provider responded ${response.status}`);
  const text = await readBounded(response);
  const prefix = String(params.get('prefix') || '');
  const suffix = String(params.get('suffix') || '');

  if (kind === 'endpoint') {
    let data;
    try { data = JSON.parse(text); } catch { throw new Error('Invalid endpoint payload'); }
    if (!data || data.schemaVersion !== 1) throw new Error('Invalid schemaVersion');
    const isError = data.isError === true;
    const label = String(params.get('label') || data.label || 'endpoint');
    const message = isError ? String(data.message || 'error')
      : String(params.get('message') ?? data.message ?? '');
    const color = isError ? '#ef4444'
      : String(data.color || params.get('color') || 'blue').slice(0, 32);
    return { label, message: (prefix + message + suffix).slice(0, 100), color, isError };
  }

  let value;
  if (kind === 'json') value = atPath(JSON.parse(text), params.get('query'));
  else if (kind === 'xml') value = xmlValue(text, params.get('query'));
  else if (kind === 'yaml') value = atPath(yamlObject(text), params.get('query'));
  else if (kind === 'toml') value = atPath(tomlObject(text), params.get('query'));
  else value = regexValue(text, params);
  if (value === undefined || value === null || value === '') throw new Error('No value in source');

  const label = String(params.get('label') || 'badge');
  const color = String(params.get('color') || 'blue').slice(0, 32);
  return {
    label,
    message: (prefix + String(value) + suffix).slice(0, 100),
    color,
    isError: false
  };
}

/** Rendu SVG commun, avec les options de présentation shields. */
export function renderDynamicSvg(meta, params, theme = 'dark') {
  const cfg = liveConfig(params);
  return renderBadge({
    ...cfg,
    label: meta.label,
    message: meta.message,
    accent: colorValue(meta.color) || cfg.accent,
    labelColor: colorValue(params.get('labelColor') || params.get('colorA')),
    logoColor: colorValue(params.get('logoColor')),
    style: String(params.get('style') || cfg.finish),
    theme
  });
}

export function invalidBadge(params, theme = 'dark') {
  return renderDynamicSvg({
    label: String(params.get('label') || 'badge'),
    message: 'invalid',
    color: '#ef4444',
    isError: true
  }, params, theme);
}
