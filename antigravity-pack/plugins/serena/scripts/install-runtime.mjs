#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const SERENA_VERSION = "2.1.0";
export const SERENA_WHEEL_FILENAME = `serena_agent-${SERENA_VERSION}-py3-none-any.whl`;
export const SERENA_WHEEL_URL =
  "https://files.pythonhosted.org/packages/6f/95/0905a379bcde1d307b05627a2ff4ccabf18b98af3ed25da4a800c01fbd52/serena_agent-2.1.0-py3-none-any.whl";
export const SERENA_WHEEL_SHA256 =
  "cc6ae542c39b4de5d98cdf35a4ceb0b551f316c5f22e9d0f0b0c5f35d6b95d87";

export function getManagedSerenaPaths(mcpRuntimesDir) {
  const venvDir = path.join(mcpRuntimesDir, "serena", `v${SERENA_VERSION}`);
  const binDir = process.platform === "win32" ? path.join(venvDir, "Scripts") : path.join(venvDir, "bin");
  const cliPath = path.join(binDir, process.platform === "win32" ? "serena.exe" : "serena");
  const venvPython = path.join(binDir, process.platform === "win32" ? "python.exe" : "python");
  return { venvDir, binDir, cliPath, venvPython };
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

export function resolveInstalledSerenaCli(mcpRuntimesDir) {
  const { cliPath } = getManagedSerenaPaths(mcpRuntimesDir);
  if (fs.existsSync(cliPath)) return cliPath;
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
    "import sys; print(sys.executable) if (3, 11) <= sys.version_info[:2] < (3, 15) else sys.exit(1)";

  for (const { cmd, prefix } of candidates) {
    const found = probePythonExecutable(cmd, prefix, probeCode);
    if (found) return found;
  }

  // Fallback: reuse an already-installed uv-managed Python without downloading anything.
  const uvExe = findUvExecutable();
  if (uvExe) {
    const res = spawnSync(uvExe, ["python", "find", "--no-python-downloads", ">=3.11,<3.15"], {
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

function sha256File(filePath) {
  const hash = crypto.createHash("sha256");
  hash.update(fs.readFileSync(filePath));
  return hash.digest("hex");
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

export async function ensureSerenaRuntime(mcpRuntimesDir, { force = false } = {}) {
  const { venvDir, cliPath, venvPython } = getManagedSerenaPaths(mcpRuntimesDir);

  if (!force && fs.existsSync(cliPath)) {
    return { cliPath, installed: false };
  }

  const pythonExe = resolveCompatiblePython();
  if (!pythonExe) {
    throw new Error(
      `Serena v${SERENA_VERSION} requires Python >=3.11, <3.15 to create its isolated runtime venv.`
    );
  }

  fs.mkdirSync(path.dirname(venvDir), { recursive: true });
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "rea-serena-"));
  const wheelPath = path.join(tempDir, SERENA_WHEEL_FILENAME);

  try {
    console.log(`Downloading Serena v${SERENA_VERSION} (${SERENA_WHEEL_FILENAME})...`);
    const response = await fetch(SERENA_WHEEL_URL, {
      redirect: "follow",
      headers: { "User-Agent": "rea-antigravity-pack/1.0" }
    });
    if (!response.ok) {
      throw new Error(`Failed to download ${SERENA_WHEEL_URL}: HTTP ${response.status} ${response.statusText}`);
    }
    const bytes = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(wheelPath, bytes);

    const actualSha = sha256File(wheelPath);
    if (actualSha !== SERENA_WHEEL_SHA256) {
      throw new Error(
        `SHA-256 mismatch for ${SERENA_WHEEL_FILENAME}: expected ${SERENA_WHEEL_SHA256}, got ${actualSha}`
      );
    }

    if (fs.existsSync(venvDir)) {
      fs.rmSync(venvDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    }

    const uvExe = findUvExecutable();
    console.log(`Creating isolated Python venv for Serena v${SERENA_VERSION} at ${venvDir}...`);
    if (uvExe) {
      runChecked(uvExe, ["venv", "--seed", "--python", pythonExe, venvDir], "Create Serena venv with uv");
      runChecked(uvExe, ["pip", "install", "--python", venvPython, wheelPath], "Install Serena with uv");
    } else {
      runChecked(pythonExe, ["-m", "venv", venvDir], "Create Serena venv");
      runChecked(
        venvPython,
        ["-m", "pip", "install", "--disable-pip-version-check", "--no-input", wheelPath],
        "Install Serena with pip"
      );
    }

    if (!fs.existsSync(cliPath)) {
      throw new Error(`Expected Serena executable at ${cliPath} after install, but it was not found.`);
    }

    return { cliPath, installed: true };
  } catch (err) {
    if (fs.existsSync(venvDir)) {
      fs.rmSync(venvDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    }
    throw err;
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  const cliArgs = new Set(process.argv.slice(2));
  const dryRun = cliArgs.has("--dry-run");
  const force = cliArgs.has("--force");
  const mcpRuntimesDir = path.join(os.homedir(), ".gemini", "config", "mcp-runtimes");
  const existing = resolveInstalledSerenaCli(mcpRuntimesDir);
  const { cliPath, venvDir } = getManagedSerenaPaths(mcpRuntimesDir);
  const pythonExe = resolveCompatiblePython();

  if (dryRun) {
    console.log("Serena Runtime Installer (dry run)");
    console.log(`  - Version:      serena-agent ${SERENA_VERSION}`);
    console.log(`  - Wheel SHA256: ${SERENA_WHEEL_SHA256}`);
    console.log(`  - Python:       ${pythonExe ?? "NOT FOUND (requires Python >=3.11, <3.15)"}`);
    console.log(`  - Target venv:  ${venvDir}`);
    console.log(`  - Existing CLI: ${existing ?? "not installed"}`);
    console.log(`  - Planned CLI:  ${cliPath}`);
    process.exit(0);
  }

  ensureSerenaRuntime(mcpRuntimesDir, { force })
    .then(({ cliPath: installedCli, installed }) => {
      console.log(
        installed
          ? `Installed Serena v${SERENA_VERSION} at: ${installedCli}`
          : `Using existing Serena v${SERENA_VERSION} at: ${installedCli}`
      );
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    });
}
