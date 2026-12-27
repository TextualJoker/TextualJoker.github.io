# Dev portal (textualjoker.github.io) — the terrain

The PUBLISHED build. GitHub Pages serves this public repo from its root. The
SOURCE (the dev-log entries and how to write one) is the private sibling
`../tj-site`; read its `CLAUDE.md` before changing anything here.

| Repo | Role | Visibility |
|---|---|---|
| `../tj-site` | source: `content/entries/`, `scripts/` | private |
| `tj-deploy` (this) | published build | public |

**Local quirks that surprise people.**

- ⛔ `index.html` (and `main.js`, `feed.xml`, `assets/`) is now a BUILD
  ARTEFACT of NecroSpec-alpha's `deploy_v2.py` — it overwrites all of them
  whole on every run, last-write-wins, and it went live for real 2026-10-30
  (`b0cb6c7`). Never hand-edit `index.html` or `main.js`. Decision + evidence:
  `docs/devsite-v2-index-ownership-2026-10-30.md`.
- A dev-log entry is written in `../tj-site` and reaches this repo on its own:
  the Agent OS jobs `portal/devsite-logitems-due` (08:37) and
  `portal/devsite-deploy-due` (08:40) run NecroSpec-alpha's
  `sync_logitems.py` and `deploy_v2.py`.
- Building is not publishing, for what `deploy_v2.py` still does write: that
  artefact is not live until `git push` from this repo.
- ⛔ `ai-delivery-programme/` and `founding-engineering-plan/` are the
  OWNER'S OWN plans for his new company, not a former employer's documents.
  Keep them; never remove or delist them as part of any offboarding (owner
  2026-10-19). They are `noindex, nofollow` on purpose — public but unlisted,
  and in the NecroSpec dev-site spec. No refresh script (retired 2026-10-24).
  Decision: `docs/work-pages-public-unlisted-2026-10-14.md`.
- The dev log is nudged daily by `portal/devlog-due`; the GridJoy install count
  is refreshed daily by `portal/update-portal-stats`, which writes it in
  NecroSpec-alpha and redeploys (both in `~/agent-os/projects/portal/jobs/`).
- **Pre-commit check:** `node tools/no-prerelease-framing/check.mjs` bans
  pre-release/beta/alpha/experimental/"in development"/"not
  production-ready" framing on this portal's public surfaces (read-only;
  see its own docstring for exact scope). Modelled on NecroSpec's ADR 0015
  as a pattern only, own tooling. Enable the hook once per checkout:
  `git config core.hooksPath .githooks`.
