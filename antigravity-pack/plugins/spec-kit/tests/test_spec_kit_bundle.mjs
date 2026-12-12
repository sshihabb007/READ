import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  SPEC_KIT_VERSION,
  SPEC_KIT_WHEEL_FILENAME,
  SPEC_KIT_WHEEL_SHA256,
  SPEC_KIT_WHEEL_URL,
  getManagedSpecKitPaths
} from "../scripts/install-runtime.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILLS_DIR = path.join(PLUGIN_ROOT, "skills");

const EXPECTED_SKILLS = [
  "spec-kit",
  "speckit-constitution",
  "speckit-specify",
  "speckit-clarify",
  "speckit-plan",
  "speckit-tasks",
  "speckit-analyze",
  "speckit-checklist",
  "speckit-implement",
  "speckit-converge"
];

test("manifest, logo, MIT LICENSE, README, and all 10 SKILL.md files are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "spec-kit");
  assert.equal(manifest.version, SPEC_KIT_VERSION);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of ["LICENSE", "README.md", "skills/spec-kit/references/spec-driven.md"]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const licenseText = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(licenseText, /MIT License/);
  assert.match(licenseText, /GitHub, Inc\./);

  for (const skillName of EXPECTED_SKILLS) {
    const skillPath = path.join(SKILLS_DIR, skillName, "SKILL.md");
    assert.ok(fs.existsSync(skillPath), `missing skill ${skillName}`);
    const skillText = fs.readFileSync(skillPath, "utf8");
    const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
    assert.ok(match, `${skillName}/SKILL.md has YAML frontmatter`);
    assert.match(match[1], new RegExp(`^name:\\s*"?${skillName}"?\\s*$`, "m"));
    assert.match(match[1], /^description:\s*\S+/m);
  }
});

test("mcp_config template or rendered mcp_config.json wires specify mcp stdio server", () => {
  const templatePath = path.join(PLUGIN_ROOT, "mcp_config.template.json");
  const renderedPath = path.join(PLUGIN_ROOT, "mcp_config.json");
  assert.ok(
    fs.existsSync(templatePath) || fs.existsSync(renderedPath),
    "either mcp_config.template.json (source) or mcp_config.json (deployed) exists"
  );
  const cfgPath = fs.existsSync(renderedPath) ? renderedPath : templatePath;
  const raw = fs.readFileSync(cfgPath, "utf8");
  if (fs.existsSync(renderedPath)) {
    assert.equal(raw.includes("{{"), false, "deployed mcp_config.json has no unrendered placeholders");
  }
  const cfg = JSON.parse(raw);
  const entry = cfg.mcpServers?.["spec-kit"];
  assert.ok(entry?.command, "spec-kit MCP server command is defined");
  assert.deepEqual(entry.args, ["mcp"]);
});

test("pinned PyPI wheel metadata and install-runtime.mjs dry-run are valid", () => {
  assert.match(SPEC_KIT_WHEEL_SHA256, /^[0-9a-f]{64}$/);
  assert.ok(SPEC_KIT_WHEEL_URL.endsWith(`/${SPEC_KIT_WHEEL_FILENAME}`));
  const managed = getManagedSpecKitPaths(path.join(PLUGIN_ROOT, ".tmp-runtimes"));
  assert.ok(managed.cliPath.includes(`v${SPEC_KIT_VERSION}`));

  const res = spawnSync(
    process.execPath,
    [path.join(PLUGIN_ROOT, "scripts", "install-runtime.mjs"), "--dry-run"],
    { encoding: "utf8", shell: false }
  );
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.match(res.stdout, /Spec Kit Runtime Installer \(dry run\)/);
  assert.match(res.stdout, new RegExp(SPEC_KIT_WHEEL_SHA256));
});
