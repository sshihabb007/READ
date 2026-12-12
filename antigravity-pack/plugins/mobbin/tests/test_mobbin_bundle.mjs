import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EXPECTED_SKILLS = ["best-practices", "plain-writing", "redesign-screen", "search"];

test("manifest, MIT LICENSE, logo, README, and 4 Mobbin skills are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "mobbin");
  assert.equal(manifest.version, "1.5.0");
  assert.equal(manifest.license, "MIT");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, "README.md")), "README exists");

  const licenseText = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(licenseText, /MIT License/);
  assert.match(licenseText, /Mobbin/);

  for (const skillName of EXPECTED_SKILLS) {
    const skillPath = path.join(PLUGIN_ROOT, "skills", skillName, "SKILL.md");
    assert.ok(fs.existsSync(skillPath), `missing ${skillName}/SKILL.md`);
    const content = fs.readFileSync(skillPath, "utf8");
    assert.match(content, new RegExp(`^---[\\s\\S]*?name:\\s*${skillName}\\b[\\s\\S]*?description:`, "m"));
  }

  assert.ok(
    fs.existsSync(path.join(PLUGIN_ROOT, "skills", "redesign-screen", "scripts", "embed-images.py")),
    "embed-images.py helper exists"
  );
  assert.ok(
    fs.existsSync(path.join(PLUGIN_ROOT, "skills", "redesign-screen", "assets", "board.html")),
    "board.html template exists"
  );
});

test("mcp_config.json configures official Mobbin Streamable HTTP MCP", () => {
  const mcpPath = path.join(PLUGIN_ROOT, "mcp_config.json");
  assert.ok(fs.existsSync(mcpPath), "mcp_config.json exists");
  const cfg = JSON.parse(fs.readFileSync(mcpPath, "utf8"));
  assert.equal(cfg?.mcpServers?.mobbin?.serverUrl, "https://api.mobbin.com/mcp");
});
