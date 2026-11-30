import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_DIR = path.join(PLUGIN_ROOT, "skills", "awwwards");

test("manifest, logo, license, README, and SKILL.md frontmatter are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "awwwards");
  assert.equal(manifest.version, "1.9.0");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo file exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of ["LICENSE", "README.md"]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const skillText = fs.readFileSync(path.join(SKILL_DIR, "SKILL.md"), "utf8");
  const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "SKILL.md has YAML frontmatter");
  assert.match(match[1], /^name:\s*awwwards\s*$/m);
  assert.match(match[1], /^description:\s*\S+/m);
});

test("all 19 references, inspiration cards, pre-flight checklist, templates, and SKILL.md path refs exist", () => {
  const requiredFiles = [
    "references/01-scoring.md",
    "references/02-concept.md",
    "references/03-typography.md",
    "references/04-color-and-layout.md",
    "references/05-motion.md",
    "references/06-stack.md",
    "references/07-scroll.md",
    "references/08-webgl.md",
    "references/09-transitions.md",
    "references/10-interactions.md",
    "references/11-performance.md",
    "references/12-accessibility.md",
    "references/13-responsive.md",
    "references/14-anti-patterns.md",
    "references/15-audit.md",
    "references/16-submission.md",
    "references/17-video.md",
    "references/18-deepdive.md",
    "references/19-scroll-scrub.md",
    "references/inspiration/README.md",
    "references/inspiration/forms.md",
    "references/inspiration/microsoft-windows.md",
    "assets/checklists/pre-flight.md",
    "assets/templates/README.md",
    "assets/templates/starter/index.html",
    "assets/templates/starter/main.js",
    "assets/templates/starter/styles.css",
    "assets/templates/webgl-hero/README.md",
    "assets/templates/webgl-hero/gl.js"
  ];

  for (const rel of requiredFiles) {
    assert.ok(fs.existsSync(path.join(SKILL_DIR, rel)), `missing skills/awwwards/${rel}`);
  }

  const skillText = fs.readFileSync(path.join(SKILL_DIR, "SKILL.md"), "utf8");
  const refMatches = [...skillText.matchAll(/`((?:references|assets)\/[a-zA-Z0-9._/-]+)`/g)];
  assert.ok(refMatches.length >= 20, "SKILL.md references guides and assets");
  for (const [, relPath] of refMatches) {
    assert.ok(fs.existsSync(path.join(SKILL_DIR, relPath)), `SKILL.md references missing path: ${relPath}`);
  }
});
