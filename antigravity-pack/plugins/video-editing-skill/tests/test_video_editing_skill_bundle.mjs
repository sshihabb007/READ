import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  VIDEO_EDITING_SKILL_COMMIT,
  VIDEO_EDITING_SKILL_VERSION
} from "../scripts/install-runtime.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = path.resolve(__dirname, "..");
const SKILL_ROOT = path.join(PLUGIN_ROOT, "skills", "video-editing-skill");

test("manifest, MIT LICENSE, OFL font license, logo, README, references, and SKILL.md are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "video-editing-skill");
  assert.equal(manifest.version, VIDEO_EDITING_SKILL_VERSION);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3);

  const license = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(license, /MIT License/);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, "README.md")));
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, "requirements.txt")));

  const skill = fs.readFileSync(path.join(SKILL_ROOT, "SKILL.md"), "utf8");
  assert.match(skill, /^---\r?\nname: video-editing-skill\r?\ndescription: /);

  assert.ok(fs.existsSync(path.join(SKILL_ROOT, "references", "editing-rules.md")));
  assert.ok(fs.existsSync(path.join(SKILL_ROOT, "references", "woopsocial.md")));
  assert.ok(fs.existsSync(path.join(SKILL_ROOT, "fonts", "OFL-Poppins.txt")));
  assert.ok(fs.existsSync(path.join(SKILL_ROOT, "fonts", "Poppins-Bold.ttf")));
  assert.ok(fs.existsSync(path.join(SKILL_ROOT, "fonts", "Poppins-ExtraBold.ttf")));
});

test("all 4 bundled Python scripts parse cleanly with Python AST", () => {
  const pyCmd = process.platform === "win32" ? "python" : "python3";
  const scripts = ["check_setup.py", "edit_video.py", "transcribe.py", "upload_parts.py"];
  for (const name of scripts) {
    const scriptPath = path.join(SKILL_ROOT, "scripts", name);
    assert.ok(fs.existsSync(scriptPath), `missing script: ${name}`);
    const astRes = spawnSync(
      pyCmd,
      ["-B", "-c", `import ast, pathlib; ast.parse(pathlib.Path(r'''${scriptPath}''').read_text(encoding='utf-8'))`],
      { encoding: "utf8", shell: false }
    );
    assert.equal(astRes.status, 0, `AST parse failed for ${name}: ${astRes.stderr}`);
  }
});

test("install-runtime.mjs has pinned commit metadata and --dry-run succeeds", () => {
  assert.match(VIDEO_EDITING_SKILL_COMMIT, /^[0-9a-f]{40}$/);
  const dry = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, "scripts", "install-runtime.mjs"), "--dry-run"], {
    encoding: "utf8",
    shell: false
  });
  assert.equal(dry.status, 0, dry.stderr);
  assert.match(dry.stdout, /Video Editing Skill Runtime Installer \(dry run\)/);
  assert.match(dry.stdout, new RegExp(VIDEO_EDITING_SKILL_VERSION));
});
