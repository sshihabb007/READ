#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const OBSCURA_VERSION = "0.2.8";
export const OBSCURA_TAG = `v${OBSCURA_VERSION}`;

const RELEASE_BASE = `https://github.com/h4ckf0r0day/obscura/releases/download/${OBSCURA_TAG}`;

// Standard rendering release archives verified against official v0.2.8 SHA256SUMS.
export const RELEASE_ASSETS = {
  "win32-x64": {
    file: "obscura-x86_64-windows.zip",
    sha256: "467bce9ce8b3c8dbc5759b0da3aa22737b6d2ceba50c819bb602093768a54417",
    archive: "zip",
    binaryName: "obscura.exe",
    workerBinaryName: "obscura-worker.exe"
  },
  "darwin-arm64": {
    file: "obscura-aarch64-macos.tar.gz",
    sha256: "399c1359e164a15818af3fc7b4d6831b2ad1ee9b43151e60f30881db96b03736",
    archive: "tar.gz",
    binaryName: "obscura",
    workerBinaryName: "obscura-worker"
  },
  "darwin-x64": {
    file: "obscura-x86_64-macos.tar.gz",
    sha256: "f17d82c2f1389126e327f9eaf4b7952499fd28cf0e3000814eee025462323dbe",
    archive: "tar.gz",
    binaryName: "obscura",
    workerBinaryName: "obscura-worker"
  },
  "linux-x64": {
    file: "obscura-x86_64-linux.tar.gz",
    sha256: "f651a7f478affbc386d2b1a64b8583893b7d81760fb00de7b1ce75a7f8c244ec",
    archive: "tar.gz",
    binaryName: "obscura",
    workerBinaryName: "obscura-worker"
  },
  "linux-arm64": {
    file: "obscura-aarch64-linux.tar.gz",
    sha256: "8992da970524571f6d41973b66f0f868098db78078e9268118e2d903608a905f",
    archive: "tar.gz",
    binaryName: "obscura",
    workerBinaryName: "obscura-worker"
  }
};

export function getPlatformAsset(platform = process.platform, arch = process.arch) {
  return RELEASE_ASSETS[`${platform}-${arch}`] ?? null;
}

export function getManagedObscuraPaths(mcpRuntimesDir) {
  const versionDir = path.join(mcpRuntimesDir, "obscura", `v${OBSCURA_VERSION}`);
  const binaryName = process.platform === "win32" ? "obscura.exe" : "obscura";
  const workerBinaryName = process.platform === "win32" ? "obscura-worker.exe" : "obscura-worker";
  return {
    versionDir,
    binaryName,
    workerBinaryName,
    cliPath: path.join(versionDir, binaryName),
    markerPath: path.join(versionDir, ".installed.json")
  };
}

export function findBinaryInDir(rootDir, binaryName) {
  if (!fs.existsSync(rootDir)) return null;
  const entries = fs.readdirSync(rootDir, { withFileTypes: true });
  for (const entry of entries) {
    const full = path.join(rootDir, entry.name);
    if (entry.isFile() && entry.name.toLowerCase() === binaryName.toLowerCase()) {
      return full;
    }
    if (entry.isDirectory()) {
      const nested = findBinaryInDir(full, binaryName);
      if (nested) return nested;
    }
  }
  return null;
}

export function findOnPath(binaryName) {
  const probe = process.platform === "win32" ? "where.exe" : "which";
  const res = spawnSync(probe, [binaryName], { encoding: "utf8", shell: false });
  if (res.status === 0) {
    const first = (res.stdout || "")
      .trim()
      .split(/\r?\n/)
      .map((line) => line.trim())
      .find((line) => line && fs.existsSync(line));
    if (first) return first;
  }
  return null;
}

export function resolveInstalledObscuraCli(mcpRuntimesDir) {
  const { versionDir, binaryName } = getManagedObscuraPaths(mcpRuntimesDir);
  const managed = findBinaryInDir(versionDir, binaryName);
  if (managed) return managed;
  return findOnPath(binaryName);
}

function sha256File(filePath) {
  const hash = crypto.createHash("sha256");
  hash.update(fs.readFileSync(filePath));
  return hash.digest("hex");
}

function extractArchive(archivePath, destDir, archiveKind) {
  fs.mkdirSync(destDir, { recursive: true });
  if (archiveKind === "tar.gz") {
    const res = spawnSync("tar", ["-xzf", archivePath, "-C", destDir], { stdio: "inherit", shell: false });
    if (res.status !== 0) throw new Error(`Failed to extract ${archivePath} with tar`);
    return;
  }
  if (process.platform === "darwin") {
    const res = spawnSync("ditto", ["-x", "-k", archivePath, destDir], { stdio: "inherit", shell: false });
    if (res.status !== 0) throw new Error(`Failed to extract ${archivePath} with ditto`);
    return;
  }
  if (process.platform === "win32") {
    const tarRes = spawnSync("tar", ["-xf", archivePath, "-C", destDir], { stdio: "inherit", shell: false });
    if (tarRes.status === 0) return;
    const psRes = spawnSync(
      "powershell",
      [
        "-NoProfile",
        "-Command",
        `Expand-Archive -LiteralPath '${archivePath.replaceAll("'", "''")}' -DestinationPath '${destDir.replaceAll("'", "''")}' -Force`
      ],
      { stdio: "inherit", shell: false }
    );
    if (psRes.status !== 0) throw new Error(`Failed to extract ${archivePath} on Windows`);
    return;
  }
  const unzipRes = spawnSync("unzip", ["-qo", archivePath, "-d", destDir], { stdio: "inherit", shell: false });
  if (unzipRes.status !== 0) throw new Error(`Failed to extract ${archivePath} with unzip`);
}

