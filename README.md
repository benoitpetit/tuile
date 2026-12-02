<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="https://benoitpetit.github.io/tuile/tiles/tuile-terminal-indigo-light.svg">
    <img src="https://benoitpetit.github.io/tuile/tiles/tuile-terminal-indigo-dark.svg" alt="tuile: SVG badges and header tiles for READMEs">
  </picture>
</p>

<p align="center">
  <img src="https://benoitpetit.github.io/tuile/badges/typescript-chip-static-dark.svg" alt="TypeScript">
  <img src="https://benoitpetit.github.io/tuile/badges/go-chip-static-dark.svg" alt="Go">
  <img src="https://benoitpetit.github.io/tuile/badges/react-chip-static-dark.svg" alt="React">
  <img src="https://benoitpetit.github.io/tuile/badges/docker-chip-static-dark.svg" alt="Docker">
  <img src="https://benoitpetit.github.io/tuile/badges/git-chip-static-dark.svg" alt="Git">
  <img src="https://benoitpetit.github.io/tuile/badges/build-passing-chip-static-dark.svg" alt="Build passing">
  <img src="https://benoitpetit.github.io/tuile/badges/open-source-chip-static-dark.svg" alt="Open Source">
  <img src="https://benoitpetit.github.io/tuile/badges/mit-chip-static-dark.svg" alt="MIT license">
</p>

# tuile

An open library of **technical badges** and **header tiles** in SVG for READMEs (GitHub, Gitea, GitLab…). Animated, configurable, and served through **public links** you can paste straight into a Markdown file. The catalog is static; custom configurations are rendered on demand by a small Cloudflare Worker.

- 310 badges for languages, frameworks, tools, AI agents, GitHub statistics, build states, statuses, licenses, community projects, social networks and donations. They share one geometry and four finishes (surface, tinted, outline, solid), with 177 real brand logos from simple-icons in a dark and a light version. LinkedIn is not included: simple-icons removed it for trademark reasons.
- 175 header tiles in 14 styles: gradients, a terminal, neon, paper, chips, orbit, progress, activity bars, traced outlines, AI agent topologies (hub linked to its tools), score/metrics layouts, build/deploy status panels, sparklines, contribution heatmaps and data dashboards. They come in 14 colour palettes. All are 960 × 200 px with the same thin border, in a dark and a light version.
- Dedicated **AI & Agents** and **Stats** badge categories: Claude Code, Gemini, LangChain, MCP, RAG, eval scores, stars, forks, followers, contributors, plus modern tooling (Deno, Vitest, Biome, OpenTelemetry, Kafka…).
- A configurator for text, brand logos or a custom SVG path, colors, font, style and looping animations, with a live preview.
- A standalone SVG file you host in your own repository, with no third-party URL to break.
- Each tile has a `<title>`, stays readable without animation and respects `prefers-reduced-motion`.

All animations are **continuous loops inside the SVG** (breathing, pulse, rotation, floating, border trace, shimmer, orbit, scan). There are no entrance animations. Every tile style supports all seven tile animations: `shimmer`, `pulse`, `float`, `orbit`, `scan`, `blink` and `trace`.

## Animation names

Tiles, badges and live endpoints use one shared vocabulary. Canonical names are what the configurator writes; the aliases below are still accepted so existing links keep working.

| Vocabulary | Canonical names | Accepted aliases |
|---|---|---|
| Tiles | `none`, `shimmer`, `pulse`, `float`, `orbit`, `scan`, `blink`, `trace` | `wobble`→`float`, `spin`→`orbit`, `breath`→`pulse`, `typing`→`scan`, `reveal`→`shimmer`, `grow`→`shimmer`, `draw`→`pulse`, `pop`→`float` |
| Badges | `none`, `breath`, `pulse`, `trace`, `wobble`, `float`, `spin` | `shimmer`→`breath`, `reveal`→`breath`, `typing`→`breath`, `blink`→`pulse`, `orbit`→`spin`, `scan`→`trace`, `draw`→`trace` |
| Live (`/stats`, `/chart`, `/status`, `/badge`) | `none`, `pulse`, `blink`, `shimmer`, `float`, `trace`, `breath`, `orbit`, `wobble`, `spin` | `scan`→`shimmer` |

