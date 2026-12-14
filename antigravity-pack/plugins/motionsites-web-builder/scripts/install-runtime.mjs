#!/usr/bin/env node
/**
 * SHA-256-verified local asset hydrator for motionsites-web-builder.
 *
 * Per Clause 2 of Motionsites-AI/claude-skill's LICENSE, the `examples/`
 * prompts and `media/` contact sheets remain © MotionSites and are NOT
 * redistributed inside this Git repository. Instead, this script downloads
 * the pinned upstream archive directly from GitHub onto the user's machine,
 * verifies its SHA-256 digest, caches `examples/` and `media/` under
 * `~/.gemini/config/mcp-runtimes/motionsites-web-builder/v2.0.0/`, and
 * hydrates the user's local Antigravity plugin skill folder for personal and
 * client website builds.
 */
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const MOTIONSITES_VERSION = "2.0.0";
export const MOTIONSITES_COMMIT = "a57e6d245ec4982fd804db5ac38711569bdfd094";
export const MOTIONSITES_ARCHIVE_URL = `https://github.com/Motionsites-AI/claude-skill/archive/${MOTIONSITES_COMMIT}.tar.gz`;
export const MOTIONSITES_ARCHIVE_SHA256 =
  "dd1d0f06dd1bdded6f474fa4ccb31d8018d62001c612ffb6c0788e3710261919";

export function getManagedMotionsitesPaths(mcpRuntimesDir) {
  const versionDir = path.join(mcpRuntimesDir, "motionsites-web-builder", `v${MOTIONSITES_VERSION}`);
  const examplesDir = path.join(versionDir, "examples");
  const mediaDir = path.join(versionDir, "media");
  const markerPath = path.join(versionDir, ".hydrated-commit");
  return { versionDir, examplesDir, mediaDir, markerPath };
}

export function resolveInstalledMotionsitesAssets(mcpRuntimesDir) {
  const { versionDir, examplesDir, mediaDir, markerPath } = getManagedMotionsitesPaths(mcpRuntimesDir);
  if (
    fs.existsSync(path.join(examplesDir, "INDEX.md")) &&
    fs.existsSync(path.join(mediaDir, "MEDIA.md")) &&
    fs.existsSync(markerPath) &&
    fs.readFileSync(markerPath, "utf8").trim() === MOTIONSITES_COMMIT
  ) {
    return { versionDir, examplesDir, mediaDir };
  }
  return null;
}

function sha256File(filePath) {
  const hash = crypto.createHash("sha256");
  hash.update(fs.readFileSync(filePath));
  return hash.digest("hex");
}

