import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  MARKITDOWN_MCP_VERSION,
  MARKITDOWN_VERSION,
  PYPI_WHEELS,
  getManagedMarkitdownPaths
} from "../scripts/install-runtime.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_DIR = path.join(PLUGIN_ROOT, "skills", "markitdown");

test("manifest, logo, MIT LICENSE, README, and SKILL.md frontmatter are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "markitdown");
  assert.equal(manifest.version, MARKITDOWN_VERSION);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of ["LICENSE", "README.md"]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const skillText = fs.readFileSync(path.join(SKILL_DIR, "SKILL.md"), "utf8");
  const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "SKILL.md has YAML frontmatter");
  assert.match(match[1], /^name:\s*markitdown\s*$/m);
  assert.match(match[1], /^description:\s*\S+/m);
});

test("mcp_config template or rendered mcp_config.json configures markitdown-mcp over stdio safely", () => {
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
  const entry = cfg.mcpServers?.markitdown;
  assert.ok(entry?.command, "markitdown MCP server command is defined");
  assert.deepEqual(entry.args, []);
  assert.equal(entry.env?.MARKITDOWN_ENABLE_PLUGINS, "false");
});

test("pinned PyPI wheel SHA-256 table is valid and dry-run succeeds", () => {
  for (const key of ["markitdown", "markitdownMcp"]) {
    assert.match(PYPI_WHEELS[key].sha256, /^[0-9a-f]{64}$/);
    assert.ok(PYPI_WHEELS[key].url.endsWith(`/${PYPI_WHEELS[key].filename}`));
  }
  const managed = getManagedMarkitdownPaths(path.join(PLUGIN_ROOT, ".tmp-runtimes"));
  assert.ok(managed.mcpCliPath.includes(`v${MARKITDOWN_VERSION}`));

  const res = spawnSync(
    process.execPath,
    [path.join(PLUGIN_ROOT, "scripts", "install-runtime.mjs"), "--dry-run"],
    { encoding: "utf8", shell: false }
  );
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.match(res.stdout, /MarkItDown Runtime Installer \(dry run\)/);
  assert.match(res.stdout, new RegExp(MARKITDOWN_VERSION.replaceAll(".", "\\.")));
  assert.match(res.stdout, new RegExp(MARKITDOWN_MCP_VERSION.replaceAll(".", "\\.")));
});