## Agent ready

An AI agent can generate correct README snippets without inventing URLs. The portable skill lives in `skills/tuile/SKILL.md` (also linked from the landing page). Install it with `npx skills add benoitpetit/tuile`, or point your agent at the file directly. It documents the three URL families (static catalog, custom `/svg` hash, live `/stats` and `/chart`), the shared configuration options, and the dark/light `<picture>` pattern.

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

The **Copy Markdown** button generates the second version directly. Catalog links point to the public GitHub Pages URL.

A **custom badge** from the configurator has no static file on GitHub Pages. Pick `Image source` before copying:

- **Public URL** (default) — the snippet points to the tuile image service, a Cloudflare Worker that renders your exact configuration on the fly from the URL. Paste it straight into a README: it works like a catalog badge, in dark and light, with no file to host. The service lives in `worker/` (`npm run deploy:worker` after changing `SVG_BASE` in `assets/js/site.js`).
- **Hosted file** — download the dark and light SVGs, commit them to your repository, then paste their folder URL in `Image folder URL` (leave it empty to reference files stored next to your README). Fully self-hosted, with no third-party URL to break.
- **Embedded SVG** — the SVG is inlined as a data URI. Some Markdown renderers, including GitHub, strip data URIs, so prefer one of the two options above there.

The **Copy link** field is a shareable configuration link: opening it restores every setting in the editor. It uses the same encoded configuration as the public image URL.

## Live GitHub stats

