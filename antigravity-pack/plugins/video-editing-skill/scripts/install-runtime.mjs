#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const VIDEO_EDITING_SKILL_VERSION = "1.0.0";
export const VIDEO_EDITING_SKILL_COMMIT = "f94d0517d717de281ee23569094aac616d32f4ef";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const VIDEO_EDITING_SKILL_REQUIREMENTS_PATH = path.join(PLUGIN_ROOT, "requirements.txt");

export function getManagedVideoEditingSkillPaths(mcpRuntimesDir) {
  const venvDir = path.join(mcpRuntimesDir, "video-editing-skill", `v${VIDEO_EDITING_SKILL_VERSION}`);
  const binDir = process.platform === "win32" ? path.join(venvDir, "Scripts") : path.join(venvDir, "bin");
  const venvPython = path.join(binDir, process.platform === "win32" ? "python.exe" : "python");
  const markerPath = path.join(venvDir, ".installed.json");
  return { venvDir, binDir, venvPython, markerPath };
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

export function resolveInstalledVideoEditingSkillPython(mcpRuntimesDir) {
  const { venvPython, markerPath } = getManagedVideoEditingSkillPaths(mcpRuntimesDir);
  if (fs.existsSync(venvPython) && fs.existsSync(markerPath)) {
    return venvPython;
  }
  return null;
}

function probePythonExecutable(cmd, prefix, probeCode) {
  const res = spawnSync(cmd, [...prefix, "-c", probeCode], { encoding: "utf8", shell: false });
  if (res.status === 0) {
    const exe = (res.stdout || "").trim().split(/\r?\n/).pop();
    if (exe && fs.existsSync(exe)) return exe;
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
    "import sys; print(sys.executable) if (3, 9) <= sys.version_info[:2] < (3, 15) else sys.exit(1)";

  for (const { cmd, prefix } of candidates) {
    const found = probePythonExecutable(cmd, prefix, probeCode);
    if (found) return found;
  }

  const uvExe = findUvExecutable();
  if (uvExe) {
    const res = spawnSync(uvExe, ["python", "find", "--no-python-downloads", ">=3.9,<3.15"], {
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
  if (res.error) throw new Error(`${label} failed to launch (${command}): ${res.error.message}`);
  if (res.status !== 0) throw new Error(`${label} exited with code ${res.status ?? 1}`);
}

export async function ensureVideoEditingSkillRuntime(
  mcpRuntimesDir,
  { force = false, withWhisper = false } = {}
) {
  const { venvDir, venvPython, markerPath } = getManagedVideoEditingSkillPaths(mcpRuntimesDir);

  if (!force && !withWhisper && fs.existsSync(venvPython) && fs.existsSync(markerPath)) {
    return { venvPython, installed: false };
  }

  const pythonExe = resolveCompatiblePython();
  if (!pythonExe) {
    throw new Error(
      `video-editing-skill v${VIDEO_EDITING_SKILL_VERSION} requires Python >=3.9, <3.15 to create its isolated venv.`
    );
  }
  if (!fs.existsSync(VIDEO_EDITING_SKILL_REQUIREMENTS_PATH)) {
    throw new Error(`Missing requirements file at ${VIDEO_EDITING_SKILL_REQUIREMENTS_PATH}`);
  }

  fs.mkdirSync(path.dirname(venvDir), { recursive: true });
  const uvExe = findUvExecutable();
  const extraPkgs = withWhisper ? ["faster-whisper"] : [];

  try {
    if (force || !fs.existsSync(venvPython)) {
      if (fs.existsSync(venvDir)) {
        fs.rmSync(venvDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
      }
      console.log(`Creating isolated Python venv for video-editing-skill v${VIDEO_EDITING_SKILL_VERSION} at ${venvDir}...`);
      if (uvExe) {
        runChecked(uvExe, ["venv", "--seed", "--python", pythonExe, venvDir], "Create video-editing-skill venv with uv");
      } else {
        runChecked(pythonExe, ["-m", "venv", venvDir], "Create video-editing-skill venv");
      }
    }

    if (uvExe) {
      runChecked(
        uvExe,
        ["pip", "install", "--python", venvPython, "-r", VIDEO_EDITING_SKILL_REQUIREMENTS_PATH, ...extraPkgs],
        "Install video-editing-skill Python dependencies with uv"
      );
    } else {
      runChecked(
        venvPython,
        ["-m", "pip", "install", "--disable-pip-version-check", "--no-input", "-r", VIDEO_EDITING_SKILL_REQUIREMENTS_PATH, ...extraPkgs],
        "Install video-editing-skill Python dependencies with pip"
      );
    }

    if (!fs.existsSync(venvPython)) {
      throw new Error(`Expected Python interpreter at ${venvPython} after install.`);
    }

    fs.writeFileSync(
      markerPath,
      JSON.stringify(
        {
          version: VIDEO_EDITING_SKILL_VERSION,
          commit: VIDEO_EDITING_SKILL_COMMIT,
          withWhisper,
          installedAt: new Date().toISOString()
        },
        null,
        2
      ) + "\n",
      "utf8"
    );

    return { venvPython, installed: true };
  } catch (err) {
    if (force && fs.existsSync(venvDir)) {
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
  const withWhisper = cliArgs.has("--with-whisper");
  const mcpRuntimesDir = path.join(os.homedir(), ".gemini", "config", "mcp-runtimes");
  const existing = resolveInstalledVideoEditingSkillPython(mcpRuntimesDir);
  const { venvPython, venvDir } = getManagedVideoEditingSkillPaths(mcpRuntimesDir);
  const pythonExe = resolveCompatiblePython();

  if (dryRun) {
    console.log("Video Editing Skill Runtime Installer (dry run)");
    console.log(`  - Version:         video-editing-skill ${VIDEO_EDITING_SKILL_VERSION} (${VIDEO_EDITING_SKILL_COMMIT.slice(0, 12)})`);
    console.log(`  - Requirements:    ${VIDEO_EDITING_SKILL_REQUIREMENTS_PATH}${withWhisper ? " + faster-whisper" : ""}`);
    console.log(`  - Python:          ${pythonExe ?? "NOT FOUND (requires Python >=3.9, <3.15)"}`);
    console.log(`  - Target venv:     ${venvDir}`);
    console.log(`  - Existing Python: ${existing ?? "not installed"}`);
    console.log(`  - Planned Python:  ${venvPython}`);
    process.exit(0);
  }

  ensureVideoEditingSkillRuntime(mcpRuntimesDir, { force, withWhisper })
    .then(({ venvPython: installedPy, installed }) => {
      console.log(
        installed
          ? `Installed video-editing-skill v${VIDEO_EDITING_SKILL_VERSION} runtime at: ${installedPy}`
          : `Using existing video-editing-skill v${VIDEO_EDITING_SKILL_VERSION} runtime at: ${installedPy}`
      );
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    });
}
