import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  REANIMATE_COMMIT,
  REANIMATE_PACKAGE_JSON_PATH,
  REANIMATE_VERSION,
  findBunExecutable,
  getManagedReanimatePaths,
  linkReanimateNodeModules
} from "../scripts/install-runtime.mjs";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_DIR = path.join(PLUGIN_ROOT, "skills", "reanimate");

test("manifest, logo, MIT LICENSE, README, references, and scripts are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "reanimate");
  assert.equal(manifest.version, REANIMATE_VERSION);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of [
    "LICENSE",
    "README.md",
    "scripts/install-runtime.mjs",
    "skills/reanimate/LICENSE",
    "skills/reanimate/SKILL.md",
    "skills/reanimate/references/analysis.md",
    "skills/reanimate/references/capture.md",
    "skills/reanimate/references/implementation.md",
    "skills/reanimate/references/verify.md",
    "skills/reanimate/references/webgl.md",
    "skills/reanimate/scripts/package.json",
    "skills/reanimate/scripts/bun.lock",
    "skills/reanimate/scripts/setup.sh",
    "skills/reanimate/scripts/lib.ts",
    "skills/reanimate/scripts/capture.ts",
    "skills/reanimate/scripts/compare.ts",
    "skills/reanimate/scripts/easing.ts",
    "skills/reanimate/scripts/frames.ts",
    "skills/reanimate/scripts/gl.ts",
    "skills/reanimate/scripts/sheet.ts",
    "skills/reanimate/scripts/inpage/clock.js",
    "skills/reanimate/scripts/inpage/gl-hooks.js"
  ]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const licenseText = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(licenseText, /MIT License/);
  assert.match(licenseText, /Niaz Morshed/);
});

test("reanimate SKILL.md has valid YAML frontmatter and zero Claude-only hardcoded paths", () => {
  const skillText = fs.readFileSync(path.join(SKILL_DIR, "SKILL.md"), "utf8");
  const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "SKILL.md has YAML frontmatter");
  assert.match(match[1], /^name:\s*reanimate\s*$/m);
  assert.match(match[1], /^description:\s*\S+/m);
  assert.equal(skillText.includes("~/.claude/"), false, "SKILL.md should not hardcode ~/.claude/");
});

test("runtime installer metadata, --dry-run, and node_modules junction linking work safely", () => {
  assert.match(REANIMATE_COMMIT, /^[0-9a-f]{40}$/);
  assert.ok(fs.existsSync(REANIMATE_PACKAGE_JSON_PATH));
  const managed = getManagedReanimatePaths(path.join(PLUGIN_ROOT, ".tmp-runtimes"));
  assert.ok(managed.runtimeDir.includes(`v${REANIMATE_VERSION}`));
  assert.ok(
    managed.ffmpegBin.endsWith(process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg"),
    "platform-appropriate ffmpeg binary name"
  );

  const res = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, "scripts", "install-runtime.mjs"), "--dry-run"], {
    encoding: "utf8",
    shell: false
  });
  assert.equal(res.status, 0, res.stderr || res.stdout);
  assert.match(res.stdout, /Reanimate Runtime Installer \(dry run\)/);
  assert.match(res.stdout, new RegExp(REANIMATE_COMMIT.slice(0, 12)));

  // Verify linking and re-linking does not delete target runtime contents.
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "reanimate-link-test-"));
  try {
    const fakeRuntimeNm = path.join(tmpRoot, "runtime", "node_modules");
    const fakePluginDir = path.join(tmpRoot, "plugin");
    fs.mkdirSync(fakeRuntimeNm, { recursive: true });
    fs.writeFileSync(path.join(fakeRuntimeNm, "sentinel.txt"), "keep", "utf8");
    fs.mkdirSync(path.join(fakePluginDir, "skills", "reanimate", "scripts"), { recursive: true });

    const link1 = linkReanimateNodeModules(fakePluginDir, fakeRuntimeNm);
    assert.equal(fs.readFileSync(path.join(link1, "sentinel.txt"), "utf8"), "keep");

    // Re-link idempotently and confirm runtime target is preserved.
    const link2 = linkReanimateNodeModules(fakePluginDir, fakeRuntimeNm);
    assert.equal(link2, link1);
    assert.equal(fs.readFileSync(path.join(fakeRuntimeNm, "sentinel.txt"), "utf8"), "keep");
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});

test("Bun scripts handle cross-platform URLs and print --help cleanly when Bun is available", (t) => {
  const bunExe = findBunExecutable();
  if (!bunExe) {
    t.skip("Bun is not installed on this host");
    return;
  }

  const libUrl = path.join(SKILL_DIR, "scripts", "lib.ts").replaceAll("\\", "/");
  const check = spawnSync(
    bunExe,
    [
      "-e",
      `import { resolveCaptureUrl } from ${JSON.stringify(libUrl)};
       if (resolveCaptureUrl("https://example.com/a") !== "https://example.com/a") process.exit(2);
       const local = resolveCaptureUrl("demo.html");
       if (!local.startsWith("file:///")) process.exit(3);
       console.log(local);`
    ],
    { encoding: "utf8", shell: false }
  );
  assert.equal(check.status, 0, check.stderr || check.stdout);

  for (const scriptName of ["easing.ts", "frames.ts", "gl.ts"]) {
    const helpRes = spawnSync(bunExe, [path.join(SKILL_DIR, "scripts", scriptName), "--help"], {
      encoding: "utf8",
      shell: false
    });
    assert.equal(helpRes.status, 0, `${scriptName} --help failed: ${helpRes.stderr}`);
    assert.ok(helpRes.stdout.includes(scriptName), `${scriptName} --help prints usage`);
  }
});
