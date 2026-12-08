#!/usr/bin/env node
/**
 * PORTAL-PRERELEASE-FRAMING-CHECK: this repo's OWN mechanical check banning
 * pre-release/beta/alpha/experimental/"in development"/"not
 * production-ready" framing on the dev portal's public-facing surfaces
 * (site copy, project descriptions, bios).
 *
 * Modelled on NecroSpec-alpha's `tools/no-prerelease-framing/check.py`
 * (ADR 0015, `docs/decisions/0015-repo-is-public-v1.md`) as a PATTERN ONLY
 * -- this file imports nothing from that repo and depends on nothing there;
 * it is tj-deploy's own tool, for tj-deploy's own reasons. Split from
 * necrospec:NECROSPEC-PRERELEASE-CHECK-CROSS-REPO-SCOPE (2026-12-08): that
 * row could not reach this repo from a necrospec-scoped dispatch.
 *
 * ## What gets scanned, and why not everything public
 *
 * This repo (tj-deploy) is the PUBLISHED build of the private sibling
 * `../tj-site` (`AGENTS.md`). `index.html`/`main.js`/`feed.xml`/`assets/`
 * are BUILD ARTEFACTS NecroSpec-alpha's `deploy_v2.py` overwrites whole on
 * every run (`docs/devsite-v2-index-ownership-2026-10-30.md`) -- this check
 * only ever READS them, per `AGENTS.md`'s "never hand-edit" rule; it never
 * writes a fix.
 *
 * Scanned, read-only:
 *
 * 1. **`index.html`** -- the home page ships pre-rendered: this file's own
 *    text already contains the live meta description/OG tags and every
 *    project card's description (confirmed by grepping it directly while
 *    building this check), so it is the real surface a reader or a crawler
 *    meets, not just an empty SPA shell.
 * 2. **`feed.xml`** -- the public dev-log RSS feed.
 * 3. **`quest.json`** and **`assets/quest.json`** -- the portal's one-line
 *    "current quest" text, two copies (not yet unified, `AGENTS.md`).
 * 4. **`../tj-site/README.md`** and **`../tj-site/content/entries/*.md`**
 *    -- tj-site's own source content (its `package.json` `description`
 *    lives in the README's place here; dev-log entries are literally this
 *    portal's own "what I'm building" copy). Read-only, and skipped
 *    entirely (no error) if `../tj-site` is not checked out beside this
 *    repo -- this check must still run clean from a tj-deploy-only clone.
 *
 * Deliberately NOT scanned, with the measured reason:
 *
 * - **`main.js`** -- the hydration bundle. It duplicates `index.html`'s own
 *   text (redundant with item 1) AND pre-renders the `ai-delivery-programme`/
 *   `founding-engineering-plan` routes, which carry the false-positive
 *   problem below at the same rate. Scanning it buys nothing `index.html`
 *   doesn't already cover and adds that whole problem back.
 * - **`ai-delivery-programme/*.html`, `founding-engineering-plan/index.html`**
 *   -- long-form essays about EXTERNAL tooling and company plans. A
 *   repo-wide grep while building this check found real, legitimate hits
 *   for "beta" (Anthropic/AWS Foundry API maturity: "available on Foundry
 *   in beta", "beta rather than GA"), "in development" (a deployment
 *   environment: "no PHI in development", "synthetic data only in
 *   development") and "not production-ready" (a generic architecture
 *   criterion, not a claim about this project) -- none of them framing
 *   about this portal, NecroSpec or GridJoy's own maturity. A bare-phrase
 *   match can't tell those apart from the banned sense (same shape as ADR
 *   0015's own documented false-positive exclusions for `experiments/`/
 *   `tools/`); narrowing the regex enough to survive these essays without
 *   going silent on a real violation is future work, not this row's.
 * - **`docs/*.md`** -- this repo's own internal engineering decision
 *   records (how `index.html` got built, who owns what), not the
 *   public-facing "site copy, project descriptions, bios" surface this
 *   check targets -- the analogue of NecroSpec's own internal `docs/`,
 *   never its `docs/decisions/`.
 *
 * ## The patterns
 *
 * Bare phrase/word matches, same as ADR 0015's own default: a repo-wide
 * grep across every file this check actually scans found zero existing
 * legitimate use of any of the six patterns below (unlike the excluded
 * essay pages above), so no lookaround exceptions were needed here.
 *
 * Usage:
 *   node tools/no-prerelease-framing/check.mjs            same as --check
 *   node tools/no-prerelease-framing/check.mjs --check     read-only; exit
 *                                                             0 iff no hit
 */

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
// tools/no-prerelease-framing/check.mjs -> tools -> repo root (tj-deploy).
export const DEPLOY_ROOT = join(HERE, "..", "..");
// tj-deploy's declared sibling (AGENTS.md) -- may not be checked out.
export const SITE_ROOT = join(DEPLOY_ROOT, "..", "tj-site");

