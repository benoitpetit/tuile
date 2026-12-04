---
name: tuile
description: Use when creating or editing a README that needs badges, header tiles, live GitHub stats, charts, status badges or PNG output from tuile, or when an agent must generate working tuile image URLs without 404s.
---

# tuile

## Overview

tuile serves images for READMEs: static catalogs on GitHub Pages, custom configurations and live data from a Cloudflare Worker (`tuile-svg.devbyben.workers.dev` = `W` below; add `https://`). Never invent an id or parameter: resolve ids in the manifests. Install: `npx skills add benoitpetit/tuile`.

## When to use
- Adding a badge, tile, stat, chart, status badge or PNG to a README.
- Generating dark/light `<picture>` snippets; fixing 404s from guessed URLs.

## Quick reference

| Need | URL family |
|---|---|
| Catalog badge | `https://benoitpetit.github.io/tuile/badges/<id>-{dark,light}.svg` — `<id>` from `badges/manifest.json` (310 badges) |
| Catalog tile | `https://benoitpetit.github.io/tuile/tiles/<id>-{dark,light}.svg` — `<id>` from `tiles/manifest.json` (175 tiles) |
| Custom config | `W/svg?c=<hash>&theme={dark,light}` |
| GitHub stats | `https://tuile-svg.devbyben.workers.dev/stats?user=<login>&view=tile\|card\|compact\|spark\|badge&theme=…` |
| GitHub chart | `https://tuile-svg.devbyben.workers.dev/chart?type=activity\|languages\|top-repos\|events\|contributors&user=…&theme=…` |
| Static badge | `W/badge/<label>-<message>-<color>` or `W/badge?label=…&message=…&color=…`; append `.png` or use `format=png` for raster |
| Dynamic badge | `W/badge/dynamic/json?url=<https-source>&query=<path>`; also `/badge/dynamic/xml`, `/badge/dynamic/yaml`, `/badge/dynamic/toml`; `/badge/dynamic/regex?url=…&search=<regex>&replace=<string>&flags=<ims>` (no `query`) |
| Endpoint | `W/endpoint?url=<https-source>&message=<override>` — `format=json` for metadata |
| Live aliases | `/github/stars/<owner>/<repo>`, `/github/forks/<owner>/<repo>`, `/github/contributors/<owner>/<repo>`, `/github/last-commit/<owner>/<repo>`, `/github/issues/<owner>/<repo>`, `/github/checks/<owner>/<repo>`, `/github/issues-pr/<owner>/<repo>`, `/github/deployments/<owner>/<repo>`, `/github/license/<owner>/<repo>`, `/github/v/release/<owner>/<repo>`; also `/github/actions/workflow/status/<owner>/<repo>/<workflow>` (workflow optional), `/npm/v/<pkg>`, `/crates/v/<pkg>`, `/pypi/v/<pkg>` |
| Status | `W/status?type=<type>&user=…&repo=…&theme=…` with `type=` = `build`, `checks`, `coverage`, `deployment`, `release`, `service`, `issues`, `pulls`, `repository`, `license`, `stars`, `forks`, `contributors`, `last-commit`, `package`, `uptime`, `gitlab-release`, `gitlab-issues`, `gitea-release`, `jenkins-build`, `circleci-build`, `nuget-version`, `discord-online`; `gitea-release` `host` = any public instance (suggested `gitea.com`, `codeberg.org`), normalized |

## Rules

