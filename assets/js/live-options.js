/** Options partagées par les pages stats et charts pour rester au niveau du configurateur. */

const FIELDS = ['user', 'repo', 'view', 'type', 'style', 'finish', 'title', 'subtitle',
  'font', 'animation', 'accent', 'accent2', 'icon', 'chips', 'theme',
  'workflow', 'branch', 'environment', 'pr', 'layout', 'channel', 'metric', 'package', 'registry', 'site',
  'host', 'job', 'server'];

/** Construit les paramètres d'URL en n'envoyant que les valeurs non vides. */
export function liveParams(get) {
  const params = new URLSearchParams();
  for (const key of FIELDS) {
    const value = String(get(key) || '').trim();
    if (value) params.set(key, value);
  }
  const speed = Number(get('speed'));
  if (Number.isFinite(speed) && speed > 0 && speed !== 1) params.set('speed', String(speed));
  return params;
}

/** Synchronise les champs couleur texte et les sélecteurs de couleur. */
export function wireColor(id, inputId) {
  const color = document.getElementById(id + '-color');
  const input = document.getElementById(inputId || id);
  if (!color || !input) return;

  // Le champ texte est la source de vérité : un lien partagé ou une valeur
  // pré-remplie doit aussi mettre à jour le sélecteur de couleur.
  function sync() {
    const value = input.value.trim();
    if (/^#[0-9a-f]{6}$/i.test(value)) color.value = value;
  }
  sync();

  color.addEventListener('input', () => {
    input.value = color.value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  input.addEventListener('input', sync);
  input.addEventListener('change', sync);
}
