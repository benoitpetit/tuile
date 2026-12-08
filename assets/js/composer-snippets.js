import { badgeConfigToHash } from './tile-engine.js';
import { BADGE_VARIANTS } from './badge-variants.js';
import { findStaticVariant } from './badge-variant.js';
import { PUBLIC_BASE, SVG_BASE } from './site.js';
import { STATUS_BASE, STATUS_TYPES } from './status-catalog.js';

const ALIGNMENTS = new Set(['left', 'center', 'right']);
const LAYOUTS = new Set(['inline', 'stacked', 'grid']);

function safeHttpUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;

  try {
    const url = new URL(value.trim());
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}

function escapeAttribute(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[character]));
}

function catalogImageUrl(filename) {
  if (typeof filename !== 'string' || !/^[\w.-]+\.svg$/i.test(filename)) {
    throw new TypeError('Catalog badge image must use a manifest SVG filename');
  }
  return new URL(`badges/${filename}`, PUBLIC_BASE).href;
}

function configuredImageUrl(config, theme) {
  if (!config || typeof config !== 'object') {
    throw new TypeError('Configured badge image requires a badge config');
  }
  const url = new URL(SVG_BASE);
  url.searchParams.set('c', badgeConfigToHash(config));
  url.searchParams.set('theme', theme);
  return url.href;
}

function liveStatusImageUrl(params, theme) {
  if (!params || !STATUS_TYPES.includes(params.type)) {
    throw new TypeError('Live status image requires a supported status type');
  }
  const url = new URL(STATUS_BASE);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  }
  url.searchParams.set('theme', theme);
  return url.href;
}

/** Returns the public image URL for each color theme. */
export function badgeImageUrls(item) {
  if (!item || typeof item !== 'object') throw new TypeError('Badge item is required');

  if (item.kind === 'catalog') {
    return {
      dark: catalogImageUrl(item.darkFile),
      light: catalogImageUrl(item.lightFile)
    };
  }
  if (item.kind === 'configured-badge') {
    const variant = findStaticVariant(item.config, BADGE_VARIANTS);
    if (variant) {
      return {
        dark: new URL(`badges/${variant.dark}`, PUBLIC_BASE).href,
        light: new URL(`badges/${variant.light}`, PUBLIC_BASE).href
      };
    }
    return {
      dark: configuredImageUrl(item.config, 'dark'),
      light: configuredImageUrl(item.config, 'light')
    };
  }
  if (item.kind === 'live-status') {
    return {
      dark: liveStatusImageUrl(item.statusParams, 'dark'),
      light: liveStatusImageUrl(item.statusParams, 'light')
    };
  }

  throw new TypeError(`Unsupported badge kind: ${String(item.kind)}`);
}

/** Normalizes an optional destination, allowing only credential-free HTTP(S) URLs. */
export function normalizeComposerLink(value) {
  return safeHttpUrl(value);
}

function renderBadge(item) {
  const dark = safeHttpUrl(item?.dark);
  const light = safeHttpUrl(item?.light);
  if (!dark || !light) return '';

  const picture = `<picture><source media="(prefers-color-scheme: light)" srcset="${escapeAttribute(light)}"><img src="${escapeAttribute(dark)}" alt="${escapeAttribute(item.name)}" style="display:inline-block;vertical-align:middle;border:0;height:auto"></picture>`;
  const href = normalizeComposerLink(item.href);

  return href
    ? `<a href="${escapeAttribute(href)}" style="display:inline-block;text-decoration:none;line-height:0">${picture}</a>`
    : picture;
}

/**
 * Produces a README-ready HTML fragment with safe image and destination URLs.
 */
export function buildComposerSnippet(items, {
  alignment = 'center',
  layout = 'inline'
} = {}) {
  const safeAlignment = ALIGNMENTS.has(alignment) ? alignment : 'center';
  const safeLayout = LAYOUTS.has(layout) ? layout : 'inline';
  const badges = (Array.isArray(items) ? items : []).map(renderBadge).filter(Boolean);

  let contents;
  if (safeLayout === 'stacked') {
    contents = badges.join('<br>\n');
  } else if (safeLayout === 'grid') {
    const rows = [];
    for (let index = 0; index < badges.length; index += 3) {
      rows.push(badges.slice(index, index + 3).join(' '));
    }
    contents = rows.join('\n<br>\n');
  } else {
    contents = badges.join(' ');
  }

  return `<p align="${safeAlignment}">\n${contents}\n</p>`;
}
