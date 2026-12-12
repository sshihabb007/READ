import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EXPECTED_SKILLS = [
  "conductor-setup",
  "conductor-new-track",
  "conductor-implement",
  "conductor-status",
  "conductor-review",
  "conductor-revert"
];

test("manifest, Apache-2.0 LICENSE, logo, Antigravity rule, and 6 skills are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "gemini-conductor");
  assert.equal(manifest.version, "0.3.0");
  assert.equal(manifest.license, "Apache-2.0");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, "README.md")), "README exists");

  const versionFile = fs.readFileSync(path.join(PLUGIN_ROOT, "VERSION"), "utf8").trim();
  assert.equal(versionFile, manifest.version);

  const licenseText = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(licenseText, /Apache License/);
  assert.match(licenseText, /Version 2\.0/);

  const rulePath = path.join(PLUGIN_ROOT, "rules", "conductor_antigravity.md");
  assert.ok(fs.existsSync(rulePath), "conductor_antigravity.md rule exists");
  const ruleText = fs.readFileSync(rulePath, "utf8");
  assert.match(ruleText, /trigger:\s*model_decision/);
  assert.match(ruleText, /ask_question/);

  for (const skillName of EXPECTED_SKILLS) {
    const skillPath = path.join(PLUGIN_ROOT, "skills", skillName, "SKILL.md");
    assert.ok(fs.existsSync(skillPath), `missing ${skillName}/SKILL.md`);
    const content = fs.readFileSync(skillPath, "utf8");
    assert.match(content, new RegExp(`^---[\\s\\S]*?name:\\s*${skillName}\\b[\\s\\S]*?description:`, "m"));
  }

  assert.ok(
    fs.existsSync(path.join(PLUGIN_ROOT, "skills", "conductor-setup", "scripts", "resume.py")),
    "resume.py helper exists"
  );
  assert.ok(
    fs.existsSync(path.join(PLUGIN_ROOT, "skills", "conductor-setup", "assets", "workflow.md")),
    "workflow.md template exists"
  );
});
