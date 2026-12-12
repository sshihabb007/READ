#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const CONDUCTOR_CLI_VERSION = "0.1.9";

const RELEASE_BASE = `https://github.com/conductor-oss/conductor-cli/releases/download/v${CONDUCTOR_CLI_VERSION}`;

export const RELEASE_ASSETS = {
  "win32-x64": {
    file: "conductor_windows_amd64.exe",
    sha256: "73b037672a521ff2457ee4fe89b077c1eb9b3ffa1c35e2f6c10d6ca382ac0a93",
    binaryName: "conductor.exe"
  },
  "win32-arm64": {
    file: "conductor_windows_arm64.exe",
    sha256: "687b1fb7e256bc7a117c6046a6d58cabf866493ef9f0b38ed8b727ae53fd94cd",
    binaryName: "conductor.exe"
  },
  "darwin-x64": {
    file: "conductor_darwin_amd64",
    sha256: "1d74915e8afe3462dde4626f3fc05edd04bade9e9bb765259161ff9eabf1b0bb",
    binaryName: "conductor"
  },
  "darwin-arm64": {
    file: "conductor_darwin_arm64",
    sha256: "9195433801fe48159a6d7d998f3ffc9ff0b4f6214dc75b7a2035ec4f6345af88",
    binaryName: "conductor"
  },
  "linux-x64": {
    file: "conductor_linux_amd64",
    sha256: "6457ac9d4177ce5f02d648d300d16a2730843c049d264cab220f36672ece8683",
    binaryName: "conductor"
  },
  "linux-arm64": {
    file: "conductor_linux_arm64",
    sha256: "3a7e3effb0a06b691719e687870b69c4255f86cbd7bc97d93d8bc58712d8d2eb",
    binaryName: "conductor"
  }
};

export function getPlatformAsset(platform = process.platform, arch = process.arch) {
  return RELEASE_ASSETS[`${platform}-${arch}`] ?? null;
}

export function getManagedConductorPaths(mcpRuntimesDir) {
  const versionDir = path.join(mcpRuntimesDir, "conductor-oss", `v${CONDUCTOR_CLI_VERSION}`);
  const binaryName = process.platform === "win32" ? "conductor.exe" : "conductor";
  const cliPath = path.join(versionDir, binaryName);
  return { versionDir, cliPath, binaryName };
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

export function resolveInstalledConductorCli(mcpRuntimesDir) {
  const { cliPath, binaryName } = getManagedConductorPaths(mcpRuntimesDir);
  if (fs.existsSync(cliPath)) return cliPath;
  return findOnPath(binaryName);
}

function sha256File(filePath) {
  const hash = crypto.createHash("sha256");
  hash.update(fs.readFileSync(filePath));
  return hash.digest("hex");
}

export async function ensureConductorCliRuntime(mcpRuntimesDir, { force = false } = {}) {
  if (!force) {
    const existing = resolveInstalledConductorCli(mcpRuntimesDir);
    if (existing) {
      return { cliPath: existing, installed: false };
    }
  }

  const asset = getPlatformAsset();
  if (!asset) {
    throw new Error(
      `No prebuilt conductor-cli v${CONDUCTOR_CLI_VERSION} binary mapping for ${process.platform}-${process.arch}. Use npx @conductor-oss/conductor-cli instead.`
    );
  }

  const url = `${RELEASE_BASE}/${asset.file}`;
  const { versionDir, cliPath } = getManagedConductorPaths(mcpRuntimesDir);
  const stagingDir = fs.mkdtempSync(path.join(os.tmpdir(), "conductor-cli-runtime-"));
  const downloadedPath = path.join(stagingDir, asset.file);

  try {
    console.log(`Downloading Conductor CLI v${CONDUCTOR_CLI_VERSION} (${asset.file})...`);
    const response = await fetch(url, { redirect: "follow" });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} downloading ${url}`);
    }
    const buf = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(downloadedPath, buf);

    const actualSha = sha256File(downloadedPath);
    if (actualSha.toLowerCase() !== asset.sha256.toLowerCase()) {
      throw new Error(
        `SHA-256 mismatch for ${asset.file}: expected ${asset.sha256}, got ${actualSha}. Refusing to install.`
      );
    }

    fs.mkdirSync(versionDir, { recursive: true });
    fs.copyFileSync(downloadedPath, cliPath);
    if (process.platform !== "win32") {
      fs.chmodSync(cliPath, 0o755);
    }

    return { cliPath, installed: true };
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
  const mcpRuntimesDir = path.join(os.homedir(), ".gemini", "config", "mcp-runtimes");
  const existing = resolveInstalledConductorCli(mcpRuntimesDir);
  const { cliPath, versionDir } = getManagedConductorPaths(mcpRuntimesDir);
  const asset = getPlatformAsset();

  if (dryRun) {
    console.log("Conductor OSS CLI Runtime Installer (dry run)");
    console.log(`  - Version:      conductor-cli v${CONDUCTOR_CLI_VERSION}`);
    console.log(`  - Platform:     ${process.platform}-${process.arch}`);
    console.log(`  - Asset:        ${asset ? asset.file : "UNSUPPORTED PLATFORM"}`);
    console.log(`  - Asset SHA256: ${asset ? asset.sha256 : "n/a"}`);
    console.log(`  - Target dir:   ${versionDir}`);
    console.log(`  - Existing CLI: ${existing ?? "not installed"}`);
    console.log(`  - Planned CLI:  ${cliPath}`);
    process.exit(0);
  }

  ensureConductorCliRuntime(mcpRuntimesDir, { force })
    .then(({ cliPath: installedCli, installed }) => {
      console.log(
        installed
          ? `Installed Conductor CLI v${CONDUCTOR_CLI_VERSION} at: ${installedCli}`
          : `Using existing Conductor CLI v${CONDUCTOR_CLI_VERSION} at: ${installedCli}`
      );
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    });
}
