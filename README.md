<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="https://benoitpetit.github.io/tuile/tiles/studio-solstice-terracotta-light.svg">
    <img src="https://benoitpetit.github.io/tuile/tiles/studio-solstice-terracotta-dark.svg" alt="tuile — open SVG tile library">
  </picture>
</p>

<p align="center">
  <a href="https://benoitpetit.github.io/tuile/badges/typescript-chip-dark.svg"><img src="https://benoitpetit.github.io/tuile/badges/typescript-chip-dark.svg" alt="TypeScript"></a>
  <a href="https://benoitpetit.github.io/tuile/badges/go-flat-dark.svg"><img src="https://benoitpetit.github.io/tuile/badges/go-flat-dark.svg" alt="Go"></a>
  <a href="https://benoitpetit.github.io/tuile/badges/react-chip-dark.svg"><img src="https://benoitpetit.github.io/tuile/badges/react-chip-dark.svg" alt="React"></a>
  <a href="https://benoitpetit.github.io/tuile/badges/docker-flat-dark.svg"><img src="https://benoitpetit.github.io/tuile/badges/docker-flat-dark.svg" alt="Docker"></a>
  <a href="https://benoitpetit.github.io/tuile/badges/git-flat-dark.svg"><img src="https://benoitpetit.github.io/tuile/badges/git-flat-dark.svg" alt="Git"></a>
  <a href="https://benoitpetit.github.io/tuile/badges/build-passing-chip-dark.svg"><img src="https://benoitpetit.github.io/tuile/badges/build-passing-chip-dark.svg" alt="Build passing"></a>
  <a href="https://benoitpetit.github.io/tuile/badges/open-source-chip-dark.svg"><img src="https://benoitpetit.github.io/tuile/badges/open-source-chip-dark.svg" alt="Open Source"></a>
  <a href="https://benoitpetit.github.io/tuile/badges/mit-chip-dark.svg"><img src="https://benoitpetit.github.io/tuile/badges/mit-chip-dark.svg" alt="MIT license"></a>
</p>

# tuile

An open library of **technical badges** and **header tiles** in SVG for READMEs (GitHub, Gitea, GitLab…). Animated, configurable, and served through **public links** you can paste straight into a Markdown file. No server, no API, no runtime dependencies.

- 🏷️ **84 badges** — languages, frameworks, tools, statuses, licenses, community. One consistent geometry, four finishes (surface, tinted, outline, solid), **57 real brand logos** from simple-icons, in light and dark variants.
- 🧱 **72 header tiles** — gradients, terminal, neon, paper, stack, orbit and progress. Fixed 880 × 180 px, same thin border, two themes.
- 🎛️ **Configurator** — text, brand logos or custom SVG path, colors, font, style, looping animation and speed, with a live preview.
- 📄 **Standalone export** — a real SVG file hosted in *your own* repository: no third-party URL, no cache issues, no service outage.
- ♿ **Accessible** — `<title>`, a readable static state and `prefers-reduced-motion` support.

All animations are **continuous loops inside the SVG** (breathing, pulse, rotation, floating, border trace, shimmer, orbit, scan). There are no entrance animations.

## Live catalog

The site is published at **https://benoitpetit.github.io/tuile/**.

## Use a badge

Every card in the catalog shows its public URL. Two ways to use it:

```markdown
![TypeScript](https://benoitpetit.github.io/tuile/badges/typescript-chip-dark.svg)
```

```html
<picture>
  <source media="(prefers-color-scheme: light)" srcset="https://benoitpetit.github.io/tuile/badges/typescript-chip-light.svg">
  <img src="https://benoitpetit.github.io/tuile/badges/typescript-chip-dark.svg" alt="TypeScript">
</picture>
```

The **Copy Markdown** button generates the second version directly. Links copied from the configurator also point to the public GitHub Pages URL.

## Run locally

```bash
npm run dev       # http://localhost:4173
```

> ES modules and `fetch` require an HTTP server: don't open `index.html` by double-clicking it.

## Deploy on your own repository

The included workflow `.github/workflows/deploy.yml` publishes the site on every push to `main`. In the repository settings, choose **Settings → Pages → Build and deployment → Source: GitHub Actions**.

You can also enable Pages manually with **Source: Deploy from a branch**, `main` / `/(root)`.

Links copied from the catalog are built from `PUBLIC_BASE` in `assets/js/site.js`. After a fork, change that single constant to your own Pages URL. The same approach works with Gitea Pages or GitLab Pages.

## Add a badge to the catalog

1. Add a line to `assets/js/badges.js`: `[category, label, icon, color, finish, animation]`.
2. Regenerate the public files:

   ```bash
   npm run presets
   ```

3. The SVGs and `badges/manifest.json` are updated; SVGs removed from the catalog are deleted automatically.

Brand logos are extracted from `simple-icons` with `npm run icons` and committed to `assets/js/brand-icons.js`. The site has no runtime dependency.

## Layout

```
index.html                 Catalog (badges + headers)
configurator.html          Live editor (2 modes)
assets/css/style.css       Site styles
assets/js/tile-engine.js   SVG engine: renderBadge() + renderTile()
assets/js/badges.js        Badge catalog
assets/js/presets.js       Header catalog
assets/js/site.js          Theme, copy, download, public base URL
assets/js/gallery.js       Gallery logic
assets/js/configurator.js  Configurator logic
scripts/generate-icons.mjs Extract simple-icons paths
scripts/generate-presets.mjs  Generate static SVGs
badges/                    Public badges + manifest.json
tiles/                     Public headers + manifest.json
.github/workflows/         Pages deployment
```

## License

MIT — do whatever you want with it.
