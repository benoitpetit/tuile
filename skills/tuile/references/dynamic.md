# Dynamic badges from any source

`SKILL.md` is the source of truth for URL families and rules. This reference expands on rule 9 with copyable snippets. Replace `<https-source>` with an HTTPS URL you actually control or know — never guess a remote URL, path or selector.

## Endpoints

| Endpoint | Source | Selector |
|---|---|---|
| `/badge/dynamic/json?url=…&query=…` | JSON | `$.a.b`, `$.items[0].name`, `$.items[*].name` |
| `/badge/dynamic/xml?url=…&query=…` | XML | `//tag`, `//tag/@attr`, `local-name()` predicates |
| `/badge/dynamic/yaml?url=…&query=…` | YAML | `a.b` over indentation |
| `/badge/dynamic/toml?url=…&query=…` | TOML | `section.key` |
| `/badge/dynamic/regex?url=…&search=…` | any text | regex with `$1` in `replace`, `flags=ims` |
| `/endpoint?url=…` | shields endpoint JSON | `{"schemaVersion":1,"label":"…","message":"…","color":"…","isError":false}` |

Add `format=json` to any of them to get `{label,message,color,isError}` as `application/json` instead of an SVG.

## Parameters

| Parameter | Meaning |
|---|---|
| `url` | Required HTTPS source (never `http://`) |
| `query` | Extraction path for JSON/XML/YAML/TOML; not valid on `regex` |
| `search` / `replace` / `flags` | Regex pattern, replacement (`$1`) and `ims` modifiers; regex only |
| `prefix` / `suffix` | Text wrapped around the extracted value |
| `label` / `message` / `color` / `messageColor` | Override badge text and color |
| `labelColor` (`colorA`) / `logoColor` / `logo` | Shields-compatible presentation, names or hex |
| `style` | `flat`, `flat-square`, `plastic`, `for-the-badge`, `social` |
| `theme` | `dark` / `light` |
| `format` | `json` for metadata; default is an SVG |
| `cacheSeconds` | 60–3600, default 300 |
| `link` | Accepted for compatibility but never drawn in the SVG (GitHub strips it) |

## Snippets

```markdown
<picture>
  <source media="(prefers-color-scheme: light)" srcset="https://tuile-svg.devbyben.workers.dev/badge/dynamic/json?url=<https-source>&amp;query=$.version&amp;style=flat-square&amp;theme=light">
  <img src="https://tuile-svg.devbyben.workers.dev/badge/dynamic/json?url=<https-source>&amp;query=$.version&amp;style=flat-square&amp;theme=dark" alt="Version">
</picture>

![Version](https://tuile-svg.devbyben.workers.dev/badge/dynamic/regex?url=<https-source>&search=version%3D%28%5B0-9.%5D%2B%29&replace=$1&flags=m)

![Status](https://tuile-svg.devbyben.workers.dev/endpoint?url=<https-source>&label=status)
```

For an endpoint payload with `isError:true`, the Worker locks message and color to the source values — an override in the URL is ignored. A failed fetch (private host, redirect, timeout, body over 1 MB, bad selector) returns a readable "invalid" SVG rather than a broken image. The dynamic family is limited to 30 requests per client per minute; badge SVG paths accept a single token only.

## PNG output

`format=png` is accepted on `/badge`, `/badge/dynamic/*` and `/endpoint`. For a static badge the path suffix `/badge/<label>-<message>-<color>.png` is equivalent to adding `format=png`; both return `Content-Type: image/png` with a `public` cache. `format=svg` is the default and `format=json` still returns metadata on dynamic/endpoint.

```markdown
<picture>
  <source media="(prefers-color-scheme: light)" srcset="https://tuile-svg.devbyben.workers.dev/badge/dynamic/json?url=<https-source>&amp;query=$.version&amp;format=png&amp;theme=light">
  <img src="https://tuile-svg.devbyben.workers.dev/badge/dynamic/json?url=<https-source>&amp;query=$.version&amp;format=png&amp;theme=dark" alt="Version">
</picture>

![Static PNG](https://tuile-svg.devbyben.workers.dev/badge/build-passing-green.png)
```

The Worker rasterizes the SVG with `@cf-wasm/resvg` and an embedded font — no third-party rendering service and no system font — so the SVG must not reference remote fonts or images and must stay at or under 1 MB (external references are rejected). PNG requests on `/badge` count against the `raster` quota (30 per client per minute); `/badge/dynamic/*` and `/endpoint` PNG requests count against `dynamic` (also 30). Badge SVG paths still accept a single token only.

On a fork, replace the Worker origin above with `SVG_BASE` from `assets/js/site.js`.

## Custom Gitea/Forgejo host

`gitea-release` accepts any public Gitea or Forgejo instance through `host`: a hostname (`gitea.com` default, `codeberg.org`, or e.g. `forgejo.example.org`) or a full `https://` URL. The Worker normalizes the value to `host[:port]` and calls the instance's `/api/v1/repos/<user>/<repo>/releases?limit=1` over HTTPS.

```markdown
![Release](https://tuile-svg.devbyben.workers.dev/status?type=gitea-release&user=gitea&repo=tea&host=forgejo.example.org)
```

Only HTTPS is accepted: no userinfo, IP literal, `localhost`, `.local` or `.internal`; an optional port is kept, redirects are refused and the fetch times out after 5 s.

## Verified live status targets

Use these public targets in status examples instead of invented ones (values checked live):

| `type=` | Target | Result |
|---|---|---|
| `coverage` | `user=codecov&repo=example-python` | 97.61% |
| `gitlab-release` | `user=gitlab-org&repo=gitlab-runner` | public project |
| `gitlab-issues` | `user=gitlab-org&repo=gitlab-runner` | public project |
| `gitea-release` | `user=gitea&repo=tea` (add `host` for another public instance) | v0.16.0 |
| `circleci-build` | `user=circleci&repo=circleci-docs` | public repository |
| `jenkins-build` | `job=https://jenkins.debian.net/job/chroot-installation_bookworm_bootstrap/api/json` | SUCCESS |
| `discord-online` | `server=81384788765712384` | online |

Docker, Coveralls and Maven badges are no longer offered: Docker Hub rate-limits Cloudflare egress IPs with 429 even when authenticated, Coveralls has no public coverage API (official documentation), and Maven Central hosts are unreachable from the deployed Worker. `jenkins-build` still requires its `job` URL; `image` is no longer a status parameter.
