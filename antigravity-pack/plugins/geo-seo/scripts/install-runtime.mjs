#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const GEO_SEO_VERSION = "1.0.0";
export const GEO_SEO_COMMIT = "989cae01e8ebbc42a9ec798eb9e7cb423f5ec89c";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const GEO_SEO_REQUIREMENTS_PATH = path.join(PLUGIN_ROOT, "requirements.txt");

export function getManagedGeoSeoPaths(mcpRuntimesDir) {
  const venvDir = path.join(mcpRuntimesDir, "geo-seo", `v${GEO_SEO_VERSION}`);
  const binDir = process.platform === "win32" ? path.join(venvDir, "Scripts") : path.join(venvDir, "bin");
  const venvPython = path.join(binDir, process.platform === "win32" ? "python.exe" : "python");
  const markerPath = path.join(venvDir, ".installed.json");
  return { venvDir, binDir, venvPython, markerPath };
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

export function findUvExecutable() {
  const uvName = process.platform === "win32" ? "uv.exe" : "uv";
  const onPath = findOnPath(uvName);
  if (onPath) return onPath;
  const userLocalUv = path.join(os.homedir(), ".local", "bin", uvName);
  if (fs.existsSync(userLocalUv)) return userLocalUv;
  return null;
}

export function resolveInstalledGeoSeoPython(mcpRuntimesDir) {
  const { venvPython, markerPath } = getManagedGeoSeoPaths(mcpRuntimesDir);
  if (fs.existsSync(venvPython) && fs.existsSync(markerPath)) {
    return venvPython;
  }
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
          { cmd: "py", prefix: ["-3.10"] },
          { cmd: "py", prefix: ["-3"] },
          { cmd: "python3", prefix: [] }
        ]
      : [
          { cmd: "python3.14", prefix: [] },
          { cmd: "python3.13", prefix: [] },
          { cmd: "python3.12", prefix: [] },
          { cmd: "python3.11", prefix: [] },
          { cmd: "python3.10", prefix: [] },
          { cmd: "python3", prefix: [] },
          { cmd: "python", prefix: [] }
        ];

  const probeCode =
    "import sys; print(sys.executable) if (3, 10) <= sys.version_info[:2] < (3, 15) else sys.exit(1)";

  for (const { cmd, prefix } of candidates) {
    const found = probePythonExecutable(cmd, prefix, probeCode);
    if (found) return found;
  }

  // Fallback: reuse an already-installed uv-managed Python without downloading anything.
  const uvExe = findUvExecutable();
  if (uvExe) {
    const res = spawnSync(uvExe, ["python", "find", "--no-python-downloads", ">=3.10,<3.15"], {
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

function runChecked(command, args, label) {
  const res = spawnSync(command, args, { stdio: "inherit", shell: false });
  if (res.error) {
    throw new Error(`${label} failed to launch (${command}): ${res.error.message}`);
  }
  if (res.status !== 0) {
    throw new Error(`${label} exited with code ${res.status ?? 1}`);
  }
}

export async function ensureGeoSeoRuntime(mcpRuntimesDir, { force = false } = {}) {
  const { venvDir, venvPython, markerPath } = getManagedGeoSeoPaths(mcpRuntimesDir);

  if (!force && fs.existsSync(venvPython) && fs.existsSync(markerPath)) {
    return { venvPython, installed: false };
  }

  const pythonExe = resolveCompatiblePython();
  if (!pythonExe) {
    throw new Error(
      `GEO-SEO v${GEO_SEO_VERSION} requires Python >=3.10, <3.15 to create its isolated runtime venv.`
    );
  }
  if (!fs.existsSync(GEO_SEO_REQUIREMENTS_PATH)) {
    throw new Error(`Missing GEO-SEO requirements file at ${GEO_SEO_REQUIREMENTS_PATH}`);
  }

  fs.mkdirSync(path.dirname(venvDir), { recursive: true });

  try {
    if (fs.existsSync(venvDir)) {
      fs.rmSync(venvDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    }

    const uvExe = findUvExecutable();
    console.log(`Creating isolated Python venv for GEO-SEO v${GEO_SEO_VERSION} at ${venvDir}...`);
    if (uvExe) {
      runChecked(uvExe, ["venv", "--seed", "--python", pythonExe, venvDir], "Create GEO-SEO venv with uv");
      runChecked(
        uvExe,
        ["pip", "install", "--python", venvPython, "-r", GEO_SEO_REQUIREMENTS_PATH],
        "Install GEO-SEO Python dependencies with uv"
      );
    } else {
      runChecked(pythonExe, ["-m", "venv", venvDir], "Create GEO-SEO venv");
      runChecked(
        venvPython,
        ["-m", "pip", "install", "--disable-pip-version-check", "--no-input", "-r", GEO_SEO_REQUIREMENTS_PATH],
        "Install GEO-SEO Python dependencies with pip"
      );
    }

    if (!fs.existsSync(venvPython)) {
      throw new Error(`Expected GEO-SEO Python interpreter at ${venvPython} after install.`);
    }

    fs.writeFileSync(
      markerPath,
      JSON.stringify({ version: GEO_SEO_VERSION, commit: GEO_SEO_COMMIT, installedAt: new Date().toISOString() }, null, 2) +
        "\n",
      "utf8"
    );

    return { venvPython, installed: true };
  } catch (err) {
    if (fs.existsSync(venvDir)) {
      fs.rmSync(venvDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    }
    throw err;
  }
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  const cliArgs = new Set(process.argv.slice(2));
  const dryRun = cliArgs.has("--dry-run");
  const force = cliArgs.has("--force");
  const mcpRuntimesDir = path.join(os.homedir(), ".gemini", "config", "mcp-runtimes");
  const existing = resolveInstalledGeoSeoPython(mcpRuntimesDir);
  const { venvPython, venvDir } = getManagedGeoSeoPaths(mcpRuntimesDir);
  const pythonExe = resolveCompatiblePython();

  if (dryRun) {
    console.log("GEO-SEO Runtime Installer (dry run)");
    console.log(`  - Version:         geo-seo ${GEO_SEO_VERSION} (${GEO_SEO_COMMIT.slice(0, 12)})`);
    console.log(`  - Requirements:    ${GEO_SEO_REQUIREMENTS_PATH}`);
    console.log(`  - Python:          ${pythonExe ?? "NOT FOUND (requires Python >=3.10, <3.15)"}`);
    console.log(`  - Target venv:     ${venvDir}`);
    console.log(`  - Existing Python: ${existing ?? "not installed"}`);
    console.log(`  - Planned Python:  ${venvPython}`);
    process.exit(0);
  }

  ensureGeoSeoRuntime(mcpRuntimesDir, { force })
    .then(({ venvPython: installedPy, installed }) => {
      console.log(
        installed
          ? `Installed GEO-SEO v${GEO_SEO_VERSION} runtime at: ${installedPy}`
          : `Using existing GEO-SEO v${GEO_SEO_VERSION} runtime at: ${installedPy}`
      );
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    });
}
