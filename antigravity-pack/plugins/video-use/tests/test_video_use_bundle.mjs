import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { VIDEO_USE_COMMIT, VIDEO_USE_VERSION } from "../scripts/install-runtime.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = path.resolve(__dirname, "..");
const VIDEO_USE_SKILL = path.join(PLUGIN_ROOT, "skills", "video-use");
const MANIM_SKILL = path.join(PLUGIN_ROOT, "skills", "video-use-manim");

const EXPECTED_HELPERS = [
  "grade.py",
  "pack_transcripts.py",
  "render.py",
  "timeline_view.py",
  "transcribe.py",
  "transcribe_batch.py"
];

const EXPECTED_MANIM_REFS = [
  "animation-design-thinking.md",
  "animations.md",
  "camera-and-3d.md",
  "decorations.md",
  "equations.md",
  "graphs-and-data.md",
  "mobjects.md",
  "paper-explainer.md",
  "production-quality.md",
  "rendering.md",
  "scene-planning.md",
  "troubleshooting.md",
  "updaters-and-trackers.md",
  "visual-design.md"
];

test("manifest, MIT LICENSE, logo, README, pyproject/requirements, and both skills are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "video-use");
  assert.equal(manifest.version, VIDEO_USE_VERSION);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3);

  const license = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(license, /MIT License/);
  assert.match(license, /Browser Use/);

  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, "README.md")));
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, "pyproject.toml")));
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, "requirements.txt")));

  const mainSkill = fs.readFileSync(path.join(VIDEO_USE_SKILL, "SKILL.md"), "utf8");
  assert.match(mainSkill, /^---\r?\nname: video-use\r?\ndescription: /);
  assert.match(mainSkill, /\.\.\/video-use-manim\/SKILL\.md/);
  assert.ok(fs.existsSync(path.join(VIDEO_USE_SKILL, "install.md")));
  assert.ok(fs.existsSync(path.join(VIDEO_USE_SKILL, "poster.html")));

  const manimSkill = fs.readFileSync(path.join(MANIM_SKILL, "SKILL.md"), "utf8");
  assert.match(manimSkill, /^---\r?\nname: video-use-manim\r?\ndescription: /);
  for (const ref of EXPECTED_MANIM_REFS) {
    assert.ok(fs.existsSync(path.join(MANIM_SKILL, "references", ref)), `missing manim reference: ${ref}`);
  }
  const setupSh = fs.readFileSync(path.join(MANIM_SKILL, "scripts", "setup.sh"), "utf8");
  assert.equal(setupSh.includes("\r\n"), false, "setup.sh uses LF line endings");
});

test("all 6 helper scripts and 3 upstream render tests parse cleanly with Python AST", () => {
  const pyCmd = process.platform === "win32" ? "python" : "python3";
  const pyFiles = [
    ...EXPECTED_HELPERS.map((f) => path.join(VIDEO_USE_SKILL, "helpers", f)),
    ...["test_render_captions.py", "test_render_fps.py", "test_render_orientation.py"].map((f) =>
      path.join(VIDEO_USE_SKILL, "tests", f)
    )
  ];

  for (const pyPath of pyFiles) {
    assert.ok(fs.existsSync(pyPath), `missing python file: ${pyPath}`);
    const astRes = spawnSync(
      pyCmd,
      ["-B", "-c", `import ast, pathlib; ast.parse(pathlib.Path(r'''${pyPath}''').read_text(encoding='utf-8'))`],
      { encoding: "utf8", shell: false }
    );
    assert.equal(astRes.status, 0, `AST parse failed for ${pyPath}: ${astRes.stderr}`);
  }
});

test("install-runtime.mjs has pinned commit metadata and --dry-run succeeds", () => {
  assert.match(VIDEO_USE_COMMIT, /^[0-9a-f]{40}$/);
  const dry = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, "scripts", "install-runtime.mjs"), "--dry-run"], {
    encoding: "utf8",
    shell: false
  });
  assert.equal(dry.status, 0, dry.stderr);
  assert.match(dry.stdout, /Video Use Runtime Installer \(dry run\)/);
  assert.match(dry.stdout, new RegExp(VIDEO_USE_VERSION));
});
