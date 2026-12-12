import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  SERENA_VERSION,
  SERENA_WHEEL_FILENAME,
  SERENA_WHEEL_SHA256,
  SERENA_WHEEL_URL,
  getManagedSerenaPaths
} from "../scripts/install-runtime.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_DIR = path.join(PLUGIN_ROOT, "skills", "serena");

test("manifest, logo, upstream GPL/MIT license files, README, and SKILL.md frontmatter are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "serena");
  assert.equal(manifest.version, SERENA_VERSION);
  assert.equal(manifest.disabled, true, "serena ships disabled by default (on-demand startup)");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of ["LICENSE", "LICENSES/GPL-3.0-or-later.txt", "LICENSES/MIT.txt", "README.md"]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const licenseOverview = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(licenseOverview, /GPL-3\.0-or-later/);
  assert.match(licenseOverview, /SolidLSP/);

  const skillText = fs.readFileSync(path.join(SKILL_DIR, "SKILL.md"), "utf8");
  const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "SKILL.md has YAML frontmatter");
  assert.match(match[1], /^name:\s*serena\s*$/m);
  assert.match(match[1], /^description:\s*\S+/m);
});

test("mcp_config template or rendered mcp_config.json uses official antigravity context", () => {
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
  const entry = cfg.mcpServers?.serena;
  assert.ok(entry?.command, "serena MCP server command is defined");
  assert.deepEqual(entry.args, [
    "start-mcp-server",
    "--context=antigravity",
    "--open-web-dashboard",
    "false"
  ]);
});

test("pinned PyPI wheel metadata and install-runtime.mjs dry-run are valid", () => {
  assert.match(SERENA_WHEEL_SHA256, /^[0-9a-f]{64}$/);
  assert.ok(SERENA_WHEEL_URL.endsWith(`/${SERENA_WHEEL_FILENAME}`));
  const managed = getManagedSerenaPaths(path.join(PLUGIN_ROOT, ".tmp-runtimes"));
  assert.ok(managed.cliPath.includes(`v${SERENA_VERSION}`));

  const res = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, "scripts", "install-runtime.mjs"), "--dry-run"], {
    encoding: "utf8",
    shell: false
  });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.match(res.stdout, /Serena Runtime Installer \(dry run\)/);
  assert.match(res.stdout, new RegExp(SERENA_WHEEL_SHA256));
});