/** @typedef {{file: string, line: number, rule: string, text: string}} Hit */

export const RULES = [
  [
    "pre-release",
    /pre[-\s]?release/i,
    "pre-release framing is banned on this portal's public surfaces.",
  ],
  [
    "beta",
    /\bbeta\b/i,
    "beta framing is banned on this portal's public surfaces.",
  ],
  [
    "alpha",
    /\balpha\b/i,
    "alpha framing is banned on this portal's public surfaces.",
  ],
  [
    "in-development",
    /in development/i,
    '"in development" framing is banned on this portal\'s public surfaces.',
  ],
  [
    "not-production-ready",
    /not production-ready/i,
    '"not production-ready" framing is banned on this portal\'s public surfaces.',
  ],
  [
    "experimental",
    /\bexperimental\b/i,
    '"experimental" status framing is banned on this portal\'s public surfaces.',
  ],
];

/** tj-deploy's own scanned files, relative to `root`, that actually exist. */
export function deployTargets(root = DEPLOY_ROOT) {
  const candidates = [
    "index.html",
    "feed.xml",
    "quest.json",
    "assets/quest.json",
  ];
  return candidates.filter((rel) => existsSync(join(root, rel)));
}

/** tj-site's own scanned files, relative to `siteRoot`, if it exists at all. */
export function siteTargets(siteRoot = SITE_ROOT) {
  if (!existsSync(siteRoot)) return [];
  const out = [];
  if (existsSync(join(siteRoot, "README.md"))) out.push("README.md");
  const entriesDir = join(siteRoot, "content", "entries");
  if (existsSync(entriesDir)) {
    for (const f of readdirSync(entriesDir).sort()) {
      if (f.endsWith(".md")) out.push(`content/entries/${f}`);
    }
  }
  return out;
}

/** @returns {Hit[]} */
export function scanText(label, text) {
  const hits = [];
  const lines = text.split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    for (const [name, pattern] of RULES) {
      if (pattern.test(line)) {
        hits.push({ file: label, line: i + 1, rule: name, text: line.trim() });
      }
    }
  }
  return hits;
}

/** @returns {Hit[]} */
export function scanAll({
  deployRoot = DEPLOY_ROOT,
  siteRoot = SITE_ROOT,
} = {}) {
  let hits = [];
  for (const rel of deployTargets(deployRoot)) {
    const text = readFileSync(join(deployRoot, rel), "utf8");
    hits = hits.concat(scanText(rel, text));
  }
  for (const rel of siteTargets(siteRoot)) {
    const text = readFileSync(join(siteRoot, rel), "utf8");
    hits = hits.concat(scanText(`../tj-site/${rel}`, text));
  }
  return hits;
}

function main() {
  const hits = scanAll();
  const deployCount = deployTargets().length;
  const siteFiles = siteTargets();
  if (hits.length === 0) {
    const siteNote = existsSync(SITE_ROOT)
      ? ` + ${siteFiles.length} tj-site file(s)`
      : " (../tj-site not checked out, skipped)";
    console.log(
      `no banned pre-release/beta/alpha/experimental framing in ${deployCount} tj-deploy file(s)${siteNote}`,
    );
    process.exit(0);
  }
  const messages = Object.fromEntries(
    RULES.map(([name, , message]) => [name, message]),
  );
  for (const h of hits) {
    console.log(`${h.file}:${h.line}: ${messages[h.rule]}\n    ${h.text}`);
  }
  process.exit(1);
}

const isMain =
  process.argv[1] && import.meta.url === `file://${process.argv[1]}`;
if (isMain) main();
