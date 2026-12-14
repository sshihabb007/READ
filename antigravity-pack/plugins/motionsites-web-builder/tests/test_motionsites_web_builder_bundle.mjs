import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  MOTIONSITES_ARCHIVE_SHA256,
  MOTIONSITES_ARCHIVE_URL,
  MOTIONSITES_COMMIT,
  MOTIONSITES_VERSION,
  hydrateMotionsitesAssets
} from "../scripts/install-runtime.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = path.resolve(__dirname, "..");
const SKILL_ROOT = path.join(PLUGIN_ROOT, "skills", "motionsites-web-builder");

const EXPECTED_REFERENCES = [
  "assets.md",
  "builders.md",
  "craft.md",
  "review.md",
  "spec-template.md",
  path.join("techniques", "INDEX.md"),
  path.join("techniques", "3d-and-webgl.md"),
  path.join("techniques", "depth-and-interaction.md"),
  path.join("techniques", "layout-and-ui.md"),
  path.join("techniques", "scroll.md"),
  path.join("techniques", "surfaces-and-buttons.md"),
  path.join("techniques", "type-and-text-motion.md"),
  path.join("techniques", "video-and-media.md")
];

test("manifest, LICENSE, logo, README, SKILL.md, and all 13 MIT references are valid", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, "plugin.json"), "utf8"));
  assert.equal(manifest.name, "motionsites-web-builder");
  assert.equal(manifest.version, MOTIONSITES_VERSION);
  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, manifest.logo)), "logo exists");
  assert.ok(Array.isArray(manifest.suggestedPrompts) && manifest.suggestedPrompts.length <= 3, "valid suggestedPrompts");

  const license = fs.readFileSync(path.join(PLUGIN_ROOT, "LICENSE"), "utf8");
  assert.match(license, /MIT License/);
  assert.match(license, /MotionSites/);
  assert.match(license, /You may not resell or redistribute them/);

  assert.ok(fs.existsSync(path.join(PLUGIN_ROOT, "README.md")), "README exists");

  const skill = fs.readFileSync(path.join(SKILL_ROOT, "SKILL.md"), "utf8");
  assert.match(skill, /^---\r?\nname: motionsites-web-builder\r?\ndescription: /);
  assert.doesNotMatch(skill, /~\/\.claude|CLAUDE_PLUGIN_ROOT/);

  for (const rel of EXPECTED_REFERENCES) {
    const full = path.join(SKILL_ROOT, "references", rel);
    assert.ok(fs.existsSync(full), `missing MIT reference: ${rel}`);
    assert.ok(fs.statSync(full).size > 500, `reference unexpectedly empty: ${rel}`);
  }
});

test("source Git bundle does NOT redistribute © MotionSites examples/ or media/ folders", () => {
  assert.equal(
    fs.existsSync(path.join(SKILL_ROOT, "examples")),
    false,
    "examples/ must be hydrated locally from upstream, never redistributed in Git"
  );
  assert.equal(
    fs.existsSync(path.join(SKILL_ROOT, "media")),
    false,
    "media/ must be hydrated locally from upstream, never redistributed in Git"
  );
});

test("shoot.py has valid Python syntax and supports Windows Chrome fallback", () => {
  const shootPath = path.join(SKILL_ROOT, "scripts", "shoot.py");
  assert.ok(fs.existsSync(shootPath), "shoot.py exists");
  const source = fs.readFileSync(shootPath, "utf8");
  assert.match(source, /Google\\Chrome\\Application\\chrome\.exe/);

  const pyCmd = process.platform === "win32" ? "python" : "python3";
  const astRes = spawnSync(
    pyCmd,
    ["-B", "-c", `import ast, pathlib; ast.parse(pathlib.Path(r'''${shootPath}''').read_text(encoding='utf-8'))`],
    { encoding: "utf8", shell: false }
  );
  assert.equal(astRes.status, 0, astRes.stderr);
});

test("install-runtime.mjs has pinned commit/SHA-256, dry-runs cleanly, and hydrates assets safely", () => {
  assert.match(MOTIONSITES_COMMIT, /^[0-9a-f]{40}$/);
  assert.match(MOTIONSITES_ARCHIVE_SHA256, /^[0-9a-f]{64}$/);
  assert.ok(MOTIONSITES_ARCHIVE_URL.startsWith("https://github.com/Motionsites-AI/claude-skill/archive/"));

  const dry = spawnSync(process.execPath, [path.join(PLUGIN_ROOT, "scripts", "install-runtime.mjs"), "--dry-run"], {
    encoding: "utf8",
    shell: false
  });
  assert.equal(dry.status, 0, dry.stderr);
  assert.match(dry.stdout, /Dry run complete/);
  assert.match(dry.stdout, new RegExp(MOTIONSITES_ARCHIVE_SHA256));

  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), "rea-motionsites-hydrate-"));
  try {
    const fakeExamples = path.join(tmpRoot, "cache", "examples");
    const fakeMedia = path.join(tmpRoot, "cache", "media");
    fs.mkdirSync(fakeExamples, { recursive: true });
    fs.mkdirSync(fakeMedia, { recursive: true });
    fs.writeFileSync(path.join(fakeExamples, "INDEX.md"), "# Designs\n", "utf8");
    fs.writeFileSync(path.join(fakeMedia, "MEDIA.md"), "# Media\n", "utf8");

    const fakeDestPlugin = path.join(tmpRoot, "deployed");
    fs.mkdirSync(path.join(fakeDestPlugin, "skills", "motionsites-web-builder"), { recursive: true });

    const { targetExamples, targetMedia } = hydrateMotionsitesAssets(fakeDestPlugin, {
      examplesDir: fakeExamples,
      mediaDir: fakeMedia
    });
    assert.ok(fs.existsSync(path.join(targetExamples, "INDEX.md")));
    assert.ok(fs.existsSync(path.join(targetMedia, "MEDIA.md")));
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});
