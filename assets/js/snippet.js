/* ------------------------------------------------------------------ */
/* Extraits README pour une vignette personnalisée.                      */
/*                                                                      */
/* Le site est statique : une configuration custom n'a pas de fichier    */
/* public sur GitHub Pages (seuls les badges du catalogue en ont).       */
/* Deux sources valides sont donc proposées :                            */
/*   - public : URL du Worker qui rend la config à la volée (fonctionne  */
/*     directement dans n'importe quel README, sans hébergement) ;       */
/*   - hosted : fichiers SVG téléchargés puis hébergés dans le dépôt     */
/*     de l'utilisateur (chemin relatif ou URL de dossier fournie) ;     */
/*   - inline : SVG encodé en data URI, sans aucun hébergement (certains  */
/*     rendus de Markdown, dont GitHub, peuvent le filtrer).             */
/* ------------------------------------------------------------------ */

const escAttr = (value) => String(value)
  .replace(/&/g, '&amp;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const dataUri = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

/**
 * @param {object} options
 * @param {string} options.name    Slug de la vignette (ex. devbyben-fr)
 * @param {string} options.alt     Texte alternatif
 * @param {string} [options.base]  URL du dossier hébergeant les SVG (hosted)
 * @param {string} options.darkSvg SVG rendu en thème sombre
 * @param {string} options.lightSvg SVG rendu en thème clair
 * @param {string} [options.publicDark] URL publique du rendu sombre
 * @param {string} [options.publicLight] URL publique du rendu clair
 * @param {'public'|'hosted'|'inline'} [options.source]
 * @returns {{markdown: string, html: string}}
 */
export function buildSnippets({
  name, alt, base = '', darkSvg, lightSvg,
  publicDark = '', publicLight = '', source = 'public'
}) {
  let dark;
  let light;
  if (source === 'inline') {
    dark = dataUri(darkSvg);
    light = dataUri(lightSvg);
  } else if (source === 'public') {
    dark = escAttr(publicDark);
    light = escAttr(publicLight);
  } else {
    const folder = base.trim() ? base.trim().replace(/\/?$/, '/') : '';
    dark = escAttr(folder + `${name}-dark.svg`);
    light = escAttr(folder + `${name}-light.svg`);
  }
  const label = escAttr(alt);

  return {
    markdown:
      `<p align="center">\n` +
      `  <picture>\n` +
      `    <source media="(prefers-color-scheme: light)" srcset="${light}">\n` +
      `    <img src="${dark}" alt="${label}">\n` +
      `  </picture>\n` +
      `</p>`,
    html:
      `<picture>\n` +
      `  <source media="(prefers-color-scheme: light)" srcset="${light}">\n` +
      `  <img src="${dark}" alt="${label}" style="max-width:100%;height:auto">\n` +
      `</picture>`
  };
}
