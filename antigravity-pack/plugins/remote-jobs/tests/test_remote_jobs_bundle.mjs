import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  computeStats,
  getCompanyInfo,
  loadCompaniesCatalog,
  searchCompanies
} from "../scripts/remote_jobs.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CLI_PATH = path.join(PLUGIN_ROOT, "scripts", "remote_jobs.mjs");

test("manifest, logo, ISC/MIT LICENSE, README, and SKILL.md frontmatter are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "remote-jobs");
  assert.equal(manifest.version, "4.20.0");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of ["LICENSE", "README.md", "data/companies.json", "skills/remote-jobs/SKILL.md"]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const skillText = fs.readFileSync(path.join(PLUGIN_ROOT, "skills", "remote-jobs", "SKILL.md"), "utf8");
  const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "SKILL.md has YAML frontmatter");
  assert.match(match[1], /^name:\s*remote-jobs\s*$/m);
  assert.match(match[1], /^description:\s*\S+/m);
});

test("compiled catalog holds all 876 companies with valid search, info, and stats queries", () => {
  const catalog = loadCompaniesCatalog();
  assert.equal(catalog.count, 876);
  assert.equal(catalog.companies.length, 876);

  const stats = computeStats();
  assert.equal(stats.totalCompanies, 876);
  assert.ok(stats.withCareersUrl >= 500, "majority of companies include careers_url");
  assert.ok(stats.topTechnologies.length === 25);

  const filtered = searchCompanies({
    tech: ["python", "javascript"],
    region: "worldwide",
    policy: "fully-remote",
    hasCareers: true,
    limit: 10
  });
  assert.ok(filtered.totalMatches > 0, "matching remote Python+JS worldwide companies exist");
  assert.ok(filtered.returned <= 10);
  for (const company of filtered.companies) {
    assert.equal(company.region, "worldwide");
    assert.equal(company.remote_policy, "fully-remote");
    assert.ok(company.careers_url.length > 0);
  }

  const info = getCompanyInfo("10up");
  assert.ok(info, "10up exists in directory");
  assert.equal(info.slug, "10up");
  assert.ok(info.website.includes("10up.com"));
});

test("CLI runs search, info, and stats end-to-end", () => {
  const statsRes = spawnSync(process.execPath, [CLI_PATH, "stats", "--json"], {
    encoding: "utf8",
    shell: false
  });
  assert.equal(statsRes.status, 0, statsRes.stderr || statsRes.stdout);
  const stats = JSON.parse(statsRes.stdout);
  assert.equal(stats.totalCompanies, 876);

  const searchRes = spawnSync(
    process.execPath,
    [CLI_PATH, "search", "--tech", "rust", "--policy", "fully-remote", "--limit", "5", "--json"],
    { encoding: "utf8", shell: false }
  );
  assert.equal(searchRes.status, 0, searchRes.stderr || searchRes.stdout);
  const searchJson = JSON.parse(searchRes.stdout);
  assert.ok(searchJson.totalMatches > 0);
  assert.ok(searchJson.companies.every((c) => c.technologies.includes("rust")));

  const infoRes = spawnSync(process.execPath, [CLI_PATH, "info", "10up", "--json"], {
    encoding: "utf8",
    shell: false
  });
  assert.equal(infoRes.status, 0, infoRes.stderr || infoRes.stdout);
  const info = JSON.parse(infoRes.stdout);
  assert.equal(info.slug, "10up");
});
