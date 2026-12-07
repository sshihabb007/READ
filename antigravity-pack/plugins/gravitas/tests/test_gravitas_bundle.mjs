import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  GRAVITAS_ARCHIVE_FILENAME,
  GRAVITAS_ARCHIVE_SHA256,
  GRAVITAS_ARCHIVE_URL,
  GRAVITAS_COMMIT,
  GRAVITAS_VERSION,
  getManagedGravitasPaths
} from "../scripts/install-runtime.mjs";
import { renderGravitasHooksJson } from "../scripts/setup-hooks.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("manifest, logo, MIT LICENSE, CITATION.cff, SECURITY.md, README, skills, and subagents are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "gravitas");
  assert.equal(manifest.version, GRAVITAS_VERSION);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of [
    "LICENSE",
    "CITATION.cff",
    "SECURITY.md",
    "README.md",
    "skills/gravitas/SKILL.md",
    "skills/gravitas/scripts/doctor.py",
    "skills/gravitas-highstakes/SKILL.md",
    "agents/impact-auditor.md",
    "agents/investigator.md",
    "agents/verifier.md",
    "native-bundle/hooks.template.json",
    "native-bundle/rules/gravitas-invariants.md",
    "native-bundle/scripts/pre_tool.py",
    "native-bundle/scripts/post_tool.py",
    "native-bundle/scripts/stop_gate.py",
    "native-bundle/scripts/evidence.schema.json",
    "native-bundle/scripts/policy-decision.schema.json",
    "native-bundle/scripts/completion-receipt.schema.json"
  ]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const licenseText = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(licenseText, /MIT License/);
  assert.match(licenseText, /GRAVITAS Contributors/);

  for (const skillName of ["gravitas", "gravitas-highstakes"]) {
    const skillText = fs.readFileSync(path.join(PLUGIN_ROOT, "skills", skillName, "SKILL.md"), "utf8");
    const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
    assert.ok(match, `${skillName}/SKILL.md has YAML frontmatter`);
    assert.match(match[1], new RegExp(`^name:\\s*${skillName}\\s*$`, "m"));
    assert.match(match[1], /^description:\s*\S+/m);
  }

  for (const agentName of ["impact-auditor", "investigator", "verifier"]) {
    const agentText = fs.readFileSync(path.join(PLUGIN_ROOT, "agents", `${agentName}.md`), "utf8");
    const match = agentText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
    assert.ok(match, `${agentName}.md has YAML frontmatter`);
    assert.match(match[1], new RegExp(`^name:\\s*${agentName}\\s*$`, "m"));
    assert.match(match[1], /^description:\s*\S+/m);
  }
});

test("native hooks template renders valid JSON and remains opt-in in source bundle", () => {
  const rawTemplate = fs.readFileSync(path.join(PLUGIN_ROOT, "native-bundle", "hooks.template.json"), "utf8");
  const rendered = renderGravitasHooksJson(rawTemplate, {
    venvPython: "C:\\Users\\test\\.gemini\\config\\mcp-runtimes\\gravitas\\v4.0.0\\Scripts\\python.exe",
    scriptsDir: "C:\\Users\\test\\.gemini\\config\\plugins\\gravitas\\native-bundle\\scripts"
  });
  assert.equal(rendered.includes("{{"), false, "no unrendered placeholders");
  const parsed = JSON.parse(rendered);
  const runtime = parsed["gravitas-runtime"];
  assert.ok(runtime?.SessionStart?.[0]?.command.includes("session_start.py"));
  assert.ok(runtime?.PreToolUse?.[0]?.hooks?.[0]?.command.includes("pre_tool.py"));
  assert.ok(runtime?.Stop?.[0]?.command.includes("stop_gate.py"));
});

test("pinned GitHub archive metadata and install-runtime/setup-hooks dry-runs are valid", () => {
  assert.match(GRAVITAS_COMMIT, /^[0-9a-f]{40}$/);
  assert.match(GRAVITAS_ARCHIVE_SHA256, /^[0-9a-f]{64}$/);
  assert.equal(GRAVITAS_ARCHIVE_FILENAME, `gravitas-${GRAVITAS_COMMIT}.tar.gz`);
  assert.ok(GRAVITAS_ARCHIVE_URL.endsWith(`/${GRAVITAS_COMMIT}.tar.gz`));

  const managed = getManagedGravitasPaths(path.join(PLUGIN_ROOT, ".tmp-runtimes"));
  assert.ok(managed.cliPath.includes(`v${GRAVITAS_VERSION}`));

  const res1 = spawnSync(
    process.execPath,
    [path.join(PLUGIN_ROOT, "scripts", "install-runtime.mjs"), "--dry-run"],
    { encoding: "utf8", shell: false }
  );
  assert.equal(res1.status, 0, res1.stderr || res1.stdout);
  assert.match(res1.stdout, /Gravitas Runtime Installer \(dry run\)/);
  assert.match(res1.stdout, new RegExp(GRAVITAS_ARCHIVE_SHA256));

  const res2 = spawnSync(
    process.execPath,
    [path.join(PLUGIN_ROOT, "scripts", "setup-hooks.mjs"), "--dry-run"],
    { encoding: "utf8", shell: false }
  );
  assert.equal(res2.status, 0, res2.stderr || res2.stdout);
  assert.match(res2.stdout, /GRAVITAS Native Hook Setup \(dry run\)/);
});
