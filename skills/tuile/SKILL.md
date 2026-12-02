---
name: tuile
description: Use when creating or editing a project README that needs SVG badges, header tiles, live GitHub stats or charts from tuile, or when an AI agent must generate working tuile image URLs and Markdown snippets without 404s.
---

# tuile

## Overview

tuile serves SVG images for READMEs. Catalog files are static on GitHub Pages; custom configurations and GitHub data are rendered on demand by a Cloudflare Worker. An agent must never invent an image filename: use one of the three URL families below.

## When to use

- Adding a badge, header tile, GitHub stats or chart to a README.
- Generating dark/light `<picture>` snippets.
- Fixing 404s from guessed tuile URLs.

## Quick reference

| Need | URL family |
|---|---|
| Catalog badge | `https://benoitpetit.github.io/tuile/badges/<id>-{dark,light}.svg` — get `<id>` from `badges/manifest.json` |
| Catalog header tile | `https://benoitpetit.github.io/tuile/tiles/<id>-{dark,light}.svg` — get `<id>` from `tiles/manifest.json` |
| Custom tile/badge | `https://tuile-svg.devbyben.workers.dev/svg?c=<hash>&theme={dark,light}` |
| GitHub profile stats | `https://tuile-svg.devbyben.workers.dev/stats?user=<login>&view=<tile,card,compact,badge>&theme=…` |
| GitHub data chart | `https://tuile-svg.devbyben.workers.dev/chart?type=<activity,languages,top-repos,events,contributors>&user=…&theme=…` |
| Shields-style badge | `https://tuile-svg.devbyben.workers.dev/badge/<label>-<message>-<color>` or `/badge?label=…&message=…&color=…` |
| Live repo status | `https://tuile-svg.devbyben.workers.dev/status?type=<build,checks,release,issues>&user=…&repo=…&theme=…` |

## Rules

1. **Catalog first.** Prefer an existing badge/tile id; it needs no Worker and no configuration.
2. **Custom config = hash.** Build it with `configToHash(normalizeConfig(config))` from `assets/js/tile-engine.js` (or `badgeConfigToHash` for badges). The hash is the same one used by configurator share links.
3. **Two URLs per image.** Always emit `<picture>` with a `prefers-color-scheme: light` source and a dark default `<img>`. Escape `&` as `&amp;` inside HTML attributes.
4. **Stats/charts are live.** They read the GitHub API server-side and are cached for an hour. Use `view` for stats shape, `type` for chart data, `style` for chart look.
5. **Same options everywhere.** Stats, charts, status and `/badge` accept `font` (sans/mono/serif), `animation`, `speed`, `accent`, `accent2`, `icon` and `finish` (chip/soft/outline/flat) — like the configurator.
6. **Status is state-driven.** Do not hardcode "passing": use `/status?type=build|checks|release|issues` or the shields-style aliases `/github/actions/workflow/status/<owner>/<repo>`, `/github/checks/…`, `/github/v/release/…`, `/github/issues/…`. A signed `workflow_run` webhook pushes exact timing into KV; otherwise the API fallback is used. Each repo has its own secret (`POST /webhook/setup`); never trust an unsigned webhook.
7. **Never use a `data:` URI as an image URL.** GitHub strips SVG data URIs; link a real URL instead.

## Example

```js
import { configToHash, normalizeConfig } from './assets/js/tile-engine.js';
const hash = configToHash(normalizeConfig({
  title: 'acme-cli', subtitle: 'A tiny CLI', icon: 'terminal',
  style: 'terminal', font: 'mono', accent: '#7c3aed',
  animation: 'scan', theme: 'dark'
}));
```

```markdown
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="https://tuile-svg.devbyben.workers.dev/svg?c=<hash>&amp;theme=light">
    <img src="https://tuile-svg.devbyben.workers.dev/svg?c=<hash>&amp;theme=dark" alt="acme-cli">
  </picture>
</p>
```

## Common mistakes

| Mistake | Fix |
|---|---|
| `badges/<label>-dark.svg` invented from a label | Look up the real id in `badges/manifest.json` |
| Inline SVG in `src` | Use a Worker URL; GitHub strips `data:image/svg+xml` |
| Only a dark URL | Add the light `<source>` |
| `?c=<hash>` without `theme` | Add `&theme=dark` / `&theme=light` |
| Guessed chart params | Use `type=`, then `style=` (`bars`, `line`, `area`, `donut`, `stacked`) |
