import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  GEMINI_MCP_PACKAGE,
  GEMINI_MCP_VERSION,
  VALID_PRESETS,
  VALID_TOOL_GROUPS,
  buildGeminiMcpConfig,
  parseSetupArgs,
  resolveGeminiMcpCli
} from "../scripts/setup-mcp.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("manifest, logo, MIT LICENSE, README, and SKILL.md frontmatter are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "gemini-mcp");
  assert.equal(manifest.version, GEMINI_MCP_VERSION);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of ["LICENSE", "README.md", "mcp_config.optin.template.json", "skills/gemini-mcp/SKILL.md"]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const licenseText = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(licenseText, /MIT License/);
  assert.match(licenseText, /RLabs-Inc/);

  const skillText = fs.readFileSync(path.join(PLUGIN_ROOT, "skills", "gemini-mcp", "SKILL.md"), "utf8");
  const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "SKILL.md has YAML frontmatter");
  assert.match(match[1], /^name:\s*gemini-mcp\s*$/m);
  assert.match(match[1], /^description:\s*\S+/m);
});

test("opt-in MCP template, presets, tool groups, and setup-mcp.mjs dry-run are valid", () => {
  assert.equal(GEMINI_MCP_PACKAGE, "@rlabs-inc/gemini-mcp");
  assert.equal(VALID_PRESETS.size, 6);
  assert.equal(VALID_TOOL_GROUPS.size, 18);

  const tpl = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "mcp_config.optin.template.json"), "utf8"));
  assert.ok(tpl.mcpServers?.["gemini-mcp"]?.command);
  assert.equal(tpl.mcpServers["gemini-mcp"].env?.GEMINI_TOOL_PRESET, "{{GEMINI_TOOL_PRESET}}");

  const cliPath = resolveGeminiMcpCli(path.join(PLUGIN_ROOT, ".tmp-runtimes"));
  assert.ok(cliPath.endsWith(path.join("@rlabs-inc", "gemini-mcp", "dist", "index.js")));

  const cfg = buildGeminiMcpConfig({ cliPath, preset: "research", enabledTools: "query,search" });
  assert.equal(cfg.mcpServers["gemini-mcp"].env.GEMINI_TOOL_PRESET, "research");
  assert.equal(cfg.mcpServers["gemini-mcp"].env.GEMINI_ENABLED_TOOLS, "query,search");
  assert.equal(cfg.mcpServers["gemini-mcp"].env.QUIET, "true");

  assert.throws(() => parseSetupArgs(["--preset", "nonexistent"]), /Invalid --preset/);
  assert.throws(() => parseSetupArgs(["--enabled-tools", "bad-group"]), /Invalid --enabled-tools/);

  const res = spawnSync(
    process.execPath,
    [path.join(PLUGIN_ROOT, "scripts", "setup-mcp.mjs"), "--dry-run", "--preset", "research"],
    { encoding: "utf8", shell: false }
  );
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.match(res.stdout, /Gemini MCP Setup \(dry run\)/);
  assert.match(res.stdout, /Tool preset:\s+research/);
});