The [stats page](https://benoitpetit.github.io/tuile/stats.html) turns any public GitHub profile into a header tile or a badge showing followers, repositories and total stars. A live catalog of example profiles is also on the [homepage](https://benoitpetit.github.io/tuile/#stats). The Worker calls the GitHub API server-side — an SVG loaded as an image cannot do it itself — and caches each result for one hour.

```markdown
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="https://tuile-svg.devbyben.workers.dev/stats?user=benoitpetit&kind=tile&theme=light">
    <img src="https://tuile-svg.devbyben.workers.dev/stats?user=benoitpetit&kind=tile&theme=dark" alt="@benoitpetit GitHub stats">
  </picture>
</p>
```

Five views are available through `view`: `tile` (960 × 200), `card` (480 × 200), `compact` (960 × 120), `spark` (minimal counters, 960 × 100) and `badge` (34 px). For badge view, choose `metric=stars|followers|repos|forks|gists|issues|prs` to keep the live number beside an optional custom `title`. `issues` and `prs` show the open issue and open pull request counts. `kind=badge` still works as an alias. When a profile does not exist or GitHub is down, the Worker returns a readable SVG placeholder instead of a broken image.

The Worker uses the `GITHUB_TOKEN` secret (5000 requests/hour) and falls back to the public API (60 requests/hour) if the token is refused. To deploy your own, run `npm run deploy:worker` and set the secret with `wrangler secret put GITHUB_TOKEN`.

## Charts from GitHub data

The [charts page](https://benoitpetit.github.io/tuile/charts.html) renders repository and profile data as 960 × 200 SVGs. Five chart types are available:

- `activity` — 52 weeks of commits (`/repos/{owner}/{repo}/stats/commit_activity`)
- `languages` — bytes per language (`/repos/{owner}/{repo}/languages`)
- `top-repos` — a profile's five most-starred repositories
- `events` — public events over the last 14 days
- `contributors` — commits per contributor

```markdown
![Languages](https://tuile-svg.devbyben.workers.dev/chart?type=languages&user=benoitpetit&repo=tuile&theme=dark)
```

Six visual styles are available with `style=bars` (default), `style=line` and `style=area` (time series: activity and events), `style=donut`, `style=stacked` and `style=waterfall` (breakdowns: languages, top repositories and contributors). Incompatible styles fall back to bars. A live gallery of examples is on the [homepage](https://benoitpetit.github.io/tuile/#charts). Results are cached for one hour; GitHub endpoints that return `202` while computing are retried with backoff and fall back to `/stats/participation` when needed.

## Live status badges

The [Live Status collection](https://benoitpetit.github.io/tuile/#status) and its [configurator](https://benoitpetit.github.io/tuile/status.html) generate badges from public data:

| Family | `type=` | Source and options |
|---|---|---|
| CI & quality | `build` | Latest GitHub Actions run; optional `workflow` filename or ID and `branch` |
| | `checks` | Check runs for the latest commit; optional `branch` |
| | `coverage` | Public Codecov report for the default branch; green ≥90%, amber ≥70%, red below 70% |
| Delivery & health | `deployment` | Latest GitHub deployment and its status; optional `environment` |
| | `release` | Latest published GitHub release, falling back to a tag; optional `channel=stable`, `prerelease` or `tag` |
| | `service` | Current GitHub service health, including maintenance and outages; no `user` or `repo` |
| Repository | `issues` | Open issues excluding pull requests |
| | `pulls` | Open pull request count; optional `pr` number to show its state |
| | `repository` | Active, archived or disabled status |
| | `license` | Detected SPDX identifier, custom license or no license |
| | `stars` | Stargazer count of the public repository |
| | `forks` | Fork count of the public repository |
| | `contributors` | Contributor count (first-page pagination of the GitHub API) |
| | `last-commit` | Latest commit on the default branch as `sha7 · <n>d ago` |
| Packages & sites | `package` | Latest version from npm, PyPI or crates.io; `package` name and `registry=npm\|pypi\|crates` (default `npm`) |
| | `uptime` | Reachability of an `https://` site through a HEAD request, up or down; `site` address |

Use the **Preview possible states** section to compare appearances. The exported badge always uses the live source. `layout=split` colors the status segment; `layout=inline` colors its text. Both keep the status color when you set your own label (`title`), accent, icon, finish, font or motion. The configurator copies dark/light README snippets and a link that retains your settings. Technical badge and header presets remain static and keep their original URLs.

```markdown
![Build](https://tuile-svg.devbyben.workers.dev/status?type=build&user=benoitpetit&repo=tuile&theme=dark)
![Build](https://tuile-svg.devbyben.workers.dev/badge/build-passing-green)
```

`/badge/<label>-<message>-<color>` is a custom static badge. It accepts `logo`, `style`, `font`, `animation`, `accent` and `theme`; named colors include green, red, blue, yellow, orange, purple and grey. Live aliases include `/github/actions/workflow/status/<owner>/<repo>/<workflow>` (workflow optional), `/github/checks/<owner>/<repo>`, `/github/v/release/<owner>/<repo>`, `/github/issues/<owner>/<repo>`, `/github/issues-pr/<owner>/<repo>`, `/github/deployments/<owner>/<repo>`, `/github/license/<owner>/<repo>`, `/github/stars/<owner>/<repo>`, `/github/forks/<owner>/<repo>`, `/github/contributors/<owner>/<repo>` and `/github/last-commit/<owner>/<repo>`. Package versions use `/npm/v/<package>`, `/crates/v/<package>` and `/pypi/v/<package>`.

Readers of public badges need no token. The Worker caches active and waiting states for 30 seconds, other states for up to five minutes. Unfiltered build badges can pick up a recent signed `workflow_run` event from the `BUILD_STATE` KV namespace; the GitHub API supplies the state when a fresh event is unavailable. GitHub's README image cache can delay what readers see. To onboard a webhook, the maintainer calls `POST /webhook/setup` with the `BUILD_TOKEN` bearer token and `{"owner":"…","repo":"…"}`; use the returned repository secret for the `workflow_run` event at `/webhook/github` with content type `application/json`.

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

Brand logos are extracted from `simple-icons` with `npm run icons` and committed to `assets/js/brand-icons.js`. LinkedIn is absent because simple-icons removed it for trademark reasons. The site has no runtime dependency.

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
worker/                    Cloudflare Worker: SVG on demand for custom configs
tests/                     Unit tests (npm test)
skills/tuile/SKILL.md      Portable skill for AI agents
.github/workflows/         Pages deployment
```

## License

MIT. Do whatever you want with it.
