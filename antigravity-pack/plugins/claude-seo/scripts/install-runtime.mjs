#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const CLAUDE_SEO_VERSION = "2.7.1";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const CLAUDE_SEO_RUNTIME_SCRIPT = path.join(PLUGIN_ROOT, "scripts", "runtime.py");

export function getClaudeSeoDataDir() {
  if (process.env.CLAUDE_SEO_DATA_DIR) {
    return path.resolve(process.env.CLAUDE_SEO_DATA_DIR);
  }
  if (process.platform === "win32") {
    const base = process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local");
    return path.join(base, "claude-seo");
  }
  if (process.platform === "darwin") {
    return path.join(os.homedir(), "Library", "Application Support", "claude-seo");
  }
  const xdg = process.env.XDG_DATA_HOME || path.join(os.homedir(), ".local", "share");
  return path.join(xdg, "claude-seo");
}

export function getManagedClaudeSeoPaths() {
  const dataDir = getClaudeSeoDataDir();
  const venvDir = path.join(dataDir, ".venv");
  const binDir = process.platform === "win32" ? path.join(venvDir, "Scripts") : path.join(venvDir, "bin");
  const venvPython = path.join(binDir, process.platform === "win32" ? "python.exe" : "python");
  const statePath = path.join(dataDir, "runtime-state.json");
  return { dataDir, venvDir, binDir, venvPython, statePath };
}

