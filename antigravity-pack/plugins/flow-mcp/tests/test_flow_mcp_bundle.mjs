import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  FLOW_MCP_ARCHIVE_SHA256,
  FLOW_MCP_ARCHIVE_URL,
  FLOW_MCP_COMMIT,
  FLOW_MCP_VERSION
} from "../scripts/install-runtime.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = path.resolve(__dirname, "..");

test("manifest, ISC LICENSE, logo, README, and SKILL.md frontmatter are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "flow-mcp");
  assert.equal(manifest.version, FLOW_MCP_VERSION);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3);

  const license = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(license, /ISC License/);
  assert.match(license, /GTAI-1/);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, "README.md")));

  const skill = fs.readFileSync(path.join(PLUGIN_ROOT, "skills", "flow-mcp", "SKILL.md"), "utf8");
  assert.match(skill, /^---\r?\nname: flow-mcp\r?\ndescription: /);
  assert.match(skill, /flow_status/);
  assert.match(skill, /flow_wait/);
});

test("mcp_config template or rendered mcp_config.json wires local flow-mcp stdio server", () => {
  const templatePath = path.join(PLUGIN_ROOT, "mcp_config.template.json");
  const renderedPath = path.join(PLUGIN_ROOT, "mcp_config.json");
  const cfgPath = fs.existsSync(templatePath) ? templatePath : renderedPath;
  const cfg = JSON.parse(fs.readFileSync(cfgPath, "utf8"));

  assert.ok(cfg.mcpServers && cfg.mcpServers["flow-mcp"], "flow-mcp server entry exists");
  if (fs.existsSync(templatePath)) {
    assert.equal(cfg.mcpServers["flow-mcp"].command, "{{NODE_EXE}}");
    assert.equal(cfg.mcpServers["flow-mcp"].args[0], "{{FLOW_MCP_CLI}}");
  }
});

test("install-runtime.mjs has pinned commit/SHA-256 and --dry-run succeeds", () => {
  assert.match(FLOW_MCP_COMMIT, /^[0-9a-f]{40}$/);
  assert.match(FLOW_MCP_ARCHIVE_SHA256, /^[0-9a-f]{64}$/);
  assert.ok(FLOW_MCP_ARCHIVE_URL.startsWith("https://github.com/GTAI-1/flow-mcp/archive/"));

  const dry = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, "scripts", "install-runtime.mjs"), "--dry-run"], {
    encoding: "utf8",
    shell: false
  });
  assert.equal(dry.status, 0, dry.stderr);
  assert.match(dry.stdout, /Flow MCP Runtime Installer \(dry run\)/);
  assert.match(dry.stdout, new RegExp(FLOW_MCP_ARCHIVE_SHA256));
});
