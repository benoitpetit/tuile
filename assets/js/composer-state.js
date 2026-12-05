import { normalizeBadge } from './tile-engine.js';
import { STATUS_CATALOG } from './status-catalog.js';

const isRecord = (value) => value !== null
  && typeof value === 'object'
  && !Array.isArray(value)
  && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);

/** Returns a new list with one selected badge updated, or the original list. */
export function updateComposerBadge(items, key, patch) {
  if (!Array.isArray(items) || !patch || !isRecord(patch)) return items;
  const index = items.findIndex((item) => item?.key === key);
  if (index < 0) return items;

  const current = items[index];
  if (patch.kind === 'configured-badge'
    && (current.kind === 'catalog' || current.kind === 'configured-badge')
    && isRecord(patch.value)
    && typeof patch.value.label === 'string') {
    const config = normalizeBadge(patch.value);
    return items.map((item, itemIndex) => itemIndex === index
      ? {
        ...item,
        key: current.key,
        href: current.href,
        kind: 'configured-badge',
        name: config.label,
        config
      }
      : item);
  }

  if (patch.kind === 'live-status' && current.kind === 'live-status' && isRecord(patch.value)) {
    const status = STATUS_CATALOG.find(({ type }) => type === patch.value.type);
    return items.map((item, itemIndex) => itemIndex === index
      ? {
        ...item,
        key: current.key,
        href: current.href,
        kind: 'live-status',
        name: status?.name || current.name,
        statusParams: { ...patch.value }
      }
      : item);
  }

  return items;
}

/** Removes one selected badge and returns a neighboring key for focus restoration. */
export function removeComposerBadge(items, key) {
  if (!Array.isArray(items)) return { items, focusKey: null };
  const index = items.findIndex((item) => item?.key === key);
  if (index < 0) return { items, focusKey: null };

  return {
    items: items.filter((_, itemIndex) => itemIndex !== index),
    focusKey: items[index + 1]?.key ?? items[index - 1]?.key ?? null
  };
}
