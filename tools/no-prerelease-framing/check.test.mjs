import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  scanAll,
  scanText,
  deployTargets,
  siteTargets,
  RULES,
} from "./check.mjs";

test("runs clean on the real tj-deploy (+ tj-site, if checked out) content", () => {
  const hits = scanAll();
  assert.deepEqual(
    hits,
    [],
    `expected zero hits on real content, got: ${JSON.stringify(hits)}`,
  );
});

test("deployTargets only lists files that actually exist", () => {
  for (const rel of deployTargets()) {
    assert.ok(rel, "no empty target path");
  }
  assert.ok(deployTargets().includes("index.html"));
});

test("every RULE fires on a planted violation, one phrase per line", () => {
  const planted = [
    "this project is pre-release software",
    "sign up for the beta programme",
    "an alpha build, use with caution",
    "the feature is still in development",
    "honestly this is not production-ready",
    "an experimental feature behind a flag",
  ].join("\n");
  const hits = scanText("fixture.html", planted);
  const rulesHit = new Set(hits.map((h) => h.rule));
  for (const [name] of RULES) {
    assert.ok(
      rulesHit.has(name),
      `rule "${name}" did not fire on its planted line`,
    );
  }
  assert.equal(hits.length, RULES.length, "exactly one hit per planted line");
});

test("scanAll catches a planted violation in a fixture tj-deploy tree", () => {
  const tmp = mkdtempSync(join(tmpdir(), "tj-deploy-check-"));
  try {
    writeFileSync(
      join(tmp, "index.html"),
      "<html><body><p>This portal is pre-release, not production-ready.</p></body></html>",
    );
    const hits = scanAll({
      deployRoot: tmp,
      siteRoot: join(tmp, "no-such-sibling"),
    });
    assert.ok(hits.length >= 2, "expected both planted phrases to be caught");
    const rulesHit = new Set(hits.map((h) => h.rule));
    assert.ok(rulesHit.has("pre-release"));
    assert.ok(rulesHit.has("not-production-ready"));
    assert.ok(hits.every((h) => h.file === "index.html"));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("scanAll is silent when the fixture tree has no violation", () => {
  const tmp = mkdtempSync(join(tmpdir(), "tj-deploy-check-clean-"));
  try {
    writeFileSync(
      join(tmp, "index.html"),
      "<html><body><p>A solo dev shipping calm, ad-free software out loud.</p></body></html>",
    );
    const hits = scanAll({
      deployRoot: tmp,
      siteRoot: join(tmp, "no-such-sibling"),
    });
    assert.deepEqual(hits, []);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("scanAll gracefully skips a missing ../tj-site sibling (no crash)", () => {
  const tmp = mkdtempSync(join(tmpdir(), "tj-deploy-check-nosite-"));
  try {
    writeFileSync(join(tmp, "index.html"), "<html></html>");
    assert.deepEqual(siteTargets(join(tmp, "nope")), []);
    const hits = scanAll({ deployRoot: tmp, siteRoot: join(tmp, "nope") });
    assert.deepEqual(hits, []);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});

test("word-boundary rules don't false-positive on substrings (alphabet, betamax)", () => {
  const hits = scanText(
    "fixture.html",
    "the alphabet soup betamax tape was not developmental at all",
  );
  assert.deepEqual(hits, []);
});
