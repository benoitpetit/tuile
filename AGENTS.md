# Agent guidance

For any README snippet involving tuile (badges, header tiles, live stats, charts or status badges), read **`skills/tuile/SKILL.md`** first — it is the source of truth. It is also published as an installable skill (`npx skills add benoitpetit/tuile`) and mirrored through the `.claude/`, `.agents/` and `.opencode/` symlinks; edit only `skills/tuile/SKILL.md`.

Critical rules:

- **Never invent an id.** Resolve catalog ids in `badges/manifest.json` or `tiles/manifest.json`; guess-free URLs are the whole point of the skill.
- **Never invent a parameter or endpoint.** Use only the URL families and options documented in the skill.
- **Two URLs per image.** Emit `<picture>` with a `(prefers-color-scheme: light)` `<source>` and a dark default `<img>`.
- **Escape `&` as `&amp;`** in HTML attributes (`srcset`, `src`).
- **No `data:` URI** as an image URL: GitHub strips inline SVG data URIs.
- On a fork, replace the upstream hosts with the fork's `PUBLIC_BASE`, `SVG_BASE`, `STATS_BASE` and `CHART_BASE` from `assets/js/site.js` before emitting snippets.
