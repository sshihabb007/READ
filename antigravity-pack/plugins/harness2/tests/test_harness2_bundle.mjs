import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  HARNESS2_VERSION,
  buildInstallSteps,
  parseArgs
} from "../skills/harness2/scripts/setup-harness2.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_DIR = path.join(PLUGIN_ROOT, "skills", "harness2");
const SETUP_SCRIPT = path.join(SKILL_DIR, "scripts", "setup-harness2.mjs");

test("manifest, logo, Apache-2.0 LICENSE, README, and SKILL.md frontmatter are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "harness2");
  assert.equal(manifest.version, HARNESS2_VERSION);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo file exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of ["LICENSE", "README.md"]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }
  assert.match(fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8"), /Apache License/);

  const skillText = fs.readFileSync(path.join(SKILL_DIR, "SKILL.md"), "utf8");
  const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "SKILL.md has YAML frontmatter");
  assert.match(match[1], /^name:\s*harness2\s*$/m);
  assert.match(match[1], /^description:/m);
  assert.match(match[1], /^license:\s*Apache-2\.0\s*$/m);
});

test("all upstream reference docs and setup helper exist and dry-run cleanly", () => {
  const required = [
    "references/README.md",
    "references/SETUP.md",
    "references/BENCHMARKS.md",
    "references/EXPERIMENTS.md",
    "references/env.example",
    "references/PINNED.md",
    "scripts/setup-harness2.mjs"
  ];
  for (const rel of required) {
    assert.ok(fs.existsSync(path.join(SKILL_DIR, rel)), `missing skills/harness2/${rel}`);
  }

  const parsed = parseArgs(["--dry-run", "--no-render", "--run-demo"]);
  assert.equal(parsed.dryRun, true);
  assert.equal(parsed.withRender, false);
  assert.equal(parsed.runDemo, true);
  assert.throws(() => parseArgs(["--bogus"]), /Unknown argument/);
  assert.throws(() => parseArgs(["--dir"]), /--dir requires/);

  const plan = buildInstallSteps({ targetDir: parsed.targetDir, withRender: false, runDemo: true });
  assert.equal(plan.editableTarget, ".");

  const res = spawnSync(process.execPath, [SETUP_SCRIPT, "--dry-run"], { encoding: "utf8" });
  assert.equal(res.status, 0);
  assert.match(res.stdout, /Dry run complete/);
  assert.match(res.stdout, /google-research\/harness2\.git/);
});
