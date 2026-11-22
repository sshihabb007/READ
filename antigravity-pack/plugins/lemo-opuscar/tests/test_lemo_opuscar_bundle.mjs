import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_DIR = path.join(PLUGIN_ROOT, "skills", "lemo-opuscar");
const SETUP_SH = path.join(SKILL_DIR, "scripts", "setup.sh");

test("manifest, logo, license files, and SKILL.md frontmatter are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "lemo-opuscar");
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo file exists");
  assert.ok(
    Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3,
    "at most 3 suggestedPrompts"
  );

  for (const rel of ["LICENSE", "LICENSES/MIT.txt", "LICENSES/CC-BY-NC-4.0.txt"]) {
    assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, rel)), `missing ${rel}`);
  }

  const skillText = fs.readFileSync(path.join(SKILL_DIR, "SKILL.md"), "utf8");
  const match = skillText.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
  assert.ok(match, "SKILL.md has YAML frontmatter");
  assert.match(match[1], /^name:\s*lemo-opuscar\s*$/m);
  assert.match(match[1], /^description:\s*\S+/m);
});

test("setup.sh uses LF line endings and passes sh -n syntax check when sh is available", () => {
  const raw = fs.readFileSync(SETUP_SH, "utf8");
  assert.ok(raw.startsWith("#!/bin/sh\n"), "setup.sh begins with POSIX #!/bin/sh and LF");
  assert.equal(raw.includes("\r"), false, "setup.sh must not contain CR bytes");

  const shCandidates =
    process.platform === "win32"
      ? ["sh", "C:\\Program Files\\Git\\bin\\sh.exe", "D:\\Program Files\\Git\\bin\\sh.exe"]
      : ["sh"];

  for (const shCmd of shCandidates) {
    const res = spawnSync(shCmd, ["-n", SETUP_SH], { encoding: "utf8" });
    if (!res.error) {
      assert.equal(res.status, 0, res.stderr || res.stdout);
      return;
    }
  }
});
