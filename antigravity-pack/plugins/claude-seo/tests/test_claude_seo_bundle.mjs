import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { CLAUDE_SEO_VERSION } from "../scripts/install-runtime.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("manifest, MIT LICENSE, CITATION.cff, logo, README, 29 skills, and 20 agents are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "claude-seo");
  assert.equal(manifest.version, CLAUDE_SEO_VERSION);
  assert.equal(manifest.license, "MIT");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, "README.md")), "README exists");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, "CITATION.cff")), "CITATION.cff exists");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, "requirements.txt")), "requirements.txt exists");
  assert.ok(
    fs.existsSync(path.join(PLUGIN_ROOT, ".claude-plugin", "plugin.json")),
    ".claude-plugin/plugin.json preserved for runtime.py plugin detection"
  );

  const licenseText = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(licenseText, /MIT License/);
  assert.match(licenseText, /agricidaniel/i);

  const skillDirs = fs
    .readdirSync(path.join(PLUGIN_ROOT, "skills"), { withFileTypes: true })
    .filter((d) => d.isDirectory());
  assert.equal(skillDirs.length, 29, `expected 29 skills, got ${skillDirs.length}`);

  const hubText = fs.readFileSync(path.join(PLUGIN_ROOT, "skills", "seo", "SKILL.md"), "utf8");
  assert.match(hubText, /^---[\s\S]*?name:\s*claude-seo\b[\s\S]*?description:/m);

  for (const dir of skillDirs) {
    const skillPath = path.join(PLUGIN_ROOT, "skills", dir.name, "SKILL.md");
    assert.ok(fs.existsSync(skillPath), `missing skills/${dir.name}/SKILL.md`);
    const content = fs.readFileSync(skillPath, "utf8");
    assert.match(content, /^---[\s\S]*?name:\s*[a-z0-9-]+[\s\S]*?description:/m);
  }

  const agentFiles = fs
    .readdirSync(path.join(PLUGIN_ROOT, "agents"), { withFileTypes: true })
    .filter((f) => f.isFile() && f.name.endsWith(".md"));
  assert.equal(agentFiles.length, 20, `expected 20 agents, got ${agentFiles.length}`);

  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, "scripts", "runtime.py")), "runtime.py exists");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, "data", "google-updates.json")), "google-updates.json exists");
  assert.ok(!fs.existsSync(path.join(PLUGIN_ROOT, "hooks.json")), "top-level hooks.json stays opt-in");
});

test("install-runtime.mjs dry-run prints valid plan", () => {
  const res = spawnSync(
    process.execPath,
    [path.join(PLUGIN_ROOT, "scripts", "install-runtime.mjs"), "--dry-run"],
    { encoding: "utf8", shell: false }
  );
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.match(res.stdout, /Claude SEO Runtime Installer \(dry run\)/);
  assert.match(res.stdout, /claude-seo v2\.7\.1/);
});