async function downloadAndVerifyArchive(destArchivePath) {
  const res = await fetch(MOTIONSITES_ARCHIVE_URL, {
    headers: { "User-Agent": "rea-antigravity-pack-installer" }
  });
  if (!res.ok) {
    throw new Error(`Failed to download MotionSites archive (${res.status}): ${MOTIONSITES_ARCHIVE_URL}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(destArchivePath, buf);
  const actualSha = sha256File(destArchivePath);
  if (actualSha !== MOTIONSITES_ARCHIVE_SHA256) {
    fs.rmSync(destArchivePath, { force: true });
    throw new Error(
      `SHA-256 mismatch for MotionSites archive: expected ${MOTIONSITES_ARCHIVE_SHA256}, got ${actualSha}`
    );
  }
}

export async function ensureMotionsitesAssets(mcpRuntimesDir) {
  const existing = resolveInstalledMotionsitesAssets(mcpRuntimesDir);
  if (existing) {
    return existing;
  }

  const { versionDir, examplesDir, mediaDir, markerPath } = getManagedMotionsitesPaths(mcpRuntimesDir);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "rea-motionsites-"));
  const archivePath = path.join(tmpDir, `motionsites-${MOTIONSITES_COMMIT}.tar.gz`);

  try {
    console.log(`Downloading & SHA-256 verifying MotionSites v${MOTIONSITES_VERSION} examples & media shelf...`);
    await downloadAndVerifyArchive(archivePath);

    const tarExe = process.platform === "win32" ? "tar.exe" : "tar";
    const extractRes = spawnSync(tarExe, ["-xzf", archivePath, "-C", tmpDir], {
      encoding: "utf8",
      shell: false
    });
    if (extractRes.status !== 0) {
      throw new Error(`Failed to extract MotionSites archive: ${extractRes.stderr || extractRes.stdout}`);
    }

    const extractedSkillRoot = path.join(
      tmpDir,
      `claude-skill-${MOTIONSITES_COMMIT}`,
      "plugins",
      "motionsites-web-builder",
      "skills",
      "motionsites-web-builder"
    );
    const srcExamples = path.join(extractedSkillRoot, "examples");
    const srcMedia = path.join(extractedSkillRoot, "media");

    if (!fs.existsSync(path.join(srcExamples, "INDEX.md")) || !fs.existsSync(path.join(srcMedia, "MEDIA.md"))) {
      throw new Error("Extracted MotionSites archive is missing expected examples/INDEX.md or media/MEDIA.md");
    }

    fs.rmSync(versionDir, { recursive: true, force: true });
    fs.mkdirSync(versionDir, { recursive: true });
    fs.cpSync(srcExamples, examplesDir, { recursive: true });
    fs.cpSync(srcMedia, mediaDir, { recursive: true });
    fs.writeFileSync(markerPath, `${MOTIONSITES_COMMIT}\n`, "utf8");

    return { versionDir, examplesDir, mediaDir };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

export function hydrateMotionsitesAssets(destPluginDir, assets) {
  if (!assets || !fs.existsSync(assets.examplesDir) || !fs.existsSync(assets.mediaDir)) {
    throw new Error("Cannot hydrate motionsites-web-builder: cached examples/media directories are missing.");
  }
  const skillDir = path.join(destPluginDir, "skills", "motionsites-web-builder");
  const targetExamples = path.join(skillDir, "examples");
  const targetMedia = path.join(skillDir, "media");

  fs.rmSync(targetExamples, { recursive: true, force: true });
  fs.rmSync(targetMedia, { recursive: true, force: true });
  fs.cpSync(assets.examplesDir, targetExamples, { recursive: true });
  fs.cpSync(assets.mediaDir, targetMedia, { recursive: true });
  return { targetExamples, targetMedia };
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const dryRun = args.has("--dry-run");
  const agyConfigDir = path.join(os.homedir(), ".gemini", "config");
  const mcpRuntimesDir = path.join(agyConfigDir, "mcp-runtimes");
  const destPluginDir = path.join(agyConfigDir, "plugins", "motionsites-web-builder");

  const existing = resolveInstalledMotionsitesAssets(mcpRuntimesDir);
  const { versionDir } = getManagedMotionsitesPaths(mcpRuntimesDir);

  console.log(`MotionSites Web Builder Asset Hydrator (v${MOTIONSITES_VERSION}, commit ${MOTIONSITES_COMMIT.slice(0, 8)})`);
  console.log(`  - Archive: ${MOTIONSITES_ARCHIVE_URL}`);
  console.log(`  - SHA-256: ${MOTIONSITES_ARCHIVE_SHA256}`);
  console.log(`  - Cache:   ${existing ? `reuse existing ${versionDir}` : `provision into ${versionDir}`}`);
  console.log(`  - Hydrate: ${path.join(destPluginDir, "skills", "motionsites-web-builder", "{examples,media}")}`);

  if (dryRun) {
    console.log("Dry run complete (no files written).");
    return;
  }

  const assets = await ensureMotionsitesAssets(mcpRuntimesDir);
  if (fs.existsSync(path.join(destPluginDir, "skills", "motionsites-web-builder"))) {
    hydrateMotionsitesAssets(destPluginDir, assets);
    console.log("Hydrated deployed motionsites-web-builder plugin with local examples & media.");
  } else {
    console.log("Cached MotionSites examples & media; run `npm run setup:antigravity-pack` to deploy & hydrate the plugin.");
  }
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntrypoint) {
  main().catch((err) => {
    console.error(err?.stack || String(err));
    process.exit(1);
  });
}
