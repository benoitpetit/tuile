---
name: tuile
description: Use when creating or editing a project README that needs SVG badges, header tiles, live GitHub stats, data charts or live status badges from tuile, or when an AI agent must generate working tuile image URLs and Markdown snippets without 404s.
---

# tuile

## Overview

tuile serves SVG images for READMEs. Catalog files are static on GitHub Pages; custom configurations and GitHub data are rendered on demand by a Cloudflare Worker. An agent must never invent an image filename or URL parameter: use the URL families below and look ids up in the manifests.

## When to use

- Adding a badge, header tile, GitHub stats, chart or live status badge to a README.
- Generating dark/light `<picture>` snippets.
- Fixing 404s from guessed tuile URLs.

## Quick reference

| Need | URL family |
|---|---|
| Catalog badge | `https://benoitpetit.github.io/tuile/badges/<id>-{dark,light}.svg` — get `<id>` from `badges/manifest.json` (310 badges, 11 categories incl. Social and Donations) |
| Catalog header tile | `https://benoitpetit.github.io/tuile/tiles/<id>-{dark,light}.svg` — get `<id>` from `tiles/manifest.json` (175 tiles, 14 styles, 14 palettes) |
| Custom tile/badge | `https://tuile-svg.devbyben.workers.dev/svg?c=<hash>&theme={dark,light}` |
| GitHub profile stats | `https://tuile-svg.devbyben.workers.dev/stats?user=<login>&view=<tile,card,compact,spark,badge>&theme=…` |
| GitHub data chart | `https://tuile-svg.devbyben.workers.dev/chart?type=<activity,languages,top-repos,events,contributors>&user=…&theme=…` |
| Shields-style badge | `https://tuile-svg.devbyben.workers.dev/badge/<label>-<message>-<color>` or `/badge?label=…&message=…&color=…` |
| Shields-style live alias | `/github/stars\|forks\|contributors\|last-commit/<owner>/<repo>`, `/github/actions/workflow/status/<owner>/<repo>/<workflow>`, `/github/issues/…`, `/github/v/release/…`, `/npm/v/<pkg>`, `/crates/v/<pkg>`, `/pypi/v/<pkg>` |
| Live status | `https://tuile-svg.devbyben.workers.dev/status?type=<build,checks,coverage,deployment,release,service,issues,pulls,repository,license,stars,forks,contributors,last-commit,package,uptime>&user=…&repo=…&theme=…` |

## Rules

1. **Catalog first.** Prefer an existing badge/tile id; it needs no Worker and no configuration. Never guess an id — resolve it in the manifest (fields: `id`, `name`, `category`, `dark`, `light`).
2. **Custom config = hash.** Build it with `configToHash(normalizeConfig(config))` from `assets/js/tile-engine.js` (or `badgeConfigToHash` for badges). The hash is the same one used by configurator share links. Tile `style` is one of `solstice, terminal, neon, paper, stack, orbit, progress, bars, trace, agent, metrics, status, spark, heatmap`.
3. **Two URLs per image.** Always emit `<picture>` with a `prefers-color-scheme: light` source and a dark default `<img>`. Escape `&` as `&amp;` inside HTML attributes.
4. **Stats/charts are live.** They read the GitHub API server-side and are cached for an hour. Use `view` for stats shape, `metric=stars|followers|repos|forks|gists|issues|prs` for a stats badge, `type` for chart data, and `style` for chart appearance (`bars`, `line`, `area`, `donut`, `stacked`, `waterfall`; incompatible styles fall back to bars).
5. **Same options everywhere.** Stats, charts, status and `/badge` accept `font` (sans/mono/serif), `animation`, `speed`, `accent`, `accent2`, `icon` and `finish` (chip/soft/outline/flat) — like the configurator. Animation names: tiles take `shimmer, pulse, float, orbit, scan, blink, trace` (`wobble→float`, `spin→orbit`, `breath→pulse`); badges take `none, breath, pulse, trace, wobble, float, spin` (`shimmer→breath`, `blink→pulse`, `orbit→spin`, `scan→trace`, `draw→trace`); live endpoints take `none, pulse, blink, shimmer, float, trace, breath, orbit, wobble, spin` (`scan→shimmer`).
6. **Status is state-driven.** Use `/status` for real values. `build` accepts `workflow` and `branch`, `checks` accepts `branch`, `deployment` accepts `environment`, `release` accepts `channel=stable|prerelease|tag`, and `pulls` accepts `pr`. `coverage` comes from public Codecov; `service` shows GitHub health and doesn't need a repository. `package` takes `package` and `registry=npm|pypi|crates`, `uptime` takes an `https://` `site`, and both need no repository. `stars`, `forks`, `contributors` and `last-commit` use only `user` and `repo`. Use `layout=split|inline`; custom styling doesn't replace the message or its semantic color. A signed `workflow_run` webhook can provide a recent unfiltered build state; the API supplies all other states.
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

A static catalog badge needs no hash at all:

```markdown
<picture>
  <source media="(prefers-color-scheme: light)" srcset="https://benoitpetit.github.io/tuile/badges/paypal-chip-light.svg">
  <img src="https://benoitpetit.github.io/tuile/badges/paypal-chip-dark.svg" alt="PayPal">
</picture>
```

## Common mistakes

| Mistake | Fix |
|---|---|
| `badges/<label>-dark.svg` invented from a label | Look up the real id in `badges/manifest.json` |
| Guessed status type or missing `user`/`repo` | Use a `type=` from the table above; `service`, `package` and `uptime` need no repository |
| Guessed chart params | Use `type=`, then `style=` |
| Inline SVG in `src` | Use a Worker URL; GitHub strips `data:image/svg+xml` |
| Only a dark URL | Add the light `<source>` |
| `?c=<hash>` without `theme` | Add `&theme=dark` / `&theme=light` |
| Raw `&` in an HTML attribute | Escape it as `&amp;` |
