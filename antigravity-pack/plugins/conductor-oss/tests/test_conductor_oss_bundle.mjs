import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  CONDUCTOR_CLI_VERSION,
  RELEASE_ASSETS,
  getPlatformAsset
} from "../scripts/install-runtime.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("manifest, Apache-2.0 LICENSE, logo, README, and conductor skill are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "conductor-oss");
  assert.equal(manifest.version, "1.8.0");
  assert.equal(manifest.license, "Apache-2.0");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, "README.md")), "README exists");

  const versionFile = fs.readFileSync(path.join(PLUGIN_ROOT, "VERSION"), "utf8").trim();
  assert.equal(versionFile, manifest.version);

  const licenseText = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(licenseText, /Apache License/);
  assert.match(licenseText, /Version 2\.0/);

  const skillPath = path.join(PLUGIN_ROOT, "skills", "conductor", "SKILL.md");
  assert.ok(fs.existsSync(skillPath), "skills/conductor/SKILL.md exists");
  const skillText = fs.readFileSync(skillPath, "utf8");
  assert.match(skillText, /^---[\s\S]*?name:\s*conductor\b[\s\S]*?description:/m);

  assert.ok(
    fs.existsSync(path.join(PLUGIN_ROOT, "skills", "conductor", "scripts", "conductor_api.py")),
    "conductor_api.py fallback exists"
  );
  assert.ok(
    fs.existsSync(path.join(PLUGIN_ROOT, "skills", "conductor", "references", "workflow-definition.md")),
    "workflow-definition.md reference exists"
  );
  assert.ok(
    fs.existsSync(path.join(PLUGIN_ROOT, "skills", "conductor", "references", "agents.md")),
    "agents.md reference exists"
  );
  assert.ok(
    fs.existsSync(path.join(PLUGIN_ROOT, "skills", "conductor", "references", "commands", "conductor-optimize.md")),
    "bundled command reference exists"
  );
});

test("pinned conductor-cli SHA-256 table covers all 6 desktop targets and dry-run works", () => {
  assert.equal(CONDUCTOR_CLI_VERSION, "0.1.9");
  for (const key of ["win32-x64", "win32-arm64", "darwin-x64", "darwin-arm64", "linux-x64", "linux-arm64"]) {
    const asset = RELEASE_ASSETS[key];
    assert.ok(asset, `missing asset for ${key}`);
    assert.match(asset.sha256, /^[0-9a-f]{64}$/, `invalid sha256 for ${key}`);
    assert.ok(asset.file.startsWith("conductor_"), `unexpected file name for ${key}`);
  }
  assert.ok(getPlatformAsset("win32", "x64"));

  const res = spawnSync(
    process.execPath,
    [path.join(PLUGIN_ROOT, "scripts", "install-runtime.mjs"), "--dry-run"],
    { encoding: "utf8", shell: false }
  );
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.match(res.stdout, /Conductor OSS CLI Runtime Installer \(dry run\)/);
  assert.match(res.stdout, /conductor-cli v0\.1\.9/);
});
