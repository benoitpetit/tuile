---
name: tuile
description: Use when creating or editing a project README that needs SVG badges, header tiles, live GitHub stats, data charts or live status badges from tuile, or when an AI agent must generate working tuile image URLs and Markdown snippets without 404s.
---

# tuile

## Overview

tuile serves SVG images for READMEs. Catalog files are static on GitHub Pages; custom configurations and GitHub data are rendered on demand by a Cloudflare Worker. Never invent an image filename, id or URL parameter: resolve ids in the manifests and use only the URL families below. Install this skill with `npx skills add benoitpetit/tuile`, or point your agent at `skills/tuile/SKILL.md`.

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
| GitHub profile stats | `https://tuile-svg.devbyben.workers.dev/stats?user=<login>&view=tile\|card\|compact\|spark\|badge&theme=…` |
| GitHub data chart | `https://tuile-svg.devbyben.workers.dev/chart?type=activity\|languages\|top-repos\|events\|contributors&user=…&theme=…` |
| Shields-style badge | `https://tuile-svg.devbyben.workers.dev/badge/<label>-<message>-<color>` or `/badge?label=…&message=…&color=…` |
| Shields-style live aliases | `/github/stars/<owner>/<repo>`, `/github/forks/<owner>/<repo>`, `/github/contributors/<owner>/<repo>`, `/github/last-commit/<owner>/<repo>`, `/github/issues/<owner>/<repo>`, `/github/checks/<owner>/<repo>`, `/github/issues-pr/<owner>/<repo>`, `/github/deployments/<owner>/<repo>`, `/github/license/<owner>/<repo>`, `/github/v/release/<owner>/<repo>`; also `/github/actions/workflow/status/<owner>/<repo>/<workflow>` (workflow optional), `/npm/v/<pkg>`, `/crates/v/<pkg>`, `/pypi/v/<pkg>` |
| Dynamic source badge | `https://tuile-svg.devbyben.workers.dev/badge/dynamic/json?url=<https-source>&query=<path>` — also `/badge/dynamic/xml`, `/badge/dynamic/yaml`, `/badge/dynamic/toml` |
| Dynamic regex badge | `https://tuile-svg.devbyben.workers.dev/badge/dynamic/regex?url=<https-source>&search=<regex>&replace=<string>&flags=<ims>` — no `query` |
| Shields endpoint | `https://tuile-svg.devbyben.workers.dev/endpoint?url=<https-source>&message=<override>` — `format=json` for metadata |
| Live status | `https://tuile-svg.devbyben.workers.dev/status?type=<build,checks,coverage,deployment,release,service,issues,pulls,repository,license,stars,forks,contributors,last-commit,package,uptime>&user=…&repo=…&theme=…` |

## Rules

