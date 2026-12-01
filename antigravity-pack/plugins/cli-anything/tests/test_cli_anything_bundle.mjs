import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BUILDER_DIR = path.join(PLUGIN_ROOT, "skills", "cli-anything");
const HUB_DIR = path.join(PLUGIN_ROOT, "skills", "cli-hub-meta-skill");

test("manifest, logo, Apache-2.0 LICENSE, CITATION.cff, README, and both SKILL.md files are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "cli-anything");
  assert.equal(manifest.version, "0.4.0");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo file exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of ["LICENSE", "CITATION.cff", "README.md"]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }
  assert.match(fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8"), /Apache License/);

  const builderSkill = fs.readFileSync(path.join(BUILDER_DIR, "SKILL.md"), "utf8");
  const builderFm = builderSkill.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(builderFm, "cli-anything SKILL.md has YAML frontmatter");
  assert.match(builderFm[1], /^name:\s*cli-anything\s*$/m);
  assert.match(builderFm[1], /^license:\s*Apache-2\.0\s*$/m);

  const hubSkill = fs.readFileSync(path.join(HUB_DIR, "SKILL.md"), "utf8");
  const hubFm = hubSkill.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(hubFm, "cli-hub-meta-skill SKILL.md has YAML frontmatter");
  assert.match(hubFm[1], /^name:\s*cli-hub-meta-skill\s*$/m);
  assert.match(hubSkill, /cli-anything-hub/);
});

test("all vendored HARNESS.md, commands, guides, preview protocol, scripts, and template exist", () => {
  const required = [
    "references/HARNESS.md",
    "references/docs/PREVIEW_PROTOCOL.md",
    "references/commands/cli-anything.md",
    "references/commands/list.md",
    "references/commands/refine.md",
    "references/commands/test.md",
    "references/commands/validate.md",
    "references/guides/auto-save-dry-run.md",
    "references/guides/filter-translation.md",
    "references/guides/mcp-backend.md",
    "references/guides/preview-methodology.md",
    "references/guides/pypi-publishing.md",
    "references/guides/session-locking.md",
    "references/guides/skill-generation.md",
    "references/guides/timecode-precision.md",
    "scripts/repl_skin.py",
    "scripts/preview_bundle.py",
    "scripts/skill_generator.py",
    "scripts/templates/SKILL.md.template"
  ];

  for (const rel of required) {
    assert.ok(fs.existsSync(path.join(BUILDER_DIR, rel)), `missing skills/cli-anything/${rel}`);
  }
});
