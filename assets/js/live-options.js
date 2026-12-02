/** Options partagées par les pages stats et charts pour rester au niveau du configurateur. */
import { ICONS } from './tile-engine.js';
import { BRAND_ICONS } from './brand-icons.js';

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));

export function fillIconSelect(select) {
  if (!select) return;
  const generic = Object.keys(ICONS).filter((key) => key !== 'none')
    .map((key) => [key, key]);
  const brands = Object.entries(BRAND_ICONS).map(([key, icon]) => [key, icon.title]);
  select.innerHTML = '<option value="">Default icon</option>'
    + generic.map(([key, title]) => `<option value="${key}">${escapeHtml(title)}</option>`).join('')
    + brands.map(([key, title]) => `<option value="${key}">${escapeHtml(title)}</option>`).join('');
}

const FIELDS = ['user', 'repo', 'view', 'type', 'style', 'finish', 'title', 'subtitle',
  'font', 'animation', 'accent', 'accent2', 'icon', 'chips'];

/** Construit les paramètres d'URL en n'envoyant que les valeurs non vides. */
export function liveParams(get) {
  const params = new URLSearchParams();
  for (const key of FIELDS) {
    const value = String(get(key) || '').trim();
    if (value) params.set(key, value);
  }
  const speed = Number(get('speed'));
  if (Number.isFinite(speed) && speed !== 1) params.set('speed', String(speed));
  return params;
}

/** Synchronise les champs couleur texte et les sélecteurs de couleur. */
export function wireColor(id, inputId) {
  const color = document.getElementById(id + '-color');
  const input = document.getElementById(inputId || id);
  if (!color || !input) return;
  color.addEventListener('input', () => {
    input.value = color.value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  input.addEventListener('input', () => {
    if (/^#[0-9a-f]{6}$/i.test(input.value)) color.value = input.value;
  });
}
