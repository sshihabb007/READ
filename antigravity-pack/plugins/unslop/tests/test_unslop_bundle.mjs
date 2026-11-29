import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { resolveStoryFile } from "../skills/unslop/scripts/story-path.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_DIR = path.join(PLUGIN_ROOT, "skills", "unslop");
const SNAPSHOT_SCRIPT = path.join(SKILL_DIR, "scripts", "snapshot.mjs");
const STORY_SCRIPT = path.join(SKILL_DIR, "scripts", "story.mjs");

test("manifest, logo, license, citation, and SKILL.md frontmatter are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "unslop");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo file exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of ["LICENSE", "CITATION.cff", "README.md"]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const skillText = fs.readFileSync(path.join(SKILL_DIR, "SKILL.md"), "utf8");
  const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "SKILL.md has YAML frontmatter");
  assert.match(match[1], /^name:\s*unslop\s*$/m);
  assert.match(match[1], /^description:\s*\S+/m);
  assert.match(match[1], /^license:\s*CC-BY-4\.0\s*$/m);
});

test("all referenced docs, reference images, and helper scripts exist", () => {
  const requiredFiles = [
    "agents/openai.yaml",
    "references/effects.md",
    "references/refs.md",
    "references/rtl.md",
    "references/signs.md",
    "references/tokens.md",
    "references/visuals.md",
    "references/refs/beacon-engraving.webp",
    "references/refs/meadow-3d.webp",
    "references/refs/story-dashboard-frames.webp",
    "references/refs/unslop-dashboard-after.webp",
    "references/refs/unslop-hero-after.webp",
    "scripts/snapshot.mjs",
    "scripts/story-path.mjs",
    "scripts/story.mjs"
  ];

  for (const rel of requiredFiles) {
    assert.ok(fs.existsSync(path.join(SKILL_DIR, rel)), `missing skills/unslop/${rel}`);
  }
});

test("resolveStoryFile serves files under root and blocks traversal or sibling prefix escapes", () => {
  const base = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "unslop-bundle-test-")));
  try {
    const root = path.join(base, "site");
    const sibling = path.join(base, "site-private");
    fs.mkdirSync(path.join(root, "sub"), { recursive: true });
    fs.mkdirSync(sibling, { recursive: true });
    fs.writeFileSync(path.join(root, "asset.txt"), "asset");
    fs.writeFileSync(path.join(root, "sub", "inner.txt"), "inner");
    fs.writeFileSync(path.join(sibling, "secret.txt"), "secret");

    assert.equal(resolveStoryFile(root, "/__story/asset.txt"), path.join(root, "asset.txt"));
    assert.equal(resolveStoryFile(root, "/__story/sub/inner.txt"), path.join(root, "sub", "inner.txt"));
    assert.equal(resolveStoryFile(root, "/__story/sub/../asset.txt"), path.join(root, "asset.txt"));
    assert.equal(resolveStoryFile(root, "/__story/nope.txt"), null);
    assert.equal(resolveStoryFile(root, "/__story/"), null);
    assert.equal(resolveStoryFile(root, "/__story/../site-private/secret.txt"), null);
    assert.equal(resolveStoryFile(root, "/__story/sub/../../site-private/secret.txt"), null);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test("snapshot.mjs and story.mjs print usage cleanly when invoked without arguments", () => {
  const snapRes = spawnSync(process.execPath, [SNAPSHOT_SCRIPT], { encoding: "utf8" });
  assert.equal(snapRes.status, 1);
  assert.match(snapRes.stderr, /usage: node snapshot\.mjs/);

  const badWidthRes = spawnSync(
    process.execPath,
    [SNAPSHOT_SCRIPT, "https://example.com", "out.html", "--width=0"],
    { encoding: "utf8" }
  );
  assert.equal(badWidthRes.status, 1);
  assert.match(badWidthRes.stderr, /--width must be a whole number above 0/);

  const storyRes = spawnSync(process.execPath, [STORY_SCRIPT], { encoding: "utf8" });
  assert.equal(storyRes.status, 1);
  assert.match(storyRes.stderr, /usage: node story\.mjs/);
});
