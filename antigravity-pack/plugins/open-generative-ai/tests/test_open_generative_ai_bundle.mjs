import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  STUDIOS,
  buildApiRequest,
  computeStats,
  getModelInfo,
  loadModelsCatalog,
  searchModels
} from "../scripts/open_gen_ai.mjs";
import {
  MUAPI_CLI_PACKAGE,
  MUAPI_CLI_VERSION,
  OPEN_GENERATIVE_AI_VERSION,
  resolveMuapiCliEntry
} from "../scripts/runtime.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CLI_PATH = path.join(PLUGIN_ROOT, "scripts", "open_gen_ai.mjs");

test("manifest, logo, MIT LICENSE, README, references, runtime exports, and SKILL.md are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "open-generative-ai");
  assert.equal(manifest.version, OPEN_GENERATIVE_AI_VERSION);
  assert.equal(MUAPI_CLI_PACKAGE, "muapi-cli");
  assert.match(MUAPI_CLI_VERSION, /^\d+\.\d+\.\d+$/);
  assert.ok(resolveMuapiCliEntry(path.join(PLUGIN_ROOT, ".tmp-runtimes")).includes("muapi"));
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of [
    "LICENSE",
    "README.md",
    "data/models.json",
    "skills/open-generative-ai/SKILL.md",
    "skills/open-generative-ai/references/studios-and-local-inference.md",
    "skills/open-generative-ai/references/muapi-api-and-mcp.md"
  ]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const skillText = fs.readFileSync(path.join(PLUGIN_ROOT, "skills", "open-generative-ai", "SKILL.md"), "utf8");
  const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "SKILL.md has YAML frontmatter");
  assert.match(match[1], /^name:\s*open-generative-ai\s*$/m);
  assert.match(match[1], /^description:\s*\S+/m);
});

test("catalog holds all 674 models across 9 categories and validates request schemas", () => {
  const catalog = loadModelsCatalog();
  assert.equal(catalog.totalModels, 674);
  assert.equal(catalog.models.length, 674);
  assert.ok(STUDIOS.length >= 16);

  const stats = computeStats();
  assert.equal(stats.totalModels, 674);
  for (const cat of ["t2i", "i2i", "t2v", "i2v", "v2v", "lipsync", "recast", "motion", "audio"]) {
    assert.ok(stats.counts[cat] > 0, `category ${cat} has models`);
  }

  const hits = searchModels({ query: "nano-banana", category: "t2i" });
  assert.ok(hits.totalMatches >= 1);

  const info = getModelInfo("nano-banana", "t2i");
  assert.ok(info, "nano-banana exists");
  assert.equal(info.endpoint, "nano-banana");

  const okReq = buildApiRequest("nano-banana", {
    category: "t2i",
    prompt: "editorial portrait",
    params: { aspect_ratio: "16:9" }
  });
  assert.equal(okReq.ok, true);
  assert.equal(okReq.request.url, "https://api.muapi.ai/api/v1/nano-banana");
  assert.equal(okReq.request.headers["x-api-key"], "$MUAPI_API_KEY");

  const badEnum = buildApiRequest("nano-banana", {
    category: "t2i",
    prompt: "editorial portrait",
    params: { aspect_ratio: "99:1" }
  });
  assert.equal(badEnum.ok, false);
  assert.ok(badEnum.errors.some((e) => e.includes("Invalid value")));
});

test("CLI runs stats, models, info, studios, and dry-run request end-to-end", () => {
  const statsRes = spawnSync(process.execPath, [CLI_PATH, "stats", "--json"], {
    encoding: "utf8",
    shell: false
  });
  assert.equal(statsRes.status, 0, statsRes.stderr || statsRes.stdout);
  assert.equal(JSON.parse(statsRes.stdout).totalModels, 674);

  const modelsRes = spawnSync(
    process.execPath,
    [CLI_PATH, "models", "kling", "--category", "t2v", "--limit", "5", "--json"],
    { encoding: "utf8", shell: false }
  );
  assert.equal(modelsRes.status, 0, modelsRes.stderr || modelsRes.stdout);
  assert.ok(JSON.parse(modelsRes.stdout).totalMatches > 0);

  const reqRes = spawnSync(
    process.execPath,
    [CLI_PATH, "request", "nano-banana", "--prompt", "test scene", "--param", "aspect_ratio=16:9"],
    { encoding: "utf8", shell: false }
  );
  assert.equal(reqRes.status, 0, reqRes.stderr || reqRes.stdout);
  const parsed = JSON.parse(reqRes.stdout);
  assert.equal(parsed.dryRun, true);
  assert.equal(parsed.ok, true);

  const studiosRes = spawnSync(process.execPath, [CLI_PATH, "studios", "--json"], {
    encoding: "utf8",
    shell: false
  });
  assert.equal(studiosRes.status, 0, studiosRes.stderr || studiosRes.stdout);
  assert.ok(JSON.parse(studiosRes.stdout).count >= 16);
});
