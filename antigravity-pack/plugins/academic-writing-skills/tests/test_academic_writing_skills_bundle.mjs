import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("manifest, logo, MIT license, README, and both English SKILL.md files are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "academic-writing-skills");
  assert.equal(manifest.version, "2.1.0");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of ["LICENSE", "README.md", "CHANGELOG.md"]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  for (const skillName of ["academic-writing-skills", "paper-review"]) {
    const skillPath = path.join(PLUGIN_ROOT, "skills", skillName, "SKILL.md");
    assert.ok(fs.existsSync(skillPath), `missing ${skillName}/SKILL.md`);
    const text = fs.readFileSync(skillPath, "utf8");
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
    assert.ok(match, `${skillName} has YAML frontmatter`);
    assert.match(match[1], new RegExp(`^name:\\s*${skillName}\\s*$`, "m"));
    assert.match(match[1], /^description:\s*\S+/m);
  }
});

test("references and Python audit scripts are bundled intact", () => {
  const awsRoot = path.join(PLUGIN_ROOT, "skills", "academic-writing-skills");
  const scriptsDir = path.join(awsRoot, "scripts");
  const pyFiles = fs.readdirSync(scriptsDir).filter((name) => name.endsWith(".py"));
  assert.ok(pyFiles.length >= 19, `expected >= 19 Python scripts, got ${pyFiles.length}`);
  assert.ok(fs.existsSync(path.join(awsRoot, "references", "banned_words.md")));
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, "skills", "paper-review", "references", "review-checklist-and-cases.md")));
});
