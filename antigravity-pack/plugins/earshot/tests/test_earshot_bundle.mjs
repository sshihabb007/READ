import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  EARSHOT_ARCHIVE_FILENAME,
  EARSHOT_ARCHIVE_SHA256,
  EARSHOT_ARCHIVE_URL,
  EARSHOT_COMMIT,
  EARSHOT_VERSION,
  getManagedEarshotPaths
} from "../scripts/install-runtime.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("manifest, logo, MIT LICENSE, README, commands, and both SKILL.md bundles are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "earshot");
  assert.equal(manifest.version, EARSHOT_VERSION);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of [
    "LICENSE",
    "README.md",
    "commands/make.md",
    "commands/make-set.md",
    "skills/earshot/SKILL.md",
    "skills/real-sound/SKILL.md",
    "skills/real-sound/references/process.md",
    "skills/real-sound/references/sound-design.md",
    "skills/real-sound/references/licences.md",
    "skills/real-sound/scripts/mix.py",
    "skills/real-sound/scripts/master.py",
    "skills/real-sound/scripts/qa.py",
    "skills/real-sound/scripts/audit.py",
    "skills/real-sound/scripts/credits.py",
    "skills/real-sound/scripts/mux.mjs"
  ]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const licenseText = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(licenseText, /MIT License/);
  assert.match(licenseText, /Leon Lin/);

  for (const skillName of ["earshot", "real-sound"]) {
    const skillText = fs.readFileSync(path.join(PLUGIN_ROOT, "skills", skillName, "SKILL.md"), "utf8");
    const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
    assert.ok(match, `${skillName}/SKILL.md has YAML frontmatter`);
    assert.match(match[1], new RegExp(`^name:\\s*${skillName}\\s*$`, "m"));
    assert.match(match[1], /^description:\s*\S+/m);
  }
});

test("mcp_config template or rendered mcp_config.json configures earshot MCP server", () => {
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
  const entry = cfg.mcpServers?.earshot;
  assert.ok(entry?.command, "earshot MCP server command is defined");
  assert.deepEqual(entry.args, ["mcp"]);
  assert.equal(entry.env?.EARSHOT_THREADS, "3");
});

test("pinned GitHub archive metadata and install-runtime.mjs dry-run are valid", () => {
  assert.match(EARSHOT_COMMIT, /^[0-9a-f]{40}$/);
  assert.match(EARSHOT_ARCHIVE_SHA256, /^[0-9a-f]{64}$/);
  assert.equal(EARSHOT_ARCHIVE_FILENAME, `earshot-${EARSHOT_COMMIT}.tar.gz`);
  assert.ok(EARSHOT_ARCHIVE_URL.endsWith(`/${EARSHOT_COMMIT}.tar.gz`));

  const managed = getManagedEarshotPaths(path.join(PLUGIN_ROOT, ".tmp-runtimes"));
  assert.ok(managed.cliPath.includes(`v${EARSHOT_VERSION}`));

  const res = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, "scripts", "install-runtime.mjs"), "--dry-run"], {
    encoding: "utf8",
    shell: false
  });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.match(res.stdout, /Earshot Runtime Installer \(dry run\)/);
  assert.match(res.stdout, new RegExp(EARSHOT_ARCHIVE_SHA256));
});
