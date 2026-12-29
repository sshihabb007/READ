import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const PLUGINS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "plugins");

const ON_DEMAND_LOCAL_MCP_PLUGINS = [
  "chrome-devtools-plugin",
  "earshot",
  "ffmpeg-skill",
  "firecrawl",
  "flow-mcp",
  "headroom",
  "markitdown",
  "playwright-qa",
  "react-bits",
  "serena",
  "spec-kit"
];

const ALWAYS_ON_LIGHTWEIGHT_MCP_PLUGINS = ["craft-anything", "obscura", "higgsfield-studio", "mobbin"];

test("heavy and specialized local stdio MCP plugins ship disabled (on-demand) by default", () => {
  for (const name of ON_DEMAND_LOCAL_MCP_PLUGINS) {
    const pluginDir = path.join(PLUGINS_DIR, name);
    const manifest = JSON.parse(fs.readFileSync(path.join(pluginDir, "plugin.json"), "utf8"));
    assert.equal(manifest.disabled, true, `${name} should ship with disabled: true so its MCP server starts only on demand`);
    const hasMcp =
      fs.existsSync(path.join(pluginDir, "mcp_config.template.json")) ||
      fs.existsSync(path.join(pluginDir, "mcp_config.json"));
    assert.equal(hasMcp, true, `${name} should still ship its wired MCP config for 1-click enablement`);
  }
});

test("lightweight Rust local MCPs and zero-RAM remote HTTP MCPs remain active by default", () => {
  for (const name of ALWAYS_ON_LIGHTWEIGHT_MCP_PLUGINS) {
    const pluginDir = path.join(PLUGINS_DIR, name);
    const manifest = JSON.parse(fs.readFileSync(path.join(pluginDir, "plugin.json"), "utf8"));
    assert.notEqual(manifest.disabled, true, `${name} should stay active by default`);
  }
});
