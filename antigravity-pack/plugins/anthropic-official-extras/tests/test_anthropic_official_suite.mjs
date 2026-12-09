import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const PLUGINS_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const OFFICIAL_SUITE = [
  { name: "claude-code-setup", version: "1.0.1", disabled: false, skills: ["claude-automation-recommender"], agents: [] },
  { name: "frontend-design", version: "1.1.1", disabled: false, skills: ["frontend-design"], agents: [] },
  { name: "skill-creator", version: "1.0.0", disabled: false, skills: ["skill-creator"], agents: [] },
  { name: "playground", version: "1.0.0", disabled: false, skills: ["playground"], agents: [] },
  {
    name: "mcp-server-dev",
    version: "1.0.0",
    disabled: false,
    skills: ["build-mcp-app", "build-mcp-server", "build-mcpb"],
    agents: []
  },
  { name: "claude-md-management", version: "1.0.0", disabled: false, skills: ["claude-md-improver"], agents: [] },
  {
    name: "anthropic-official-extras",
    version: "1.0.0",
    disabled: true,
    skills: [
      "agent-development",
      "command-development",
      "hook-development",
      "math-olympiad",
      "mcp-integration",
      "plugin-settings",
      "plugin-structure",
      "project-artifact",
      "siege",
      "skill-development",
      "solo"
    ],
    agents: [
      "agent-creator",
      "math-proof-judge",
      "math-proof-worker",
      "math-proof-worker-deep",
      "plugin-validator",
      "skill-reviewer"
    ]
  }
];

test("all 7 official Anthropic Apache-2.0 plugins have valid manifests, logos, licenses, and READMEs", () => {
  for (const spec of OFFICIAL_SUITE) {
    const dir = path.join(PLUGINS_ROOT, spec.name);
    assert.ok(fs.existsSync(dir), `missing plugin dir ${spec.name}`);
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, "plugin.json"), "utf8"));
    assert.equal(manifest.name, spec.name);
    assert.equal(manifest.version, spec.version);
    assert.equal(Boolean(manifest.disabled), spec.disabled, `${spec.name} disabled flag`);
    assert.ok(fs.existsSync(path.join(dir, manifest.logo)), `${spec.name} logo exists`);
    assert.ok(
      Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
      `${spec.name} suggestedPrompts <= 3`
    );
    assert.ok(fs.existsSync(path.join(dir, "README.md")), `${spec.name} README.md exists`);
    const licenseText = fs.readFileSync(path.join(dir, "LICENSE"), "utf8");
    assert.match(licenseText, /Apache License/);
    assert.match(licenseText, /Version 2\.0/);
  }
});

test("all 19 official Anthropic skills and 6 specialist subagents have valid YAML frontmatter", () => {
  for (const spec of OFFICIAL_SUITE) {
    const dir = path.join(PLUGINS_ROOT, spec.name);
    for (const skillName of spec.skills) {
      const skillPath = path.join(dir, "skills", skillName, "SKILL.md");
      assert.ok(fs.existsSync(skillPath), `missing ${spec.name}/skills/${skillName}/SKILL.md`);
      const text = fs.readFileSync(skillPath, "utf8");
      const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
      assert.ok(match, `${spec.name}/${skillName} has YAML frontmatter`);
      assert.match(match[1], new RegExp(`^name:\\s*${skillName}\\s*$`, "m"));
      assert.match(match[1], /^description:\s*/m);
    }
    for (const agentName of spec.agents) {
      const agentPath = path.join(dir, "agents", `${agentName}.md`);
      assert.ok(fs.existsSync(agentPath), `missing ${spec.name}/agents/${agentName}.md`);
      const text = fs.readFileSync(agentPath, "utf8");
      const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
      assert.ok(match, `${spec.name}/agents/${agentName}.md has YAML frontmatter`);
      assert.match(match[1], new RegExp(`^name:\\s*${agentName}\\s*$`, "m"));
      assert.match(match[1], /^description:\s*/m);
    }
  }
});

test("bundled helper scripts, templates, and references exist intact", () => {
  const required = [
    "skill-creator/skills/skill-creator/scripts/quick_validate.py",
    "skill-creator/skills/skill-creator/scripts/package_skill.py",
    "skill-creator/skills/skill-creator/scripts/aggregate_benchmark.py",
    "skill-creator/skills/skill-creator/eval-viewer/generate_review.py",
    "playground/skills/playground/templates/code-map.md",
    "playground/skills/playground/templates/design-playground.md",
    "mcp-server-dev/skills/build-mcp-server/references/tool-design.md",
    "mcp-server-dev/skills/build-mcp-app/references/iframe-sandbox.md",
    "claude-md-management/skills/claude-md-improver/references/quality-criteria.md",
    "anthropic-official-extras/skills/siege/scripts/ledger.py",
    "anthropic-official-extras/skills/project-artifact/template.html"
  ];
  for (const rel of required) {
    assert.ok(fs.existsSync(path.join(PLUGINS_ROOT, rel)), `missing ${rel}`);
  }
});
