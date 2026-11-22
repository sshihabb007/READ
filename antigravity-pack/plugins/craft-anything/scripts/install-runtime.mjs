#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const CRAFT_ANYTHING_VERSION = "0.6.1";

const RELEASE_BASE = `https://github.com/storytold/craft-anything/releases/download/v${CRAFT_ANYTHING_VERSION}`;

export const RELEASE_ASSETS = {
  "win32-x64": {
    file: `craft-anything-${CRAFT_ANYTHING_VERSION}-windows-x64-portable.zip`,
    sha256: "bd370fbaa2b44dbc13581db5ffd2bf66924ed40e433c7902212aa17ca781de54",
    archive: "zip",
    binaryName: "craft-anything-cli.exe"
  },
  "win32-arm64": {
    file: `craft-anything-${CRAFT_ANYTHING_VERSION}-windows-arm64-portable.zip`,
    sha256: "f5901243e07767ac453d8c9c9bd16f77759f1dba4a83c15032e50294b210e700",
    archive: "zip",
    binaryName: "craft-anything-cli.exe"
  },
  "darwin-arm64": {
    file: `craft-anything-cli-${CRAFT_ANYTHING_VERSION}-macos-universal.zip`,
    sha256: "ddbae05f52a5526e149f656b0b44cf73a60ad9ec0a33d718f330bf231b988c2f",
    archive: "zip",
    binaryName: "craft-anything-cli"
  },
  "darwin-x64": {
    file: `craft-anything-cli-${CRAFT_ANYTHING_VERSION}-macos-universal.zip`,
    sha256: "ddbae05f52a5526e149f656b0b44cf73a60ad9ec0a33d718f330bf231b988c2f",
    archive: "zip",
    binaryName: "craft-anything-cli"
  },
  "linux-x64": {
    file: `craft-anything-${CRAFT_ANYTHING_VERSION}-linux-x86_64.tar.gz`,
    sha256: "83ec0730c9117f399122b315c63ed4c3a8d31ac55bddd74cb8b33cd2f76ef704",
    archive: "tar.gz",
    binaryName: "craft-anything-cli"
  },
  "linux-arm64": {
    file: `craft-anything-${CRAFT_ANYTHING_VERSION}-linux-aarch64.tar.gz`,
    sha256: "b4255ac806e2a598b9fc6dba4e8ed2190e49baafd2f68dd7e037f3294e472941",
    archive: "tar.gz",
    binaryName: "craft-anything-cli"
  }
};

export function getPlatformAsset(platform = process.platform, arch = process.arch) {
  return RELEASE_ASSETS[`${platform}-${arch}`] ?? null;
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

export function resolveInstalledCraftAnythingCli(mcpRuntimesDir) {
  const binaryName = process.platform === "win32" ? "craft-anything-cli.exe" : "craft-anything-cli";
  const versionDir = path.join(mcpRuntimesDir, "craft-anything", `v${CRAFT_ANYTHING_VERSION}`);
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

export async function ensureCraftAnythingRuntime(mcpRuntimesDir) {
  const existing = resolveInstalledCraftAnythingCli(mcpRuntimesDir);
  if (existing) {
    return { cliPath: existing, installedNow: false };
  }

  const asset = getPlatformAsset();
  if (!asset) {
    throw new Error(
      `No prebuilt Craft Anything v${CRAFT_ANYTHING_VERSION} binary mapping for ${process.platform}-${process.arch}. Install craft-anything-cli on PATH manually.`
    );
  }

  const url = `${RELEASE_BASE}/${asset.file}`;
  const versionDir = path.join(mcpRuntimesDir, "craft-anything", `v${CRAFT_ANYTHING_VERSION}`);
  const stagingDir = fs.mkdtempSync(path.join(os.tmpdir(), "craft-anything-runtime-"));
  const archivePath = path.join(stagingDir, asset.file);
  const extractDir = path.join(stagingDir, "extracted");

  try {
    console.log(`Downloading Craft Anything v${CRAFT_ANYTHING_VERSION} (${asset.file})...`);
    const response = await fetch(url, { redirect: "follow" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} downloading ${url}`);
    }
    const buf = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(archivePath, buf);

    const actualSha = sha256File(archivePath);
    if (actualSha.toLowerCase() !== asset.sha256.toLowerCase()) {
      throw new Error(
        `SHA-256 mismatch for ${asset.file}: expected ${asset.sha256}, got ${actualSha}`
      );
    }

    extractArchive(archivePath, extractDir, asset.archive);
    const extractedCli = findBinaryInDir(extractDir, asset.binaryName);
    if (!extractedCli) {
      throw new Error(`Extracted ${asset.file} did not contain ${asset.binaryName}`);
    }

    fs.rmSync(versionDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    fs.mkdirSync(path.dirname(versionDir), { recursive: true });
    fs.cpSync(extractDir, versionDir, { recursive: true });

    const finalCli = findBinaryInDir(versionDir, asset.binaryName);
    if (!finalCli) {
      throw new Error(`Failed to locate ${asset.binaryName} after copying into ${versionDir}`);
    }
    if (process.platform !== "win32") {
      fs.chmodSync(finalCli, 0o755);
    }
    return { cliPath: finalCli, installedNow: true };
  } finally {
    fs.rmSync(stagingDir, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const defaultRuntimesDir = path.join(os.homedir(), ".gemini", "config", "mcp-runtimes");
  const targetDir = process.argv[2] || defaultRuntimesDir;
  const { cliPath, installedNow } = await ensureCraftAnythingRuntime(targetDir);
  console.log(JSON.stringify({ ok: true, version: CRAFT_ANYTHING_VERSION, cliPath, installedNow }));
}
