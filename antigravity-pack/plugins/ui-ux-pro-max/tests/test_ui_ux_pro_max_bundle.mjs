import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_DIR = path.join(PLUGIN_ROOT, "skills", "ui-ux-pro-max");
const SEARCH_SCRIPT = path.join(SKILL_DIR, "scripts", "search.py");

function resolvePython() {
  const candidates =
    process.platform === "win32"
      ? [
          { cmd: "python", prefix: [] },
          { cmd: "py", prefix: ["-3"] },
          { cmd: "python3", prefix: [] }
        ]
      : [
          { cmd: "python3", prefix: [] },
          { cmd: "python", prefix: [] }
        ];
  const probe = "import sys; print(sys.executable) if sys.version_info >= (3, 10) else sys.exit(1)";
  for (const { cmd, prefix } of candidates) {
    const res = spawnSync(cmd, [...prefix, "-c", probe], { encoding: "utf8", shell: false });
    if (res.status === 0) {
      const exe = (res.stdout || "").trim().split(/\r?\n/).pop();
      if (exe && fs.existsSync(exe)) return exe;
    }
  }
  const uvDir = path.join(os.homedir(), "AppData", "Roaming", "uv", "python");
  if (process.platform === "win32" && fs.existsSync(uvDir)) {
    for (const entry of fs.readdirSync(uvDir)) {
      const candidate = path.join(uvDir, entry, "python.exe");
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return null;
}

test("manifest, logo, MIT LICENSE, README, SKILL.md, references, data, and scripts are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "ui-ux-pro-max");
  assert.equal(manifest.version, "2.15.0");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of [
    "LICENSE",
    "README.md",
    "skills/ui-ux-pro-max/SKILL.md",
    "skills/ui-ux-pro-max/references/pro-rules.md",
    "skills/ui-ux-pro-max/references/quick-reference.md",
    "skills/ui-ux-pro-max/scripts/core.py",
    "skills/ui-ux-pro-max/scripts/design_system.py",
    "skills/ui-ux-pro-max/scripts/preview.py",
    "skills/ui-ux-pro-max/scripts/reasoning_contract.py",
    "skills/ui-ux-pro-max/scripts/search.py",
    "skills/ui-ux-pro-max/scripts/validate_data.py",
    "skills/ui-ux-pro-max/data/styles.csv",
    "skills/ui-ux-pro-max/data/colors.csv",
    "skills/ui-ux-pro-max/data/typography.csv",
    "skills/ui-ux-pro-max/data/ux-guidelines.csv",
    "skills/ui-ux-pro-max/data/ui-reasoning.csv"
  ]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const stackCsvs = fs
    .readdirSync(path.join(SKILL_DIR, "data", "stacks"))
    .filter((f) => f.endsWith(".csv"));
  assert.ok(stackCsvs.length >= 22, `expected >= 22 stack CSVs, got ${stackCsvs.length}`);

  const licenseText = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(licenseText, /MIT License/);
  assert.match(licenseText, /Next Level Builder/);

  const skillText = fs.readFileSync(path.join(SKILL_DIR, "SKILL.md"), "utf8");
  const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "SKILL.md has YAML frontmatter");
  assert.match(match[1], /^name:\s*ui-ux-pro-max\s*$/m);
  assert.match(match[1], /^description:\s*\S+/m);
  assert.equal(skillText.includes(".claude/"), false, "SKILL.md should not hardcode .claude/ paths");
});

test("search.py executes design-system, CSS tokens, domain UX, and stack queries cleanly", (t) => {
  const py = resolvePython();
  if (!py) {
    t.skip("Python 3.10+ not available on this host");
    return;
  }

  const dsRes = spawnSync(
    py,
    [SEARCH_SCRIPT, "fintech SaaS analytics dashboard", "--design-system", "--tokens", "css", "-p", "Pulse"],
    { encoding: "utf8", shell: false }
  );
  assert.equal(dsRes.status, 0, dsRes.stderr || dsRes.stdout);
  assert.match(dsRes.stdout, /:root\s*\{/);

  const uxRes = spawnSync(py, [SEARCH_SCRIPT, "error summary validation", "--domain", "ux"], {
    encoding: "utf8",
    shell: false
  });
  assert.equal(uxRes.status, 0, uxRes.stderr || uxRes.stdout);
  assert.ok(uxRes.stdout.trim().length > 50, "UX domain search returns guidelines");

  const stackRes = spawnSync(py, [SEARCH_SCRIPT, "suspense streaming", "--stack", "nextjs"], {
    encoding: "utf8",
    shell: false
  });
  assert.equal(stackRes.status, 0, stackRes.stderr || stackRes.stdout);
  assert.ok(stackRes.stdout.trim().length > 50, "Stack search returns guidelines");
});