1. **Catalog first.** Prefer an existing badge/tile id; it needs no Worker and no configuration. Never guess an id — resolve it in the manifest (fields: `id`, `name`, `category`, `dark`, `light`).
2. **Custom config = hash.** Build it with `configToHash(config)` from `assets/js/tile-engine.js` (or `badgeConfigToHash` for badges). Both normalize the config internally: older snippets used `configToHash(normalizeConfig(config))`, which normalizes twice and is unnecessary. The hash is the same one used by configurator share links. Tile `style` is one of `solstice, terminal, neon, paper, stack, orbit, progress, bars, trace, agent, metrics, status, spark, heatmap`.
3. **Two URLs per image.** Always emit `<picture>` with a `prefers-color-scheme: light` source and a dark default `<img>`. Escape `&` as `&amp;` inside HTML attributes.
4. **Stats/charts are live.** They read the GitHub API server-side and are cached for an hour. Use `view` for stats shape, `metric=stars|followers|repos|forks|gists|issues|prs` for a stats badge, `type` for chart data, and `style` for chart appearance (`bars`, `line`, `area`, `donut`, `stacked`, `waterfall`; incompatible styles fall back to bars).
5. **Same options everywhere.** Stats, charts, status and `/badge` accept `font` (sans/mono/serif), `animation`, `speed`, `accent`, `accent2`, `icon`, `finish` (chip/soft/outline/flat), `title`, `subtitle`, `chips` and `logo` (a brand mark), like the configurator.
6. **Status is state-driven.** Use `/status` for real values. `build` accepts `workflow` and `branch`, `checks` accepts `branch`, `deployment` accepts `environment`, `release` accepts `channel=stable|prerelease|tag`, and `pulls` accepts `pr`. `coverage` comes from public Codecov; `service` shows GitHub health and doesn't need a repository. `package` takes `package` and `registry=npm|pypi|crates`, `uptime` takes an `https://` `site`, and both need no repository. `stars`, `forks`, `contributors` and `last-commit` use only `user` and `repo`. Use `layout=split|inline`; custom styling doesn't replace the message or its semantic color. A signed `workflow_run` webhook can provide a recent unfiltered build state; the API supplies all other states.
7. **Never use a `data:` URI as an image URL.** GitHub strips SVG data URIs; link a real URL instead.
8. **Live endpoints are quota'd.** `/stats` and `/chart` allow 30 requests per client per minute, `/status` allows 120. An excess request returns `429` with a readable "rate limited" SVG and `Retry-After`: treat it as temporary throttling, not a wrong URL, and do not change the snippet. Static catalog badges, `/badge` and `/svg` have no quota.
9. **Dynamic sources: never invent a remote URL.** `/badge/dynamic/*` and `/endpoint` need `url=` with an `HTTPS only` source you know: no userinfo, IP, localhost, `.local`, `.internal` or redirects; 5 s timeout, 1 MB body. `query` reads JSON (`$.a.b`, `$.items[0].name`, `$.items[*].name`), XML (`//tag`, `//tag/@attr`, `local-name()`), YAML (`a.b` over indentation) and TOML (`section.key`); regex uses `search` + `replace` (`$1`) + `flags` (`ims`) and never `query`. Wrap values with `prefix`/`suffix`. `format=json` returns `{label,message,color,isError}` as JSON instead of SVG. Endpoint JSON needs `{"schemaVersion":1,"label":"…","message":"…","color":"…"}`; `isError:true` locks message and color — don't override. `cacheSeconds` is bounded to 60–3600 (default 300); 30 requests per client per minute for the dynamic family; a failed source renders a readable "invalid" SVG. Shields options: `style` = `flat`, `flat-square`, `plastic`, `for-the-badge`, `social`; `labelColor` (alias `colorA`), `logoColor` and `color`/`messageColor` as names or hex. `link` is accepted but never drawn in the SVG (GitHub strips it); `.png` and multi-tokens are not supported.

### Live parameter details

- `/stats` takes `user` and `view=tile|card|compact|spark|badge`; `kind=badge` is an alias of `view=badge`. `title` overrides the badge label, `subtitle` the accessible description.
- `/chart` takes `type` and `user`, plus `repo` for `activity`, `languages`, `top-repos` and `contributors`.
- `chips=a,b,c` (comma-separated, up to 4) renames the three stats metrics followers/repos/stars when 3 chips are supplied; without them the labels are the defaults.
- `/badge/dynamic/<format>` takes `url=` plus `query` for structured formats or `search` for `regex`; `replace`, `flags`, `prefix`, `suffix`, `label`, `color`/`messageColor`, `format` and `cacheSeconds` are optional.
- `/endpoint?url=…` reads shields endpoint JSON; an optional `message` overrides the source message only when `isError` is false. `format=json` serves `{label,message,color,isError}` as `application/json`.

### Shields path escaping