1. **Catalog first.** Resolve ids in `badges/manifest.json` / `tiles/manifest.json` (fields `id`, `name`, `category`, `dark`, `light`); never guess one. Tile `style` values come from the configurator.
2. **Custom config = hash.** Use `configToHash(config)` from `assets/js/tile-engine.js` (`badgeConfigToHash` for badges); it normalizes internally; older `configToHash(normalizeConfig(config))` normalizes twice. Hash = configurator share link.
3. **Two URLs per image.** `<picture>`: light `(prefers-color-scheme: light)` `<source>`, dark `<img>`; escape `&` as `&amp;` (also for PNG).
4. **Stats/charts are live.** Server-side GitHub API, cached 1 h. `view` sets stats shape, `metric=stars|followers|repos|forks|gists|issues|prs` a stats badge, `type` chart data, `style` chart appearance (`bars`, `line`, `area`, `donut`, `stacked`, `waterfall`; incompatible styles fall back to bars).
5. **Shared options.** Stats, charts, status, `/badge`, dynamic and endpoint accept `font` (sans/mono/serif), `animation`, `speed`, `accent`, `accent2`, `icon`, `finish` (chip/soft/outline/flat), `title`, `subtitle`, `chips`, `logo`.
6. **Status is state-driven.** `build` takes `workflow`/`branch`, `checks` `branch`, `deployment` `environment`, `release` `channel=stable|prerelease|tag`, `pulls` `pr`; `package` takes `package` and `registry=npm|pypi|crates`, `uptime` an `https://` `site`, no repository needed; `coverage` = public Codecov, `service` = GitHub health; `stars`, `forks`, `contributors`, `last-commit` use `user`/`repo`. Third-party types use `user`/`repo` when applicable: `gitlab-release`, `gitlab-issues`, `circleci-build`; `gitea-release` accepts `host` = any public Gitea/Forgejo instance (suggested `gitea.com` default, `codeberg.org`; e.g. `forgejo.example.org`), hostname or full `https://` URL, normalized; `jenkins-build` needs a public HTTPS `job` URL ending `/job/…/api/json`; `nuget-version` `package`; `discord-online` numeric `server`. Third-party fetches are `HTTPS only`: no userinfo, local IP, `.local`/`.internal` or redirects; 5 s timeout, readable fallback (`no release`, `unavailable`). Use `layout=split|inline`; custom styling never replaces the message or its semantic color. A signed `workflow_run` webhook can supply a fresh unfiltered build state.
7. **Never use a `data:` URI as an image URL.** GitHub strips SVG data URIs; link a real URL.
8. **Quotas.** `/stats`, `/chart` and the dynamic family allow 30 requests per client per minute, `/status` 120; PNG requests on `/badge` use the `raster` family (30/min), while `/badge/dynamic/*` and `/endpoint` PNG keep `dynamic`. A `429` returns a readable "rate limited" SVG + `Retry-After`: throttle. Catalog badges, SVG `/badge` and `/svg` are unmetered.
9. **Dynamic sources: never invent a remote URL.** `/badge/dynamic/*` and `/endpoint` need `url=` with an `HTTPS only` source: no userinfo, IP, localhost, `.local`, `.internal` or redirects; 5 s timeout, 1 MB body. `query` reads JSON (`$.a.b`, `$.items[*].name`), XML (`//tag`, `//tag/@attr`, `local-name()`), YAML (`a.b`), TOML (`section.key`); regex uses `search` + `replace` (`$1`) + `flags` (`ims`), never `query`. Wrap values with `prefix`/`suffix`. `format=json` returns `{label,message,color,isError}`; endpoint JSON needs `{"schemaVersion":1,"label":"…","message":"…","color":"…"}`, and `isError:true` locks message and color. `cacheSeconds` is 60–3600 (default 300); 30 requests per client per minute; failed sources render an "invalid" SVG. Shields: `style` = `flat`, `flat-square`, `plastic`, `for-the-badge`, `social`; `labelColor` (`colorA`), `logoColor`, `color`/`messageColor` (names/hex); `link` accepted but never drawn.
10. **PNG output.** `format=png` works on `/badge`, `/badge/dynamic/*` and `/endpoint`; the path suffix `/badge/<label>-<message>-<color>.png` is equivalent. Default is `format=svg`; `format=json` still returns metadata. The Worker rasterizes with `@cf-wasm/resvg` and an embedded font — no third-party fonts or images — and serves `image/png` with a `public` cache. Limits: no remote fonts/images (external references rejected), input ≤ 1 MB. Multi-token paths unsupported.

### Live parameter details

- `/stats`: `user`, `view=tile|card|compact|spark|badge`; `kind=badge` aliases `view=badge`; `title`/`subtitle` override label/description.
- `/chart`: `type`, `user`, plus `repo` for `activity`, `languages`, `top-repos`, `contributors`.
- `chips=a,b,c` (≤4) renames followers/repos/stars when three are supplied.
- `/badge/dynamic/<format>` takes `url` plus `query` for structured formats or `search` for `regex`; `replace`, `flags`, `prefix`, `suffix`, `label`, `color`/`messageColor`, `format`, `cacheSeconds` optional.
- `/endpoint?url=…` reads endpoint JSON; `message` overrides the source message only when `isError` is false; `format=json` serves metadata as `application/json`.
- Gitea/Forgejo: `W/status?type=gitea-release&user=gitea&repo=tea&host=forgejo.example.org` — hostname or `https://` URL, normalized.
- Verified targets: `codecov/example-python` (97.61%), `gitlab-org/gitlab-runner` (release/issues), `gitea/tea` + `host=gitea.com` (v0.16.0), `circleci/circleci-docs`, `jenkins.debian.net` (SUCCESS), `server=81384788765712384` (online). E.g. `W/status?type=coverage&user=codecov&repo=example-python`.

