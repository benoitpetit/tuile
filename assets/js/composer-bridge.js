import { badgeConfigToHash, normalizeBadge } from './tile-engine.js';
import { STATUS_TYPES } from './status-catalog.js';
import { validateStatusParams } from './status-validation.js';

const BADGE_CONFIG_FIELDS = new Set([
  'label', 'icon', 'customIcon', 'style', 'theme', 'font', 'accent', 'accent2',
  'animation', 'speed', 'height', 'message', 'messageColor', 'segmentColor',
  'surfaceTint', 'labelColor', 'logoColor', 'color', 'uppercase'
]);

const STATUS_FIELDS = new Set([
  'type', 'user', 'repo', 'view', 'style', 'finish', 'title', 'subtitle',
  'font', 'animation', 'accent', 'accent2', 'icon', 'chips', 'theme',
  'workflow', 'branch', 'environment', 'pr', 'layout', 'channel', 'metric',
  'package', 'registry', 'site', 'host', 'job', 'server', 'speed'
]);

const isRecord = (value) => value !== null
  && typeof value === 'object'
  && !Array.isArray(value)
  && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);

function requestIdValue(requestId) {
  const value = typeof requestId === 'string' ? requestId : '';
  if (!value || value.length > 200) throw new TypeError('Composer request ID is required');
  return value;
}

/** Builds the same-origin editor URL used for one selected badge. */
export function createComposerEditorUrl(item, requestId) {
  if (!item || typeof item !== 'object') throw new TypeError('Badge item is required');
  const id = requestIdValue(requestId);

  if (item.kind === 'catalog' || item.kind === 'configured-badge') {
    if (!item.config || typeof item.config !== 'object') {
      throw new TypeError('Catalog badge editor requires a badge config');
    }
    const params = new URLSearchParams({
      mode: 'badge',
      composer: '1',
      requestId: id
    });
    return `configurator.html?${params.toString()}#c=${badgeConfigToHash(item.config)}`;
  }

  if (item.kind === 'live-status') {
    const statusParams = item.statusParams;
    if (!isRecord(statusParams) || !STATUS_TYPES.includes(statusParams.type)) {
      throw new TypeError('Live status editor requires a supported status type');
    }
    const params = new URLSearchParams({ composer: '1', requestId: id });
    for (const [key, value] of Object.entries(statusParams)) {
      if (key !== 'composer' && key !== 'requestId' && value !== undefined && value !== null && value !== '') {
        params.set(key, String(value));
      }
    }
    return `status.html?${params.toString()}`;
  }

  throw new TypeError(`Unsupported badge kind: ${String(item.kind)}`);
}

function normalizedStatusParams(value) {
  if (!isRecord(value) || !STATUS_TYPES.includes(value.type)) return null;
  const entries = Object.entries(value);
  if (entries.some(([key, field]) => !STATUS_FIELDS.has(key)
    || typeof field !== 'string'
    || field.length > 1024)) return null;
  return Object.fromEntries(entries);
}

/** Accepts only an apply message from the active, same-origin editor window. */
export function readComposerMessage(event, { origin, source, requestId } = {}) {
  if (!event || event.origin !== origin || event.source !== source
    || typeof requestId !== 'string' || !requestId
    || !isRecord(event.data)) return null;

  const { type, kind, value, requestId: messageId } = event.data;
  if (type !== 'tuile:composer:apply' || messageId !== requestId) return null;

  if (kind === 'configured-badge') {
    if (!isRecord(value)
      || typeof value.label !== 'string'
      || Object.keys(value).some((key) => !BADGE_CONFIG_FIELDS.has(key))) return null;
    return { kind, value: normalizeBadge(value) };
  }

  if (kind === 'live-status') {
    const statusParams = normalizedStatusParams(value);
    return statusParams && !validateStatusParams(statusParams) ? { kind, value: statusParams } : null;
  }

  return null;
}
