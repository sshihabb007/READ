import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  CRAFT_ANYTHING_VERSION,
  RELEASE_ASSETS,
  getPlatformAsset
} from "../scripts/install-runtime.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_DIR = path.join(PLUGIN_ROOT, "skills", "craft-anything");

test("manifest, logo, license files, and SKILL.md frontmatter are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "craft-anything");
  assert.equal(manifest.version, CRAFT_ANYTHING_VERSION);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of ["LICENSE-MIT", "LICENSE-APACHE", "NOTICE"]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const skillText = fs.readFileSync(path.join(SKILL_DIR, "SKILL.md"), "utf8");
  const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "SKILL.md has YAML frontmatter");
  assert.match(match[1], /^name:\s*craft-anything\s*$/m);
  assert.match(match[1], /^description:\s*\S+/m);

  const recoveryText = fs.readFileSync(path.join(SKILL_DIR, "references", "recovery.md"), "utf8");
  assert.ok(recoveryText.startsWith("<!-- craft-anything skill reference -->"));
});

test("mcp_config template or rendered mcp_config.json is valid JSON", () => {
  const templatePath = path.join(PLUGIN_ROOT, "mcp_config.template.json");
  const renderedPath = path.join(PLUGIN_ROOT, "mcp_config.json");
  assert.ok(
    fs.existsSync(templatePath) || fs.existsSync(renderedPath),
    "either mcp_config.template.json (source) or mcp_config.json (deployed) exists"
  );
  if (fs.existsSync(renderedPath)) {
    const raw = fs.readFileSync(renderedPath, "utf8");
    assert.equal(raw.includes("{{"), false, "deployed mcp_config.json has no unrendered placeholders");
    const cfg = JSON.parse(raw);
    assert.ok(cfg.mcpServers?.["craft-anything"]?.command);
    assert.deepEqual(cfg.mcpServers["craft-anything"].args, ["mcp"]);
  } else {
    const cfg = JSON.parse(fs.readFileSync(templatePath, "utf8"));
    assert.equal(cfg.mcpServers?.["craft-anything"]?.command, "{{CRAFT_ANYTHING_CLI}}");
  }
});

test("pinned SHA-256 release table covers win32, darwin, and linux", () => {
  for (const key of ["win32-x64", "win32-arm64", "darwin-arm64", "darwin-x64", "linux-x64", "linux-arm64"]) {
    assert.match(RELEASE_ASSETS[key].sha256, /^[0-9a-f]{64}$/);
  }
  assert.ok(getPlatformAsset("win32", "x64"));
});
