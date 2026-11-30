import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  CLAUDE_MEM_VERSION,
  backupAntigravityFiles,
  buildAntigravityHooksArgs,
  buildInstallArgs,
  parseSetupArgs
} from "../scripts/setup-runtime.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SETUP_SCRIPT = path.join(PLUGIN_ROOT, "scripts", "setup-runtime.mjs");

const CURATED_SKILLS = [
  "mem-search",
  "how-it-works",
  "request-progress",
  "owner-goals",
  "backup-setup",
  "cloud-sync",
  "knowledge-agent",
  "mode-creator",
  "smart-explore",
  "timeline-report",
  "weekly-digests",
  "handoff",
  "standup"
];

test("manifest, logo, Apache-2.0 LICENSE, NOTICE, README, and all 13 curated skills are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "claude-mem");
  assert.equal(manifest.version, CLAUDE_MEM_VERSION);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo file exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of ["LICENSE", "NOTICE", "README.md", "scripts/setup-runtime.mjs"]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  for (const skillName of CURATED_SKILLS) {
    const skillPath = path.join(PLUGIN_ROOT, "skills", skillName, "SKILL.md");
    assert.ok(fs.existsSync(skillPath), `missing skill ${skillName}`);
    const text = fs.readFileSync(skillPath, "utf8");
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
    assert.ok(match, `${skillName} has YAML frontmatter`);
    assert.match(match[1], new RegExp(`^name:\\s*${skillName}\\s*$`, "m"));
    assert.match(match[1], /^description:\s*\S+/m);
  }
});

test("setup-runtime parses flags, builds install args, backs up existing configs, and dry-runs cleanly", () => {
  assert.deepEqual(buildInstallArgs({ setupMode: "defer" }), [
    "-y",
    `claude-mem@${CLAUDE_MEM_VERSION}`,
    "install",
    "--ide",
    "antigravity",
    "--setup",
    "defer"
  ]);
  assert.deepEqual(buildInstallArgs({ provider: "gemini" }), [
    "-y",
    `claude-mem@${CLAUDE_MEM_VERSION}`,
    "install",
    "--ide",
    "antigravity",
    "--provider",
    "gemini"
  ]);
  assert.throws(() => parseSetupArgs(["--setup", "bogus"]), /Invalid --setup value/);
  assert.throws(() => parseSetupArgs(["--provider", "bogus"]), /Invalid --provider value/);

  const fakeHome = fs.mkdtempSync(path.join(os.tmpdir(), "claude-mem-backup-test-"));
  try {
    const mcpPath = path.join(fakeHome, ".gemini", "config", "mcp_config.json");
    fs.mkdirSync(path.dirname(mcpPath), { recursive: true });
    fs.writeFileSync(mcpPath, '{"mcpServers":{"rea":{}}}\n', "utf8");

    const { backupDir, copied } = backupAntigravityFiles(fakeHome, "test-ts");
    assert.ok(backupDir && fs.existsSync(backupDir));
    assert.equal(copied.length, 1);
    assert.equal(fs.readFileSync(copied[0].dest, "utf8"), '{"mcpServers":{"rea":{}}}\n');
  } finally {
    fs.rmSync(fakeHome, { recursive: true, force: true });
  }

  assert.deepEqual(buildAntigravityHooksArgs(), [
    "-y",
    `claude-mem@${CLAUDE_MEM_VERSION}`,
    "antigravity-cli",
    "install"
  ]);
  const res = spawnSync(process.execPath, [SETUP_SCRIPT, "--dry-run"], { encoding: "utf8" });
  assert.equal(res.status, 0);
  assert.match(res.stdout, /Dry run complete/);
  assert.match(res.stdout, /claude-mem@17\.1\.1 install --ide antigravity --setup defer/);
  assert.match(res.stdout, /claude-mem@17\.1\.1 antigravity-cli install/);
});
