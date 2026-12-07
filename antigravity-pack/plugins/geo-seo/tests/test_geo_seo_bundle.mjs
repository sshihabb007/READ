import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  GEO_SEO_COMMIT,
  GEO_SEO_REQUIREMENTS_PATH,
  GEO_SEO_VERSION,
  getManagedGeoSeoPaths
} from "../scripts/install-runtime.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const EXPECTED_SKILLS = [
  "geo",
  "geo-audit",
  "geo-brand-mentions",
  "geo-citability",
  "geo-compare",
  "geo-content",
  "geo-crawlers",
  "geo-llmstxt",
  "geo-platform-optimizer",
  "geo-proposal",
  "geo-prospect",
  "geo-report",
  "geo-report-pdf",
  "geo-schema",
  "geo-seo-master",
  "geo-technical",
  "geo-update"
];

const EXPECTED_AGENTS = [
  "geo-ai-visibility",
  "geo-content",
  "geo-platform-analysis",
  "geo-schema",
  "geo-technical"
];

test("manifest, logo, MIT LICENSE, README, requirements, schemas, templates, and Python helpers are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "geo-seo");
  assert.equal(manifest.version, GEO_SEO_VERSION);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of [
    "LICENSE",
    "README.md",
    "requirements.txt",
    "scripts/fetch_page.py",
    "scripts/citability_scorer.py",
    "scripts/brand_scanner.py",
    "scripts/llmstxt_generator.py",
    "scripts/crm_dashboard.py",
    "scripts/webapp/app.py",
    "schema/organization.json",
    "schema/local-business.json",
    "schema/article-author.json",
    "schema/software-saas.json",
    "schema/product-ecommerce.json",
    "schema/website-searchaction.json",
    "templates/geo-report-template.html",
    "templates/geo-report-style.css",
    "white-label/brand.example.json",
    "white-label/brand_config.py"
  ]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const licenseText = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(licenseText, /MIT License/);
  assert.match(licenseText, /Zubair Trabzada/);
});

test("all 17 GEO skills and 5 parallel subagents have valid YAML frontmatter and Antigravity paths", () => {
  for (const skillName of EXPECTED_SKILLS) {
    const skillPath = path.join(PLUGIN_ROOT, "skills", skillName, "SKILL.md");
    assert.ok(fs.existsSync(skillPath), `missing skill ${skillName}`);
    const text = fs.readFileSync(skillPath, "utf8");
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
    assert.ok(match, `${skillName}/SKILL.md has YAML frontmatter`);
    assert.match(match[1], new RegExp(`^name:\\s*${skillName}\\s*$`, "m"));
    assert.match(match[1], /^description:\s*\S+/m);
    assert.equal(text.includes("~/.claude/skills/geo/"), false, `${skillName} should use Antigravity plugin paths`);
  }

  for (const agentName of EXPECTED_AGENTS) {
    const agentPath = path.join(PLUGIN_ROOT, "agents", `${agentName}.md`);
    assert.ok(fs.existsSync(agentPath), `missing agent ${agentName}`);
    const text = fs.readFileSync(agentPath, "utf8");
    const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
    assert.ok(match, `${agentName}.md has YAML frontmatter`);
    assert.match(match[1], new RegExp(`^name:\\s*${agentName}\\s*$`, "m"));
    assert.match(match[1], /^description:\s*\S+/m);
    assert.equal(text.includes("~/.claude/skills/geo/"), false, `${agentName} should use Antigravity plugin paths`);
  }
});

test("runtime installer metadata and --dry-run are valid", () => {
  assert.match(GEO_SEO_COMMIT, /^[0-9a-f]{40}$/);
  assert.ok(fs.existsSync(GEO_SEO_REQUIREMENTS_PATH));
  const managed = getManagedGeoSeoPaths(path.join(PLUGIN_ROOT, ".tmp-runtimes"));
  assert.ok(managed.venvPython.includes(`v${GEO_SEO_VERSION}`));

  const res = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, "scripts", "install-runtime.mjs"), "--dry-run"], {
    encoding: "utf8",
    shell: false
  });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.match(res.stdout, /GEO-SEO Runtime Installer \(dry run\)/);
  assert.match(res.stdout, new RegExp(GEO_SEO_COMMIT.slice(0, 12)));
});
