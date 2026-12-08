#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const REANIMATE_VERSION = "1.0.0";
export const REANIMATE_COMMIT = "3f7a55a2986a84ca2173e86ee9127eefe31d046d";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const REANIMATE_SCRIPTS_DIR = path.join(PLUGIN_ROOT, "skills", "reanimate", "scripts");
export const REANIMATE_PACKAGE_JSON_PATH = path.join(REANIMATE_SCRIPTS_DIR, "package.json");
export const REANIMATE_BUN_LOCK_PATH = path.join(REANIMATE_SCRIPTS_DIR, "bun.lock");

export function getManagedReanimatePaths(mcpRuntimesDir) {
  const runtimeDir = path.join(mcpRuntimesDir, "reanimate", `v${REANIMATE_VERSION}`);
  const nodeModulesDir = path.join(runtimeDir, "node_modules");
  const ffmpegBin = path.join(
    nodeModulesDir,
    "ffmpeg-static",
    process.platform === "win32" ? "ffmpeg.exe" : "ffmpeg"
  );
  const markerPath = path.join(runtimeDir, ".installed.json");
  return { runtimeDir, nodeModulesDir, ffmpegBin, markerPath };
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

export function findBunExecutable() {
  const bunName = process.platform === "win32" ? "bun.exe" : "bun";
  const onPath = findOnPath(bunName);
  if (onPath) return onPath;
  const userBun = path.join(os.homedir(), ".bun", "bin", bunName);
  if (fs.existsSync(userBun)) return userBun;
  return null;
}

export function resolveInstalledReanimateRuntime(mcpRuntimesDir) {
  const { runtimeDir, nodeModulesDir, ffmpegBin, markerPath } = getManagedReanimatePaths(mcpRuntimesDir);
  if (fs.existsSync(nodeModulesDir) && fs.existsSync(ffmpegBin) && fs.existsSync(markerPath)) {
    return runtimeDir;
  }
  return null;
}

function runChecked(command, args, cwd, label) {
  const res = spawnSync(command, args, { cwd, stdio: "inherit", shell: false });
  if (res.error) {
    throw new Error(`${label} failed to launch (${command}): ${res.error.message}`);
  }
  if (res.status !== 0) {
    throw new Error(`${label} exited with code ${res.status ?? 1}`);
  }
}

function isChromiumReady(bunExe, runtimeDir) {
  const res = spawnSync(
    bunExe,
    [
      "-e",
      'const { chromium } = await import("playwright"); const exe = chromium.executablePath(); const fs = await import("node:fs"); if (!exe || !fs.existsSync(exe)) process.exit(1); console.log(exe);'
    ],
    { cwd: runtimeDir, encoding: "utf8", shell: false }
  );
  return res.status === 0;
}

export async function ensureReanimateRuntime(mcpRuntimesDir, { force = false, skipBrowsers = false } = {}) {
  const { runtimeDir, nodeModulesDir, ffmpegBin, markerPath } = getManagedReanimatePaths(mcpRuntimesDir);

  if (!force && fs.existsSync(nodeModulesDir) && fs.existsSync(ffmpegBin) && fs.existsSync(markerPath)) {
    return { runtimeDir, nodeModulesDir, ffmpegBin, installed: false };
  }

  const bunExe = findBunExecutable();
  if (!bunExe) {
    throw new Error(
      `Reanimate v${REANIMATE_VERSION} requires Bun >= 1.1 (https://bun.sh) to install dependencies and run TypeScript capture scripts.`
    );
  }
  if (!fs.existsSync(REANIMATE_PACKAGE_JSON_PATH)) {
    throw new Error(`Missing Reanimate package.json at ${REANIMATE_PACKAGE_JSON_PATH}`);
  }

  fs.mkdirSync(path.dirname(runtimeDir), { recursive: true });

  try {
    if (fs.existsSync(runtimeDir)) {
      fs.rmSync(runtimeDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    }
    fs.mkdirSync(runtimeDir, { recursive: true });
    fs.copyFileSync(REANIMATE_PACKAGE_JSON_PATH, path.join(runtimeDir, "package.json"));
    if (fs.existsSync(REANIMATE_BUN_LOCK_PATH)) {
      fs.copyFileSync(REANIMATE_BUN_LOCK_PATH, path.join(runtimeDir, "bun.lock"));
    }

    console.log(`Installing Reanimate v${REANIMATE_VERSION} Bun dependencies at ${runtimeDir}...`);
    const installArgs = fs.existsSync(path.join(runtimeDir, "bun.lock"))
      ? ["install", "--frozen-lockfile"]
      : ["install"];
    runChecked(bunExe, installArgs, runtimeDir, "Install Reanimate dependencies with Bun");

    if (!fs.existsSync(ffmpegBin)) {
      throw new Error(`Expected Reanimate ffmpeg-static binary at ${ffmpegBin} after Bun install.`);
    }

    let chromiumReady = false;
    if (!skipBrowsers) {
      chromiumReady = isChromiumReady(bunExe, runtimeDir);
      if (!chromiumReady) {
        console.log("Playwright Chromium missing for Reanimate's pinned Playwright version; installing Chromium...");
        runChecked(bunExe, ["x", "playwright", "install", "chromium"], runtimeDir, "Install Playwright Chromium");
        chromiumReady = isChromiumReady(bunExe, runtimeDir);
      }
    }

    fs.writeFileSync(
      markerPath,
      JSON.stringify(
        {
          version: REANIMATE_VERSION,
          commit: REANIMATE_COMMIT,
          chromiumReady,
          installedAt: new Date().toISOString()
        },
        null,
        2
      ) + "\n",
      "utf8"
    );

    return { runtimeDir, nodeModulesDir, ffmpegBin, installed: true };
  } catch (err) {
    if (fs.existsSync(runtimeDir)) {
      fs.rmSync(runtimeDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    }
    throw err;
  }
}

export function linkReanimateNodeModules(pluginDestDir, runtimeNodeModulesDir) {
  const linkPath = path.join(pluginDestDir, "skills", "reanimate", "scripts", "node_modules");
  if (!fs.existsSync(runtimeNodeModulesDir)) {
    throw new Error(`Cannot link Reanimate node_modules; missing runtime directory ${runtimeNodeModulesDir}`);
  }
  try {
    const stat = fs.lstatSync(linkPath);
    if (stat.isSymbolicLink() || stat.isDirectory()) {
      fs.rmSync(linkPath, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    }
  } catch {
    // Link does not exist yet.
  }
  fs.symlinkSync(runtimeNodeModulesDir, linkPath, process.platform === "win32" ? "junction" : "dir");
  return linkPath;
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  const cliArgs = new Set(process.argv.slice(2));
  const dryRun = cliArgs.has("--dry-run");
  const force = cliArgs.has("--force");
  const skipBrowsers = cliArgs.has("--skip-browsers");
  const mcpRuntimesDir = path.join(os.homedir(), ".gemini", "config", "mcp-runtimes");
  const existing = resolveInstalledReanimateRuntime(mcpRuntimesDir);
  const { runtimeDir, nodeModulesDir, ffmpegBin } = getManagedReanimatePaths(mcpRuntimesDir);
  const bunExe = findBunExecutable();

  if (dryRun) {
    console.log("Reanimate Runtime Installer (dry run)");
    console.log(`  - Version:          reanimate ${REANIMATE_VERSION} (${REANIMATE_COMMIT.slice(0, 12)})`);
    console.log(`  - Package manifest: ${REANIMATE_PACKAGE_JSON_PATH}`);
    console.log(`  - Bun:              ${bunExe ?? "NOT FOUND (install from https://bun.sh)"}`);
    console.log(`  - Target runtime:   ${runtimeDir}`);
    console.log(`  - Existing runtime: ${existing ?? "not installed"}`);
    console.log(`  - Planned ffmpeg:   ${ffmpegBin}`);
    console.log(`  - Playwright check: ${skipBrowsers ? "skipped (--skip-browsers)" : "verify/install Chromium"}`);
    process.exit(0);
  }

  ensureReanimateRuntime(mcpRuntimesDir, { force, skipBrowsers })
    .then(({ runtimeDir: installedDir, nodeModulesDir: nmDir, installed }) => {
      console.log(
        installed
          ? `Installed Reanimate v${REANIMATE_VERSION} runtime at: ${installedDir}`
          : `Using existing Reanimate v${REANIMATE_VERSION} runtime at: ${installedDir}`
      );
      const installedPluginDir = path.join(os.homedir(), ".gemini", "config", "plugins", "reanimate");
      if (fs.existsSync(path.join(installedPluginDir, "skills", "reanimate", "scripts"))) {
        const linked = linkReanimateNodeModules(installedPluginDir, nmDir);
        console.log(`Linked plugin node_modules: ${linked} -> ${nmDir}`);
      }
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    });
}