function findOnPath(binaryName) {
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

function findUvExecutable() {
  const uvName = process.platform === "win32" ? "uv.exe" : "uv";
  const onPath = findOnPath(uvName);
  if (onPath) return onPath;
  const userLocalUv = path.join(os.homedir(), ".local", "bin", uvName);
  if (fs.existsSync(userLocalUv)) return userLocalUv;
  return null;
}

function probePythonExecutable(cmd, prefix, probeCode) {
  const res = spawnSync(cmd, [...prefix, "-c", probeCode], {
    encoding: "utf8",
    shell: false
  });
  if (res.status === 0) {
    const exe = (res.stdout || "").trim().split(/\r?\n/).pop();
    if (exe && fs.existsSync(exe)) {
      return exe;
    }
  }
  return null;
}

export function resolveCompatiblePython() {
  const candidates =
    process.platform === "win32"
      ? [
          { cmd: "python", prefix: [] },
          { cmd: "py", prefix: ["-3.14"] },
          { cmd: "py", prefix: ["-3.13"] },
          { cmd: "py", prefix: ["-3.12"] },
          { cmd: "py", prefix: ["-3.11"] },
          { cmd: "py", prefix: ["-3"] },
          { cmd: "python3", prefix: [] }
        ]
      : [
          { cmd: "python3.14", prefix: [] },
          { cmd: "python3.13", prefix: [] },
          { cmd: "python3.12", prefix: [] },
          { cmd: "python3.11", prefix: [] },
          { cmd: "python3", prefix: [] },
          { cmd: "python", prefix: [] }
        ];

  const probeCode =
    "import sys; print(sys.executable) if (3, 11) <= sys.version_info[:2] <= (3, 14) else sys.exit(1)";

  for (const { cmd, prefix } of candidates) {
    const found = probePythonExecutable(cmd, prefix, probeCode);
    if (found) return found;
  }

  const uvExe = findUvExecutable();
  if (uvExe) {
    const res = spawnSync(uvExe, ["python", "find", "--no-python-downloads", ">=3.11,<=3.14"], {
      encoding: "utf8",
      shell: false
    });
    if (res.status === 0) {
      const candidate = (res.stdout || "").trim().split(/\r?\n/).pop();
      if (candidate && fs.existsSync(candidate)) {
        const verified = probePythonExecutable(candidate, [], probeCode);
        if (verified) return verified;
      }
    }
  }

  return null;
}

export function checkClaudeSeoDoctor(pythonExe = resolveCompatiblePython()) {
  if (!pythonExe || !fs.existsSync(CLAUDE_SEO_RUNTIME_SCRIPT)) {
    return null;
  }
  const res = spawnSync(pythonExe, [CLAUDE_SEO_RUNTIME_SCRIPT, "doctor", "--json"], {
    encoding: "utf8",
    shell: false
  });
  try {
    return JSON.parse(res.stdout || "{}");
  } catch {
    return null;
  }
}

export function resolveInstalledClaudeSeoPython() {
  const { venvPython } = getManagedClaudeSeoPaths();
  if (!fs.existsSync(venvPython)) return null;
  const doc = checkClaudeSeoDoctor();
  if (doc && doc.ready === true) {
    return venvPython;
  }
  return null;
}

export async function ensureClaudeSeoRuntime({ force = false, withBrowser = false } = {}) {
  const pythonExe = resolveCompatiblePython();
  if (!pythonExe) {
    throw new Error(
      `Claude SEO v${CLAUDE_SEO_VERSION} requires Python 3.11 to 3.14 to create its isolated runtime venv.`
    );
  }
  if (!fs.existsSync(CLAUDE_SEO_RUNTIME_SCRIPT)) {
    throw new Error(`Missing Claude SEO runtime.py at ${CLAUDE_SEO_RUNTIME_SCRIPT}`);
  }

  const { venvPython, dataDir } = getManagedClaudeSeoPaths();
  if (!force) {
    const doc = checkClaudeSeoDoctor(pythonExe);
    if (doc && doc.ready === true && (!withBrowser || doc.browser_ready === true)) {
      return { venvPython, dataDir, installed: false, browserReady: Boolean(doc.browser_ready) };
    }
  }

  const setupArgs = [CLAUDE_SEO_RUNTIME_SCRIPT, "setup"];
  if (!withBrowser) {
    setupArgs.push("--skip-browser");
  }

  console.log(
    `Provisioning Claude SEO v${CLAUDE_SEO_VERSION} isolated Python runtime at ${dataDir}${withBrowser ? " (+ Chromium)" : " (core deps, skipping Chromium)"}...`
  );
  const res = spawnSync(pythonExe, setupArgs, { stdio: "inherit", shell: false });
  if (res.error) {
    throw new Error(`Claude SEO runtime setup failed to launch: ${res.error.message}`);
  }
  if (res.status !== 0 && !(withBrowser && res.status === 10)) {
    throw new Error(`Claude SEO runtime setup exited with code ${res.status ?? 1}`);
  }

  const verified = checkClaudeSeoDoctor(pythonExe);
  if (!verified || verified.ready !== true) {
    throw new Error("Claude SEO runtime setup finished but `runtime.py doctor` did not report ready=true.");
  }

  return {
    venvPython,
    dataDir,
    installed: true,
    browserReady: Boolean(verified.browser_ready)
  };
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  const cliArgs = new Set(process.argv.slice(2));
  const dryRun = cliArgs.has("--dry-run");
  const force = cliArgs.has("--force");
  const withBrowser = cliArgs.has("--with-browser");
  const pythonExe = resolveCompatiblePython();
  const { dataDir, venvDir, venvPython } = getManagedClaudeSeoPaths();
  const existing = resolveInstalledClaudeSeoPython();

  if (dryRun) {
    console.log("Claude SEO Runtime Installer (dry run)");
    console.log(`  - Version:      claude-seo v${CLAUDE_SEO_VERSION}`);
    console.log(`  - Python:       ${pythonExe ?? "NOT FOUND (requires Python 3.11-3.14)"}`);
    console.log(`  - Data dir:     ${dataDir}`);
    console.log(`  - Target venv:  ${venvDir}`);
    console.log(`  - Browser:      ${withBrowser ? "install Playwright Chromium" : "skip Chromium (pass --with-browser to add)"}`);
    console.log(`  - Existing:     ${existing ?? "not installed"}`);
    console.log(`  - Planned py:   ${venvPython}`);
    process.exit(0);
  }

  ensureClaudeSeoRuntime({ force, withBrowser })
    .then(({ venvPython: pyPath, installed, browserReady }) => {
      console.log(
        installed
          ? `Provisioned Claude SEO v${CLAUDE_SEO_VERSION} Python runtime at: ${pyPath} (chromium=${browserReady})`
          : `Using existing Claude SEO v${CLAUDE_SEO_VERSION} Python runtime at: ${pyPath} (chromium=${browserReady})`
      );
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    });
}
