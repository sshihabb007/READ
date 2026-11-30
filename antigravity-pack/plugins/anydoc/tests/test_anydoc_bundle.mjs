import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_PATH = path.join(PLUGIN_ROOT, "skills", "convert-documents-to-markdown", "SKILL.md");

test("manifest, logo, license, README, and SKILL.md frontmatter are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "anydoc");
  assert.equal(manifest.version, "0.2.5");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo file exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of ["LICENSE", "README.md"]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const skillText = fs.readFileSync(SKILL_PATH, "utf8");
  const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "SKILL.md has YAML frontmatter");
  assert.match(match[1], /^name:\s*convert-documents-to-markdown\s*$/m);
  assert.match(match[1], /^description:\s*\S+/m);
  assert.match(match[1], /^license:\s*MIT\s*$/m);
  assert.match(skillText, /@firecrawl\/anydoc/);
});
