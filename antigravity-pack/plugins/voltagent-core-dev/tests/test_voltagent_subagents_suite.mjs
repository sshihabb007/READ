import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const PLUGINS_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

const VOLTAGENT_SUITE = [
  { name: "voltagent-core-dev", version: "1.0.4", expectedCount: 13 },
  { name: "voltagent-lang", version: "1.0.4", expectedCount: 30 },
  { name: "voltagent-infra", version: "1.0.2", expectedCount: 17 },
  { name: "voltagent-qa-sec", version: "1.1.5", expectedCount: 20, requiredAgents: ["voltagent-code-reviewer"] },
  { name: "voltagent-data-ai", version: "1.0.2", expectedCount: 13 },
  { name: "voltagent-dev-exp", version: "1.0.4", expectedCount: 17 },
  { name: "voltagent-domains", version: "1.0.6", expectedCount: 18, requiredAgents: ["voltagent-seo-specialist"] },
  { name: "voltagent-biz", version: "1.0.8", expectedCount: 21 },
  { name: "voltagent-meta", version: "1.0.5", expectedCount: 12 },
  { name: "voltagent-research", version: "1.0.5", expectedCount: 11 }
];

const BUILTIN_SUBAGENTS = new Set(["self", "research", "browser", "image-generator"]);

function parseAgentFrontmatter(filePath) {
  const text = fs.readFileSync(filePath, "utf8");
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  assert.ok(match, `${filePath} must have valid YAML frontmatter`);
  const fm = match[1];
  const body = match[2].trim();
  const nameMatch = fm.match(/^name:\s*(.+)$/m);
  const descMatch = fm.match(/^description:\s*(.+)$/m);
  return {
    name: nameMatch ? nameMatch[1].trim().replace(/^["']|["']$/g, "") : null,
    description: descMatch ? descMatch[1].trim() : null,
    bodyLength: body.length
  };
}

test("all 10 VoltAgent on-demand subagent plugins have valid manifests, logos, MIT licenses, and READMEs", () => {
  for (const spec of VOLTAGENT_SUITE) {
    const dir = path.join(PLUGINS_ROOT, spec.name);
    assert.ok(fs.existsSync(dir), `missing plugin dir ${spec.name}`);

    const manifest = JSON.parse(fs.readFileSync(path.join(dir, "plugin.json"), "utf8"));
    assert.equal(manifest.name, spec.name);
    assert.equal(manifest.version, spec.version);
    assert.equal(manifest.disabled, true, `${spec.name} must ship disabled by default (on-demand)`);
    assert.ok(fs.existsSync(path.join(dir, manifest.logo)), `${spec.name} logo exists`);
    assert.ok(
      Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length >= 1 && manifest.suggestedPrompts.length <= 3,
      `${spec.name} suggestedPrompts must have 1..3 entries`
    );
    assert.ok(fs.existsSync(path.join(dir, "README.md")), `${spec.name} README.md exists`);

    const licenseText = fs.readFileSync(path.join(dir, "LICENSE"), "utf8");
    assert.match(licenseText, /MIT License/);
    assert.match(licenseText, /VoltAgent/);
  }
});

test("all 172 VoltAgent subagents have valid YAML frontmatter matching filenames and disambiguated names", () => {
  let totalAgents = 0;

  for (const spec of VOLTAGENT_SUITE) {
    const agentsDir = path.join(PLUGINS_ROOT, spec.name, "agents");
    assert.ok(fs.existsSync(agentsDir), `${spec.name}/agents exists`);

    const files = fs
      .readdirSync(agentsDir)
      .filter((f) => f.endsWith(".md"))
      .sort();
    assert.equal(files.length, spec.expectedCount, `${spec.name} subagent count`);

    const names = new Set();
    for (const file of files) {
      const stem = file.replace(/\.md$/, "");
      const parsed = parseAgentFrontmatter(path.join(agentsDir, file));
      assert.equal(parsed.name, stem, `${spec.name}/${file} frontmatter name must match filename`);
      assert.ok(parsed.description && parsed.description.length > 10, `${spec.name}/${file} has description`);
      assert.ok(parsed.bodyLength > 80, `${spec.name}/${file} has non-trivial system prompt body`);
      names.add(parsed.name);
      totalAgents++;
    }

    for (const required of spec.requiredAgents ?? []) {
      assert.ok(names.has(required), `${spec.name} must include disambiguated agent ${required}`);
    }
  }

  assert.equal(totalAgents, 172, "expected 172 total VoltAgent subagents across all 10 packs");
});

test("zero subagent name collisions exist across all bundled companion plugins and built-in Antigravity subagents", () => {
  const ownerByName = new Map();
  for (const builtin of BUILTIN_SUBAGENTS) {
    ownerByName.set(builtin, "<antigravity-builtin>");
  }

  const collisions = [];
  for (const pluginName of fs.readdirSync(PLUGINS_ROOT).sort()) {
    const agentsDir = path.join(PLUGINS_ROOT, pluginName, "agents");
    if (!fs.existsSync(agentsDir) || !fs.statSync(agentsDir).isDirectory()) continue;

    for (const file of fs.readdirSync(agentsDir).sort()) {
      if (!file.endsWith(".md")) continue;
      const parsed = parseAgentFrontmatter(path.join(agentsDir, file));
      const agentName = parsed.name || file.replace(/\.md$/, "");
      const location = `${pluginName}/agents/${file}`;
      if (ownerByName.has(agentName)) {
        collisions.push({ agentName, existing: ownerByName.get(agentName), duplicate: location });
      } else {
        ownerByName.set(agentName, location);
      }
    }
  }

  assert.deepEqual(collisions, [], `found subagent collisions: ${JSON.stringify(collisions)}`);
  assert.ok(ownerByName.has("code-reviewer"), "ECC code-reviewer remains intact");
  assert.ok(ownerByName.has("voltagent-code-reviewer"), "VoltAgent voltagent-code-reviewer is registered");
  assert.ok(ownerByName.has("seo-specialist"), "ECC seo-specialist remains intact");
  assert.ok(ownerByName.has("voltagent-seo-specialist"), "VoltAgent voltagent-seo-specialist is registered");
});
