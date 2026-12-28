import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  AGENT_REACH_ARCHIVE,
  AGENT_REACH_VERSION,
  getManagedAgentReachPaths
} from "../scripts/install-runtime.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_DIR = path.join(PLUGIN_ROOT, "skills", "agent-reach");

test("manifest, logo, MIT LICENSE, README, references, and rendered SKILL.md are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "agent-reach");
  assert.equal(manifest.version, AGENT_REACH_VERSION);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of [
    "LICENSE",
    "README.md",
    "skills/agent-reach/SKILL.md",
    "skills/agent-reach/references/capabilities.md",
    "skills/agent-reach/references/maintenance.md",
    "skills/agent-reach/references/sessions.md"
  ]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const skillText = fs.readFileSync(path.join(SKILL_DIR, "SKILL.md"), "utf8");
  const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "SKILL.md has YAML frontmatter");
  assert.match(match[1], /^name:\s*agent-reach\s*$/m);
  assert.match(match[1], /^description:/m);
  assert.equal(skillText.includes("{{VERSION}}"), false, "no unrendered VERSION placeholder");
  assert.equal(skillText.includes("{{CHANNEL_TABLE}}"), false, "no unrendered CHANNEL_TABLE placeholder");
  assert.match(skillText, /\|\s*youtube\s*\|\s*default\s*\|/);
  assert.match(skillText, /\|\s*github\s*\|\s*default\s*\|/);
  assert.match(skillText, /\|\s*xiaohongshu\s*\|\s*optional\s*\|/);
});

test("pinned GitHub release archive SHA-256 avoids PyPI and dry-run succeeds", () => {
  assert.match(AGENT_REACH_ARCHIVE.sha256, /^[0-9a-f]{64}$/);
  assert.match(AGENT_REACH_ARCHIVE.url, /^https:\/\/github\.com\/Panniantong\/Agent-Reach\/releases\/download\/v/);
  assert.equal(AGENT_REACH_ARCHIVE.url.includes("pypi.org"), false, "never installs from PyPI");

  const managed = getManagedAgentReachPaths(path.join(PLUGIN_ROOT, ".tmp-runtimes"));
  assert.ok(managed.cliPath.includes(`v${AGENT_REACH_VERSION}`));

  const res = spawnSync(
    process.execPath,
    [path.join(PLUGIN_ROOT, "scripts", "install-runtime.mjs"), "--dry-run"],
    { encoding: "utf8", shell: false }
  );
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.match(res.stdout, /Agent Reach Runtime Installer \(dry run\)/);
  assert.match(res.stdout, new RegExp(AGENT_REACH_VERSION.replaceAll(".", "\\.")));
  assert.match(res.stdout, new RegExp(AGENT_REACH_ARCHIVE.sha256));
});
