import { normalizeBadge } from './tile-engine.js';

/**
 * Renvoie la variante statique (déjà générée dans badges/) si la config
 * courante correspond exactement à un badge du catalogue, hormis le style.
 * Retourne null dès qu'un paramètre dynamique est présent (message, police
 * personnalisée, couleurs de zone, vitesse, etc.) : il faut alors le Worker.
 */
export function findStaticVariant(current, variants) {
  if (!current || !variants) return null;
  const cfg = normalizeBadge(current);
  if (cfg.font !== 'sans') return null;
  if (cfg.message !== '') return null;
  if (cfg.customIcon !== '') return null;
  if (cfg.accent2 !== '' || cfg.surfaceTint) return null;
  if (cfg.speed !== 1) return null;
  if (cfg.labelColor || cfg.logoColor || cfg.segmentColor || cfg.messageColor || cfg.color || cfg.uppercase) {
    return null;
  }

  for (const [baseId, entry] of Object.entries(variants)) {
    const c = entry.config;
    if (c.label !== cfg.label || c.icon !== cfg.icon || c.accent !== cfg.accent || c.animation !== cfg.animation) {
      continue;
    }
    const style = entry.styles?.[cfg.style];
    if (!style || !style.dark || !style.light) continue;
    return {
      baseId,
      label: cfg.label,
      style: cfg.style,
      dark: style.dark,
      light: style.light
    };
  }
  return null;
}