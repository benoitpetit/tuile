/** Chemins déterministes des aperçus statiques commités pour GitHub Pages. */
const slug = (value) => String(value ?? '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  .slice(0, 48);

export function previewFiles(collection, label, index) {
  const base = `previews/${collection}/${collection}-${String(index + 1).padStart(2, '0')}-${slug(label) || 'model'}`;
  return {
    previewDark: `${base}-dark.svg`,
    previewLight: `${base}-light.svg`
  };
}