In `/badge/<label>-<message>-<color>`, percent-encoded parts are decoded up to twice (so `%23` → `#` and `%2523` → `#`; encode a literal `%` as `%25`). Then `_` → space, `__` → `_`, and `--` → `-`. Example: `/badge/code__style-prettier--ready-%2322c55e` gives label `code_style`, message `prettier-ready`, color `#22c55e`. The same escaping applies to `/github/...` alias segments.

### Animation vocabulary

Canonical names are what the configurator writes; aliases still work so old links keep rendering. Copy this table verbatim when asked about motion:

| Vocabulary | Canonical names | Accepted aliases |
|---|---|---|
| Tiles | `none`, `shimmer`, `pulse`, `float`, `orbit`, `scan`, `blink`, `trace` | `wobble`→`float`, `spin`→`orbit`, `breath`→`pulse`, `typing`→`scan`, `reveal`→`shimmer`, `grow`→`shimmer`, `draw`→`pulse`, `pop`→`float` |
| Badges | `none`, `breath`, `pulse`, `trace`, `wobble`, `float`, `spin` | `shimmer`→`breath`, `reveal`→`breath`, `typing`→`breath`, `blink`→`pulse`, `orbit`→`spin`, `scan`→`trace`, `draw`→`trace` |
| Live (`/stats`, `/chart`, `/status`, `/badge`) | `none`, `pulse`, `blink`, `shimmer`, `float`, `trace`, `breath`, `orbit`, `wobble`, `spin` | `scan`→`shimmer` |

### Forks and self-hosting

The URLs above use the upstream bases. On a fork, substitute the constants in `assets/js/site.js`: `PUBLIC_BASE` (Pages origin + repo path, e.g. `https://YOUR-USER.github.io/YOUR-REPO/`), `SVG_BASE`, `STATS_BASE` and `CHART_BASE` (e.g. `https://YOUR-WORKER.workers.dev/svg`, `/stats`, `/chart`). `/status`, `/badge`, `/badge/dynamic/*`, `/endpoint`, `/github/...` and `/npm|crates|pypi/v/...` share the Worker origin of `SVG_BASE`. When the user passes `base`, use it as the origin for that family; never mix upstream and fork bases in one snippet. Catalog ids stay identical — only the base changes.

## Example

```js
import { configToHash } from './assets/js/tile-engine.js';
const hash = configToHash({
  title: 'acme-cli', subtitle: 'A tiny CLI', icon: 'terminal',
  style: 'terminal', font: 'mono', accent: '#7c3aed',
  animation: 'scan', theme: 'dark'
});
```

```markdown
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="https://tuile-svg.devbyben.workers.dev/svg?c=<hash>&amp;theme=light">
    <img src="https://tuile-svg.devbyben.workers.dev/svg?c=<hash>&amp;theme=dark" alt="acme-cli">
  </picture>
</p>
```

Dynamic examples and the full parameter/security table live in `skills/tuile/references/dynamic.md`; use the same dark/light `<picture>` pattern.

Static catalog images need no hash: `https://benoitpetit.github.io/tuile/badges/paypal-chip-dark.svg` / `...-light.svg`, or `https://benoitpetit.github.io/tuile/tiles/tuile-terminal-indigo-dark.svg` / `...-light.svg`.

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
| Guessed chart params | Use `type=`, then `style=`, plus `repo=` when the chart needs a repository |
| Inline SVG in `src` | Use a Worker URL; GitHub strips `data:image/svg+xml` |
| Only a dark URL | Add the light `<source>` |
| `?c=<hash>` without `theme` | Add `&theme=dark` / `&theme=light` |
| Raw `&` in an HTML attribute | Escape it as `&amp;` |
| Guessed `url=` in a dynamic badge | Use a real HTTPS source: no userinfo, IP, localhost, `.local`, `.internal`, redirects |
| `search` on JSON/XML/YAML/TOML or `query` on regex | Use `query` for structured sources, `search` for regex |
| Expecting `link` or `.png` in the SVG | GitHub strips `link`; there is no raster service |