### Shields path escaping

In `/badge/<label>-<message>-<color>`, percent-encoded parts are decoded up to twice (`%23` → `#`, `%2523` → `#`; encode a literal `%` as `%25`). Then `_` → space, `__` → `_`, `--` → `-`. Example: `/badge/code__style-prettier--ready-%2322c55e` gives label `code_style`, message `prettier-ready`, color `#22c55e`. The same applies to `/github/...` segments.

### Animation vocabulary

Canonical names are what the configurator writes; aliases still work:

| Vocabulary | Canonical names | Accepted aliases |
|---|---|---|
| Tiles | `none`, `shimmer`, `pulse`, `float`, `orbit`, `scan`, `blink`, `trace` | `wobble`→`float`, `spin`→`orbit`, `breath`→`pulse`, `typing`→`scan`, `reveal`→`shimmer`, `grow`→`shimmer`, `draw`→`pulse`, `pop`→`float` |
| Badges | `none`, `breath`, `pulse`, `trace`, `wobble`, `float`, `spin` | `shimmer`→`breath`, `reveal`→`breath`, `typing`→`breath`, `blink`→`pulse`, `orbit`→`spin`, `scan`→`trace`, `draw`→`trace` |
| Live (`/stats`, `/chart`, `/status`, `/badge`) | `none`, `pulse`, `blink`, `shimmer`, `float`, `trace`, `breath`, `orbit`, `wobble`, `spin` | `scan`→`shimmer` |

### Forks and self-hosting

On a fork, substitute `PUBLIC_BASE`, `SVG_BASE`, `STATS_BASE`, `CHART_BASE` from `assets/js/site.js`; `W` = `SVG_BASE` origin, shared by `/status`, `/badge`, `/badge/dynamic/*`, `/endpoint`, `/github/...` and `/npm|crates|pypi/v/...`. With `base`, use it as that family's origin; never mix bases. Catalog ids are identical.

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
<picture>
  <source media="(prefers-color-scheme: light)" srcset="W/svg?c=<hash>&amp;theme=light">
  <img src="W/svg?c=<hash>&amp;theme=dark" alt="acme-cli">
</picture>

<picture>
  <source media="(prefers-color-scheme: light)" srcset="https://tuile-svg.devbyben.workers.dev/badge/build-passing-green.png?theme=light">
  <img src="https://tuile-svg.devbyben.workers.dev/badge/build-passing-green.png?theme=dark" alt="Build passing">
</picture>
```

See `skills/tuile/references/dynamic.md` for copyable snippets. Static catalog images need no hash: `https://benoitpetit.github.io/tuile/badges/paypal-chip-dark.svg` / `...-light.svg`.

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
| Guessed status type, provider field or missing `user`/`repo` | Use a `type=` from the table above; `service`, `package`, `uptime`, `jenkins-build`, `nuget-version`, `discord-online` need no repository |
| Guessed chart params | Use `type=`, then `style=`, plus `repo=` when the chart needs a repository |
| Inline SVG in `src` | Use a Worker URL; GitHub strips `data:image/svg+xml` |
| Only a dark URL | Add the light `<source>` |
| `?c=<hash>` without `theme` | Add `&theme=dark` / `&theme=light` |
| Raw `&` in an HTML attribute | Escape it as `&amp;` |
| Guessed `url=`, `host=` or `job=` | Real HTTPS source only: no userinfo, IP, localhost, `.local`, `.internal`, redirects; `host` is bounded to two instances |
| `search` on JSON/XML/YAML/TOML or `query` on regex | Use `query` for structured sources, `search` for regex |
| Expecting `link` in the SVG or a multi-token path | GitHub strips `link`; use one token and add `format=png` or `.png` for raster |