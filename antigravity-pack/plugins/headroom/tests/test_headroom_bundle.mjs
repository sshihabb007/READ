import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  HEADROOM_VERSION,
  PYPI_WHEELS,
  getManagedHeadroomPaths,
  getPlatformWheel
} from "../scripts/install-runtime.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_DIR = path.join(PLUGIN_ROOT, "skills", "headroom");

test("manifest, logo, Apache-2.0 LICENSE, NOTICE, README, and SKILL.md frontmatter are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "headroom");
  assert.equal(manifest.version, HEADROOM_VERSION);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of ["LICENSE", "NOTICE", "README.md", "skills/headroom/references/mcp.mdx"]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const skillText = fs.readFileSync(path.join(SKILL_DIR, "SKILL.md"), "utf8");
  const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "SKILL.md has YAML frontmatter");
  assert.match(match[1], /^name:\s*headroom\s*$/m);
  assert.match(match[1], /^description:\s*\S+/m);
});

test("mcp_config template or rendered mcp_config.json configures headroom mcp serve offline", () => {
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
  const entry = cfg.mcpServers?.headroom;
  assert.ok(entry?.command, "headroom MCP server command is defined");
  assert.deepEqual(entry.args, ["mcp", "serve"]);
  assert.equal(entry.env?.HEADROOM_OFFLINE, "1");
});

test("pinned PyPI wheel SHA-256 table covers win32, darwin, and linux and dry-run works", () => {
  for (const key of ["win32-x64", "darwin-arm64", "darwin-x64", "linux-x64", "linux-arm64"]) {
    assert.match(PYPI_WHEELS[key].sha256, /^[0-9a-f]{64}$/);
    assert.ok(PYPI_WHEELS[key].url.endsWith(`/${PYPI_WHEELS[key].filename}`));
  }
  assert.ok(getPlatformWheel("win32", "x64"));
  const managed = getManagedHeadroomPaths(path.join(PLUGIN_ROOT, ".tmp-runtimes"));
  assert.ok(managed.cliPath.includes(`v${HEADROOM_VERSION}`));

  const res = spawnSync(
    process.execPath,
    [path.join(PLUGIN_ROOT, "scripts", "install-runtime.mjs"), "--dry-run"],
    { encoding: "utf8", shell: false }
  );
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.match(res.stdout, /Headroom Runtime Installer \(dry run\)/);
  assert.match(res.stdout, new RegExp(HEADROOM_VERSION.replaceAll(".", "\\.")));
});
