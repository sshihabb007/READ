import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  FIRECRAWL_CLI_PACKAGE,
  FIRECRAWL_CLI_VERSION,
  FIRECRAWL_MCP_PACKAGE,
  FIRECRAWL_MCP_VERSION,
  resolveFirecrawlCliEntry,
  resolveFirecrawlMcpCli
} from "../scripts/runtime.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EXPECTED_SKILLS = [
  "firecrawl",
  "firecrawl-agent",
  "firecrawl-alexandria",
  "firecrawl-crawl",
  "firecrawl-developer-index",
  "firecrawl-download",
  "firecrawl-interact",
  "firecrawl-map",
  "firecrawl-monitor",
  "firecrawl-parse",
  "firecrawl-research-index",
  "firecrawl-scrape",
  "firecrawl-search"
];

test("manifest, logo, MIT/ISC LICENSE, README, and runtime exports are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "firecrawl");
  assert.equal(manifest.version, FIRECRAWL_MCP_VERSION);
  assert.equal(FIRECRAWL_MCP_PACKAGE, "firecrawl-mcp");
  assert.equal(FIRECRAWL_CLI_PACKAGE, "firecrawl-cli");
  assert.match(FIRECRAWL_CLI_VERSION, /^\d+\.\d+\.\d+$/);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of ["LICENSE", "README.md"]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }
  const license = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(license, /MIT License/);
  assert.match(license, /ISC License/);
  assert.match(license, /No AGPL-3\.0 server source code/);

  const runtimeDir = path.join(PLUGIN_ROOT, ".tmp-runtimes");
  assert.ok(resolveFirecrawlMcpCli(runtimeDir).endsWith(path.join("firecrawl-mcp", "dist", "index.js")));
  assert.ok(resolveFirecrawlCliEntry(runtimeDir).includes("firecrawl"));
});

test("all 13 official core Firecrawl skills and self-hosting reference are bundled with valid frontmatter", () => {
  const skillsDir = path.join(PLUGIN_ROOT, "skills");
  const actualDirs = fs
    .readdirSync(skillsDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  assert.deepEqual(actualDirs, EXPECTED_SKILLS);

  for (const skill of EXPECTED_SKILLS) {
    const text = fs.readFileSync(path.join(skillsDir, skill, "SKILL.md"), "utf8");
    const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
    assert.ok(fm, `${skill}/SKILL.md has YAML frontmatter`);
    assert.match(fm[1], new RegExp(`^name:\\s*${skill}\\s*$`, "m"));
    assert.match(fm[1], /^description:/m);
  }

  const selfHostRef = path.join(skillsDir, "firecrawl", "references", "self-hosting.md");
  assert.ok(fs.existsSync(selfHostRef), "self-hosting reference exists");
  const selfHostText = fs.readFileSync(selfHostRef, "utf8");
  assert.match(selfHostText, /FIRECRAWL_API_URL/);
  assert.match(selfHostText, /docker compose up/);
});

test("mcp_config template or rendered mcp_config.json configures firecrawl stdio MCP without hardcoded secrets", () => {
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
  const entry = cfg.mcpServers?.firecrawl;
  assert.ok(entry?.command, "firecrawl MCP command is defined");
  assert.ok(Array.isArray(entry.args) && entry.args.length === 1, "firecrawl MCP passes CLI entry arg");
  assert.equal(entry.env?.FIRECRAWL_API_KEY, undefined, "never hardcodes FIRECRAWL_API_KEY");
});
