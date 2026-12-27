import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  buildScaffold,
  loadAgentCatalog,
  renderDockerCompose,
  searchAgents,
  validateScenario
} from "../scripts/huginn_scenario.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CLI_PATH = path.join(PLUGIN_ROOT, "scripts", "huginn_scenario.mjs");

test("manifest, logo, MIT LICENSE, README, references, and SKILL.md frontmatter are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "huginn");
  assert.equal(manifest.version, "1.0.0");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of [
    "LICENSE",
    "README.md",
    "data/agents.json",
    "skills/huginn/SKILL.md",
    "skills/huginn/references/agent-catalog.md",
    "skills/huginn/references/docker-self-hosting.md"
  ]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const skillText = fs.readFileSync(path.join(PLUGIN_ROOT, "skills", "huginn", "SKILL.md"), "utf8");
  const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "SKILL.md has YAML frontmatter");
  assert.match(match[1], /^name:\s*huginn\s*$/m);
  assert.match(match[1], /^description:\s*\S+/m);
});

test("catalog includes all 74 official Huginn Agents::* classes and supports search", () => {
  const catalog = loadAgentCatalog();
  assert.equal(catalog.count, 74);
  assert.equal(catalog.agents.length, 74);

  const types = new Set(catalog.agents.map((a) => a.type));
  for (const expected of [
    "Agents::WebsiteAgent",
    "Agents::RssAgent",
    "Agents::WebhookAgent",
    "Agents::DeDuplicationAgent",
    "Agents::TriggerAgent",
    "Agents::DigestAgent",
    "Agents::EventFormattingAgent",
    "Agents::PostAgent",
    "Agents::SlackAgent",
    "Agents::EmailAgent"
  ]) {
    assert.ok(types.has(expected), `missing ${expected}`);
  }

  const websiteHits = searchAgents({ query: "WebsiteAgent" });
  assert.ok(websiteHits.some((a) => a.type === "Agents::WebsiteAgent"));
});

test("all 4 scaffold templates pass strict validation and reject invalid schedules, classes, and secrets", () => {
  for (const tpl of ["website-monitor", "rss-digest", "webhook-to-slack", "ai-summarizer"]) {
    const scenario = buildScaffold(tpl);
    const result = validateScenario(scenario);
    assert.equal(result.valid, true, `${tpl} errors: ${result.errors.join("; ")}`);
  }

  const badSecret = buildScaffold("webhook-to-slack");
  badSecret.agents[2].options.webhook_url = "https://hooks.slack.com/services/T00000000/B00000000/XXXXXXXXXXXXXXXX";
  const secretResult = validateScenario(badSecret);
  assert.equal(secretResult.valid, false);
  assert.ok(secretResult.errors.some((e) => e.includes("{% credential")));

  const badAgent = buildScaffold("website-monitor");
  badAgent.agents[0].type = "Agents::NonExistentAgent";
  badAgent.agents[0].schedule = "every_99h";
  badAgent.links.push({ source: 0, receiver: 99 });
  const badResult = validateScenario(badAgent);
  assert.equal(badResult.valid, false);
  assert.ok(badResult.errors.some((e) => e.includes("NonExistentAgent")));
  assert.ok(badResult.errors.some((e) => e.includes("every_99h")));
  assert.ok(badResult.errors.some((e) => e.includes("out of bounds")));
});

test("CLI runs agents, scaffold, validate, and compose end-to-end", () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "huginn-test-"));
  try {
    const scenarioPath = path.join(tmpDir, "scenario.json");
    const scaffoldRes = spawnSync(
      process.execPath,
      [CLI_PATH, "scaffold", "website-monitor", "--out", scenarioPath],
      { encoding: "utf8", shell: false }
    );
    assert.equal(scaffoldRes.status, 0, scaffoldRes.stderr || scaffoldRes.stdout);

    const validateRes = spawnSync(
      process.execPath,
      [CLI_PATH, "validate", scenarioPath, "--json"],
      { encoding: "utf8", shell: false }
    );
    assert.equal(validateRes.status, 0, validateRes.stderr || validateRes.stdout);
    const parsed = JSON.parse(validateRes.stdout);
    assert.equal(parsed.valid, true);

    const agentsRes = spawnSync(
      process.execPath,
      [CLI_PATH, "agents", "--search", "rss", "--json"],
      { encoding: "utf8", shell: false }
    );
    assert.equal(agentsRes.status, 0, agentsRes.stderr || agentsRes.stdout);
    const agentsJson = JSON.parse(agentsRes.stdout);
    assert.ok(agentsJson.count >= 1);

    const compose = renderDockerCompose();
    assert.match(compose, /ghcr\.io\/huginn\/huginn-single-process/);
    assert.match(compose, /ENABLE_SMOKESCREEN:\s*"true"/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
