import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  OBSCURA_VERSION,
  RELEASE_ASSETS,
  getManagedObscuraPaths,
  getPlatformAsset
} from "../scripts/install-runtime.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_DIR = path.join(PLUGIN_ROOT, "skills", "obscura");

test("manifest, logo, Apache-2.0 LICENSE, README, references, and SKILL.md frontmatter are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "obscura");
  assert.equal(manifest.version, OBSCURA_VERSION);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of [
    "LICENSE",
    "README.md",
    "scripts/install-runtime.mjs",
    "skills/obscura/SKILL.md",
    "skills/obscura/references/mcp-server.md",
    "skills/obscura/references/environment-variables.md"
  ]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const licenseText = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(licenseText, /Apache License/);
  assert.match(licenseText, /Version 2\.0/);

  const skillText = fs.readFileSync(path.join(SKILL_DIR, "SKILL.md"), "utf8");
  const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "SKILL.md has YAML frontmatter");
  assert.match(match[1], /^name:\s*obscura\s*$/m);
  assert.match(match[1], /^description:\s*\S+/m);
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
    assert.ok(cfg.mcpServers?.obscura?.command);
    assert.deepEqual(cfg.mcpServers.obscura.args, ["mcp"]);
  } else {
    const cfg = JSON.parse(fs.readFileSync(templatePath, "utf8"));
    assert.equal(cfg.mcpServers?.obscura?.command, "{{OBSCURA_CLI}}");
    assert.deepEqual(cfg.mcpServers.obscura.args, ["mcp"]);
  }
});

test("pinned SHA-256 release table covers win32-x64, darwin, and linux and --dry-run succeeds", () => {
  for (const key of ["win32-x64", "darwin-arm64", "darwin-x64", "linux-x64", "linux-arm64"]) {
    assert.match(RELEASE_ASSETS[key].sha256, /^[0-9a-f]{64}$/);
    assert.ok(RELEASE_ASSETS[key].binaryName);
    assert.ok(RELEASE_ASSETS[key].workerBinaryName);
  }
  assert.ok(getPlatformAsset("win32", "x64"));
  const managed = getManagedObscuraPaths(path.join(PLUGIN_ROOT, ".tmp-runtimes"));
  assert.ok(managed.versionDir.includes(`v${OBSCURA_VERSION}`));

  const res = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, "scripts", "install-runtime.mjs"), "--dry-run"], {
    encoding: "utf8",
    shell: false
  });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.match(res.stdout, /Obscura Runtime Installer \(dry run\)/);
  assert.match(res.stdout, new RegExp(OBSCURA_VERSION.replaceAll(".", "\\.")));
});
