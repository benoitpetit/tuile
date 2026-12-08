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

An open library of **technical badges** and **header tiles** in SVG for READMEs (GitHub, Gitea, GitLab…). Animated, configurable, and served through **public links** you can paste straight into a Markdown file. The catalog is static; custom configurations and live GitHub data are rendered on demand by a small Cloudflare Worker.

**Live catalog: [benoitpetit.github.io/tuile](https://benoitpetit.github.io/tuile/)** — every card shows the URL to paste.

## What's inside

- 310 badges for languages, frameworks, tools, AI agents, GitHub statistics, build states, statuses, licenses, community projects, social networks and donations. They share one geometry and four finishes (surface, tinted, outline, solid). The catalog ships one default finish per badge; the other three are generated for every badge in `badges/styles/`. There are 177 real brand logos from simple-icons in a dark and a light version. Badge categories: Languages, Frameworks, Tools, AI & Agents, Stats, Status, Licenses, Community, Social, Donations, Static.
- 175 header tiles in 14 styles (gradient, terminal, neon, paper, chips, orbit, progress, activity bars, traced outline, AI agent topology, metrics, build status, sparkline, contribution heatmap) and 14 colour palettes. All are 960 × 200 px with the same thin border, in a dark and a light version. Tile categories: Projects, Technologies, AI & Agents, Status, Data, Community, Social, Donations, Quotes.
- **Live services** on a Cloudflare Worker: GitHub profile stats, data charts, status badges for builds, releases, packages and sites — all rendered server-side and cached.
- A **configurator** for text, brand logos or a custom SVG path, colors, font, style and looping animations, with a live preview and dark/light snippets.
- A **standalone SVG file** you host in your own repository, with no third-party URL to break.
- Every image carries a `<title>`, stays readable without animation and respects `prefers-reduced-motion`.

## Animations

All animations are **continuous loops inside the SVG** — breathing, pulse, rotation, floating, border trace, shimmer, orbit, scan. There are no entrance animations, and every image cuts its motion under `prefers-reduced-motion`.

Every tile style supports all seven tile animations; badge and live animations are global. Canonical names are what the configurator writes; aliases are still accepted so existing links keep working.

| Vocabulary | Canonical names | Accepted aliases |
|---|---|---|
| Tiles | `none`, `shimmer`, `pulse`, `float`, `orbit`, `scan`, `blink`, `trace` | `wobble`→`float`, `spin`→`orbit`, `breath`→`pulse`, `typing`→`scan`, `reveal`→`shimmer`, `grow`→`shimmer`, `draw`→`pulse`, `pop`→`float` |
| Badges | `none`, `breath`, `pulse`, `trace`, `wobble`, `float`, `spin` | `shimmer`→`breath`, `reveal`→`breath`, `typing`→`breath`, `blink`→`pulse`, `orbit`→`spin`, `scan`→`trace`, `draw`→`trace` |
| Live (`/stats`, `/chart`, `/status`, `/badge`) | `none`, `pulse`, `blink`, `shimmer`, `float`, `trace`, `breath`, `orbit`, `wobble`, `spin` | `scan`→`shimmer` |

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

The **Copy Markdown** button on each card generates the second version directly. Catalog ids are listed in `badges/manifest.json` and `tiles/manifest.json`.

### Custom badge from the configurator

Most custom configurations have no static file on GitHub Pages. Pick `Image source` before copying:

- **Public URL** (default) — the snippet normally points to the tuile image service, a Cloudflare Worker that renders your exact configuration on the fly from the URL. When the configuration matches a catalog badge except for its finish, the configurator and Composer use the matching prebuilt SVG instead (default finish in `badges/`, the three alternates in `badges/styles/`), so changing only the finish does not call the Worker. Paste it straight into a README: it works like a catalog badge, in dark and light, with no file to host. The service lives in `worker/` (`npm run deploy:worker` after changing `SVG_BASE` in `assets/js/site.js`).
- **Hosted file** — download the dark and light SVGs, commit them to your repository, then paste their folder URL in `Image folder URL` (leave it empty to reference files stored next to your README). Fully self-hosted, with no third-party URL to break.
- **Embedded SVG** — the SVG is inlined as a data URI. Some Markdown renderers, including GitHub, strip data URIs, so prefer one of the two options above there.

The static shortcut applies when the rest of the config matches a catalog badge: same label, icon, accent and animation, with the default sans font, empty message and no extra colors or speed change. Adding any of those dynamic values falls back to the Worker.

The **Copy link** field is a shareable configuration link: opening it restores every setting in the editor. It uses the same encoded configuration as the public image URL.

## Live GitHub stats

The [stats page](https://benoitpetit.github.io/tuile/stats.html) turns any public GitHub profile into a header tile or a badge showing followers, repositories and total stars. A live catalog of example profiles is also on the [homepage](https://benoitpetit.github.io/tuile/#stats). The Worker calls the GitHub API server-side — an SVG loaded as an image cannot do it itself — and caches each result for one hour. The homepage gallery uses committed static previews with demo numbers, so browsing it never calls the Worker. The stats configurator also starts on a committed static preview and loads the live endpoint only when you interact or click Live.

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

Six visual styles are available with `style=bars` (default), `style=line` and `style=area` (time series: activity and events), `style=donut`, `style=stacked` and `style=waterfall` (breakdowns: languages, top repositories and contributors). Incompatible styles fall back to bars. A live gallery of examples is on the [homepage](https://benoitpetit.github.io/tuile/#charts); its cards use committed static previews with demo series, while the chart configurator starts on a static preview and calls the live endpoint when you interact or click Live. Results are cached for one hour; GitHub endpoints that return `202` while computing are retried with backoff and fall back to `/stats/participation` when needed.

## Live status badges

The [Live Status collection](https://benoitpetit.github.io/tuile/#status) and its [configurator](https://benoitpetit.github.io/tuile/status.html) generate badges from public data. Twenty-four types in four families:


| Family | `type=` | Source and options |
|---|---|---|
| CI & quality | `build` | Latest GitHub Actions run; optional `workflow` filename or ID and `branch` |
| | `checks` | Check runs for the latest commit; optional `branch` |
| | `coverage` | Public Codecov report for the default branch (e.g. `codecov/example-python`, 97.61%); green ≥90%, amber ≥70%, red below 70% |
| | `jenkins-build` | Last build of a public Jenkins job; required HTTPS `job` URL ending in `/job/…/api/json` (e.g. the `jenkins.debian.net` bookworm bootstrap job, SUCCESS) |
| | `circleci-build` | Latest CircleCI pipeline of a public GitHub repository (e.g. `circleci/circleci-docs`) |

| Delivery & health | `deployment` | Latest GitHub deployment and its status; optional `environment` |
| | `release` | Latest published GitHub release, falling back to a tag; optional `channel=stable`, `prerelease` or `tag` |
| | `service` | Current GitHub service health, including maintenance and outages; no `user` or `repo` |
| | `gitlab-release` | Latest release of a public GitLab project (e.g. `gitlab-org/gitlab-runner`) |
| | `gitea-release` | Latest release on any public Gitea/Forgejo instance (e.g. `gitea/tea`, v0.16.0); optional `host` takes a hostname (`gitea.com`, `codeberg.org`, or e.g. `forgejo.example.org`) or a full `https://` URL, normalized by the Worker (default `gitea.com`) |

| Repository | `issues` | Open issues excluding pull requests |
| | `pulls` | Open pull request count; optional `pr` number to show its state |
| | `repository` | Active, archived or disabled status |
| | `license` | Detected SPDX identifier, custom license or no license |
| | `stars` | Stargazer count of the public repository |
| | `forks` | Fork count of the public repository |
| | `contributors` | Contributor count (first-page pagination of the GitHub API) |
| | `last-commit` | Latest commit on the default branch as `sha7 · <n>d ago` |
| | `gitlab-issues` | Open issues of a public GitLab project (e.g. `gitlab-org/gitlab-runner`) |

| Packages & sites | `package` | Latest version from npm, PyPI or crates.io; `package` name and `registry=npm\|pypi\|crates` (default `npm`) |
| | `uptime` | Reachability of an `https://` site through a HEAD request, up or down; `site` address |

| | `nuget-version` | Latest NuGet version; required `package` name |
| | `discord-online` | Online members from a public Discord widget (e.g. `server=81384788765712384`, online); required numeric `server` ID |


The seven third-party providers need `user` and `repo` when applicable: `gitlab-release`, `gitlab-issues` and `circleci-build`; `gitea-release` accepts `host` for any public Gitea/Forgejo instance (suggested: `gitea.com` default, `codeberg.org`; e.g. `forgejo.example.org`), as a hostname or full `https://` URL normalized to `host[:port]`; `jenkins-build` needs a public HTTPS `job` URL ending in `/job/…/api/json`; `nuget-version` needs `package`, and `discord-online` needs a numeric `server`. They call providers over HTTPS only — no userinfo, local IP, `.local`/`.internal` host or redirects — with a 5 s timeout and a readable fallback (`no release`, `unavailable`) instead of a broken image.

The Docker pull and Coveralls coverage badge types are no longer offered: Docker Hub rate-limits Cloudflare egress IPs and still answers 429 even when authenticated, while Coveralls does not expose a public coverage API according to its official documentation. Neither badge could be reliable, so both types were removed. A third registry provider was retired for the same reason; see `skills/tuile/references/dynamic.md`.

Use the **Preview possible states** section to compare appearances. The exported badge always uses the live source. The configurator starts on the committed `status-01-build` preview and loads live data only when you interact or click Live; a link that carries its settings opens live. `layout=split` colors the status segment; `layout=inline` colors its text. Both keep the status color when you set your own label (`title`), accent, icon, finish, font or motion. The configurator copies dark/light README snippets and a link that retains your settings; the package and uptime inputs come prefilled with example values, and an incomplete target previews a readable placeholder badge. Technical badge and header presets remain static and keep their original URLs.

```markdown
![Build](https://tuile-svg.devbyben.workers.dev/status?type=build&user=benoitpetit&repo=tuile&theme=dark)
![Build](https://tuile-svg.devbyben.workers.dev/badge/build-passing-green)
```

`/badge/<label>-<message>-<color>` is a custom static badge. It accepts `logo`, `style`, `font`, `animation`, `accent` and `theme`; named colors include green, red, blue, yellow, orange, purple and grey. Live aliases include `/github/actions/workflow/status/<owner>/<repo>/<workflow>` (workflow optional), `/github/checks/<owner>/<repo>`, `/github/v/release/<owner>/<repo>`, `/github/issues/<owner>/<repo>`, `/github/issues-pr/<owner>/<repo>`, `/github/deployments/<owner>/<repo>`, `/github/license/<owner>/<repo>`, `/github/stars/<owner>/<repo>`, `/github/forks/<owner>/<repo>`, `/github/contributors/<owner>/<repo>` and `/github/last-commit/<owner>/<repo>`. Package versions use `/npm/v/<package>`, `/crates/v/<package>` and `/pypi/v/<package>`.

Readers of public badges need no token. The Worker caches active and waiting states for 30 seconds, other states for up to five minutes. Unfiltered build badges can pick up a recent signed `workflow_run` event from the `BUILD_STATE` KV namespace; the GitHub API supplies the state when a fresh event is unavailable. GitHub's README image cache can delay what readers see. To onboard a webhook, the maintainer calls `POST /webhook/setup` with the `BUILD_TOKEN` bearer token and `{"owner":"…","repo":"…"}`; use the returned repository secret for the `workflow_run` event at `/webhook/github` with content type `application/json`.


Arbitrary shields.io-compatible endpoint JSON is also supported: `/endpoint?url=<https-source>` reads `{"schemaVersion":1,"label":"…","message":"…","color":"…","isError":false}` and an optional `message` overrides the source message only when `isError` is false. Setting `isError:true` locks the message and color to the source values. The `/badge` endpoint and the live aliases accept the same shields styles and `labelColor`/`logoColor` options as the dynamic endpoints below.

## Dynamic badges from any source

Need a version, a count or a status from a document outside GitHub? The Worker fetches the source server-side, extracts one value and renders it as a normal SVG badge — the same flow as shields.io dynamic badges. Use `query` for structured formats and `search` for regex, never both. Adding `format=json` returns `{label,message,color,isError}` as `application/json` instead of an SVG; `format=png` returns a raster image.

| Endpoint | Source format | Selector |
|---|---|---|
| `/badge/dynamic/json?url=…&query=…` | JSON | `$.a.b`, `$.items[0].name`, `$.items[*].name` |
| `/badge/dynamic/xml?url=…&query=…` | XML | `//tag`, `//tag/@attr`, `local-name()` predicates |
| `/badge/dynamic/yaml?url=…&query=…` | YAML | `a.b` over indentation |
| `/badge/dynamic/toml?url=…&query=…` | TOML | `section.key` |
| `/badge/dynamic/regex?url=…&search=…` | any text | regex with `$1` in `replace`, `flags=ims` |
| `/endpoint?url=…` | shields endpoint JSON | `schemaVersion` 1 payload |

```markdown
![Version](https://tuile-svg.devbyben.workers.dev/badge/dynamic/json?url=https%3A%2F%2Fexample.com%2Fpackage.json&query=$.version&label=version&style=flat-square)

![Version](https://tuile-svg.devbyben.workers.dev/badge/dynamic/regex?url=https%3A%2F%2Fexample.com%2Fapp.txt&search=version%3D%28%5B0-9.%5D%2B%29&replace=$1&flags=m)

![Status](https://tuile-svg.devbyben.workers.dev/endpoint?url=https%3A%2F%2Fexample.com%2Fstatus.json&label=status)
```

Replace the `example.com` source with a URL you actually know; never guess a remote URL, path or selector. Dark/light snippets use the usual `<picture>` pattern with `theme=light` and `theme=dark` on the same dynamic URL.

| Parameter | Meaning |
|---|---|
| `url` | Required HTTPS source |
| `query` / `search` | Extraction path (`query` for JSON/XML/YAML/TOML, `search` for regex only) |
| `replace` / `flags` | Regex replacement (`$1`) and `ims` modifiers |
| `prefix` / `suffix` | Text wrapped around the extracted value |
| `label` / `message` / `color` / `messageColor` | Override badge text and color |
| `labelColor` (`colorA`) / `logoColor` / `logo` | Shields-compatible presentation, named colors or hex |
| `style` | `flat`, `flat-square`, `plastic`, `for-the-badge`, `social` |
| `theme` | `dark` / `light` |
| `cacheSeconds` | 60–3600 seconds, default 300 |
| `format` | `json` for metadata; SVG by default |
| `link` | Accepted for compatibility but never drawn in the SVG (GitHub strips it) |

| Guard | Rule |
|---|---|
| Scheme | HTTPS only — no userinfo, literal IP address, `localhost`, `.local` or `.internal` |
| Redirects | Refused |
| Timeout | 5 seconds |
| Body | At most 1 MB |
| `cacheSeconds` | 60–3600 seconds, default 300 |
| Failure | A readable "invalid" SVG instead of a broken image |

These guards apply to every dynamic and endpoint URL; the Worker fetches the source server-side because an SVG loaded as an image cannot do it itself.

Styling follows shields.io: the five styles above, `labelColor`, `logoColor` and `color`/`messageColor` as names or hex. `link` is accepted but GitHub strips it from SVG images, so it never appears; multi-token paths are not supported. PNG output is described below.

## PNG output

Add `format=png` to `/badge`, `/badge/dynamic/*` or `/endpoint` to get a raster badge instead of an SVG. The static path form `/badge/<label>-<message>-<color>.png` is equivalent to `format=png` on `/badge`. The Worker rasterizes the generated SVG with `@cf-wasm/resvg` and an embedded font: no third-party rendering service and no system font is needed. Responses carry `Content-Type: image/png` and a `public` cache.

```markdown
<picture>
  <source media="(prefers-color-scheme: light)" srcset="https://tuile-svg.devbyben.workers.dev/badge/build-passing-green.png?theme=light">
  <img src="https://tuile-svg.devbyben.workers.dev/badge/build-passing-green.png?theme=dark" alt="Build passing">
</picture>
```

`format=svg` remains the default and `format=json` still returns badge metadata (`{label,message,color,isError}`). The SVG must not reference remote fonts or images — external references are rejected — and its input is limited to 1 MB. There is no per-client quota or `429`: live endpoints are cached at the edge and a failing provider renders a readable fallback badge instead of breaking a README.

## Agent ready

An AI agent can generate correct README snippets without inventing URLs. The portable skill lives in `skills/tuile/SKILL.md` (also linked from the landing page). Install it with `npx skills add benoitpetit/tuile`, or point your agent at the file directly. It documents the five URL families (static catalog, custom `/svg` hash, and the live `/stats`, `/chart`, `/status` and `/badge` endpoints), the `/badge/dynamic/*` and `/endpoint` source families, all 24 live status types including eight third-party providers, SVG and PNG output (`format=png`), shields.io-compatible styling (`style`, `labelColor`, `logoColor`, `color`/`messageColor`), the shared configuration options, the dark/light `<picture>` pattern and the common 404 traps.

## Traffic and caching

The configurators no longer call the Worker on page load. Stats, charts and status start on a committed dark/light SVG from `previews/` and load the live endpoint after the first interaction (or immediately when the link carries its settings or you click Live). The homepage galleries are entirely static.

GitHub Pages caches immutable assets for a year with `immutable` via the root `_headers` file: `/previews/`, `/badges/`, `/assets/img/` and `/tiles/`. HTML, JavaScript and CSS revalidate on every load (`max-age=0, must-revalidate`), so deploys do not show stale interface code.

The Worker now sends `s-maxage` and `stale-while-revalidate` alongside `max-age` for the live endpoints (`/stats`, `/chart`, `/status`, `/badge/dynamic` and `/endpoint`). The static custom-badge route `/svg?c=…` is immutable for one year with a one-day stale-while-revalidate window, because its config hash is content-addressed. If the Worker route does not already have a Cloudflare Cache Rule, enable caching on it so those headers are honored at the edge.

## Run locally

```bash
npm run dev       # http://localhost:4173
```

> ES modules and `fetch` require an HTTP server: don't open `index.html` by double-clicking it.

To test against a local copy of the Worker (no calls to the production service), start it in a second terminal:

```bash
npm run dev:worker # http://127.0.0.1:8787
```

Then open any page with `&local=1`, for example `http://localhost:4173/configurator.html?mode=badge&local=1`. Generated links point to the local Worker and the local site instead of the production service.

If `?local=1` is added manually to a production URL, local mode is blocked: the page falls back to the production Worker, and the configurator's public badge links use a static warning badge (`assets/fallback/local-mode-fallback.svg`) instead of a localhost URL. `npm run fallback:badge` regenerates that badge.

## Deploy on your own repository

The included workflow `.github/workflows/deploy.yml` publishes the site on every push to `main`. In the repository settings, choose **Settings → Pages → Build and deployment → Source: GitHub Actions**.

You can also enable Pages manually with **Source: Deploy from a branch**, `main` / `/(root)`.

Links copied from the catalog are built from `publicBase()` in `assets/js/worker-urls.js`. After a fork or on a custom domain, update `PROD_PAGES_BASE` and the `benoitpetit.github.io` check in `publicBase()` to your own Pages URL. The same approach works with Gitea Pages or GitLab Pages. The live services deploy separately with `npm run deploy:worker`.

## Regenerate gallery previews

The stats, charts and status collections on the homepage load committed dark/light SVGs from `previews/`. Regenerate them after changing the examples, the renderers or the demo data:

```bash
npm run previews
```

The generator uses the Worker renderers with local demo data — no GitHub API call. Stale SVGs are deleted automatically. The configurators start on a committed static preview and call the Worker only when you interact or click Live.

## Add a badge to the catalog

1. Add a line to `assets/js/badges.js`: `[category, label, icon, color, finish, animation]`.
2. Regenerate the public files:

   ```bash
   npm run presets
   ```

3. The default SVGs, the three alternate finishes in `badges/styles/`, `badges/manifest.json` and `assets/js/badge-variants.js` are updated; SVGs removed from the catalog are deleted automatically. The README counts are test-enforced — keep them in sync.

Brand logos are extracted from `simple-icons` with `npm run icons` and committed to `assets/js/brand-icons.js`. LinkedIn is absent because simple-icons removed it for trademark reasons. The site has no runtime dependency.

## Layout

```
index.html                 Catalog (badges + headers + live galleries)
configurator.html          Custom badge and tile editor
stats.html                 Live GitHub stats configurator
charts.html                GitHub data charts configurator
status.html                Live status configurator
assets/css/style.css       Site styles
assets/logo.png            Source logo artwork
assets/logo-mark.png       Transparent mark in the header of all five pages
favicon.ico                Multi-size favicon used by all five pages
favicon.png                PNG favicon
apple-touch-icon.png       iOS home-screen icon
assets/js/tile-engine.js   SVG engine: renderBadge() + renderTile()
assets/js/badges.js        Badge catalog (11 categories)
assets/js/badge-variants.js Generated style-variant mapping (4 finishes per badge)
assets/js/badge-variant.js  Static-match helper used by the configurator/Composer
assets/js/presets.js       Header catalog (14 styles, 14 palettes)
assets/js/status-catalog.js   Live status types shared by UI and Worker
assets/js/status-design.js    Status tones and badge rendering
assets/js/site.js          Theme, copy, download, public base URL
assets/js/worker-urls.js   Production/local Worker base resolution
assets/fallback/local-mode-fallback.svg  Static warning badge for blocked local mode
assets/js/gallery.js       Catalog galleries
assets/js/configurator.js  Configurator logic
assets/js/*-page.js        stats / charts / status page logic
assets/js/live-options.js  Shared live URL parameters
assets/js/brand-icons.js   Extracted simple-icons paths (generated)
scripts/generate-icons.mjs    Extract simple-icons paths
scripts/generate-presets.mjs  Generate static SVGs, style variants + manifests
scripts/generate-fallback-badges.mjs  Generate the local-mode fallback badge
scripts/generate-gallery-previews.mjs  Generate live-gallery previews
scripts/audit-contrast.mjs    WCAG contrast audit of the catalog
badges/                    Public badges + manifest.json + badges/styles/ alternate finishes
tiles/                     Public tiles + manifest.json
previews/                  Static dark/light previews for the live galleries
worker/                    Cloudflare Worker: stats, charts, status, custom SVGs
worker/src/                index (routing) · stats · charts · status · live-badge · live-config · webhook
tests/                     Unit tests (npm test)
skills/tuile/SKILL.md      Portable skill for AI agents
.github/workflows/         Pages deployment
```

The five pages share the transparent `assets/logo-mark.png` in their header; CSS inverts it automatically in the light theme. `favicon.ico`, `favicon.png` and `apple-touch-icon.png` are generated from `assets/logo.png`.

## License

MIT. Do whatever you want with it.