export async function ensureObscuraRuntime(mcpRuntimesDir, { force = false } = {}) {
  if (!force) {
    const existing = resolveInstalledObscuraCli(mcpRuntimesDir);
    if (existing) {
      return { cliPath: existing, installedNow: false };
    }
  }

  const asset = getPlatformAsset();
  if (!asset) {
    throw new Error(
      `No prebuilt Obscura v${OBSCURA_VERSION} release mapping for ${process.platform}-${process.arch}. Build from source or install obscura on PATH manually.`
    );
  }

  const url = `${RELEASE_BASE}/${asset.file}`;
  const { versionDir, markerPath } = getManagedObscuraPaths(mcpRuntimesDir);
  const stagingDir = fs.mkdtempSync(path.join(os.tmpdir(), "obscura-runtime-"));
  const archivePath = path.join(stagingDir, asset.file);
  const extractDir = path.join(stagingDir, "extracted");

  try {
    console.log(`Downloading Obscura v${OBSCURA_VERSION} (${asset.file})...`);
    const response = await fetch(url, { redirect: "follow" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} downloading ${url}`);
    }
    const buf = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(archivePath, buf);

    const actualSha = sha256File(archivePath);
    if (actualSha.toLowerCase() !== asset.sha256.toLowerCase()) {
      throw new Error(`SHA-256 mismatch for ${asset.file}: expected ${asset.sha256}, got ${actualSha}`);
    }

    extractArchive(archivePath, extractDir, asset.archive);
    const extractedCli = findBinaryInDir(extractDir, asset.binaryName);
    if (!extractedCli) {
      throw new Error(`Extracted ${asset.file} did not contain ${asset.binaryName}`);
    }

    fs.rmSync(versionDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    fs.mkdirSync(path.dirname(versionDir), { recursive: true });
    // Copy entire extracted directory so obscura, obscura-worker, and runtime DLLs remain co-located.
    fs.cpSync(extractDir, versionDir, { recursive: true });

    const finalCli = findBinaryInDir(versionDir, asset.binaryName);
    if (!finalCli) {
      throw new Error(`Failed to locate ${asset.binaryName} after copying into ${versionDir}`);
    }
    const finalWorker = findBinaryInDir(versionDir, asset.workerBinaryName);
    if (process.platform !== "win32") {
      fs.chmodSync(finalCli, 0o755);
      if (finalWorker) fs.chmodSync(finalWorker, 0o755);
    }

    fs.writeFileSync(
      markerPath,
      JSON.stringify(
        {
          version: OBSCURA_VERSION,
          asset: asset.file,
          sha256: actualSha,
          cliPath: finalCli,
          workerPath: finalWorker,
          installedAt: new Date().toISOString()
        },
        null,
        2
      ) + "\n",
      "utf8"
    );

    return { cliPath: finalCli, installedNow: true };
  } finally {
    fs.rmSync(stagingDir, { recursive: true, force: true });
  }
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  const cliArgs = new Set(process.argv.slice(2));
  const dryRun = cliArgs.has("--dry-run");
  const force = cliArgs.has("--force");
  const defaultRuntimesDir = path.join(os.homedir(), ".gemini", "config", "mcp-runtimes");
  const existing = resolveInstalledObscuraCli(defaultRuntimesDir);
  const { versionDir, cliPath } = getManagedObscuraPaths(defaultRuntimesDir);
  const asset = getPlatformAsset();

  if (dryRun) {
    console.log("Obscura Runtime Installer (dry run)");
    console.log(`  - Version:          obscura ${OBSCURA_VERSION} (${OBSCURA_TAG})`);
    console.log(`  - Platform asset:   ${asset ? asset.file : `unsupported (${process.platform}-${process.arch})`}`);
    console.log(`  - SHA-256 pinned:   ${asset ? asset.sha256 : "n/a"}`);
    console.log(`  - Target directory: ${versionDir}`);
    console.log(`  - Existing CLI:     ${existing ?? "not installed"}`);
    console.log(`  - Planned CLI:      ${existing ?? cliPath}`);
    process.exit(0);
  }

  ensureObscuraRuntime(defaultRuntimesDir, { force })
    .then(({ cliPath: installedCli, installedNow }) => {
      console.log(JSON.stringify({ ok: true, version: OBSCURA_VERSION, cliPath: installedCli, installedNow }));
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    });
}
