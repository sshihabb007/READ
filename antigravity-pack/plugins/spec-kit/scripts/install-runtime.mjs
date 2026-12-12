#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const SPEC_KIT_VERSION = "1.5.0";
export const SPEC_KIT_WHEEL_FILENAME = `specify_cli-${SPEC_KIT_VERSION}-py3-none-any.whl`;
export const SPEC_KIT_WHEEL_URL =
  "https://files.pythonhosted.org/packages/81/db/19c1b555256e629c091ada019c1228df0154a7bfb2287223347a73f5abe6/specify_cli-1.5.0-py3-none-any.whl";
export const SPEC_KIT_WHEEL_SHA256 =
  "120b0364644aa6db7a5b23e8c3c6d5e06ae8d547997c9499fbfd56635adfdf6b";

export function getManagedSpecKitPaths(mcpRuntimesDir) {
  const venvDir = path.join(mcpRuntimesDir, "spec-kit", `v${SPEC_KIT_VERSION}`);
  const binDir = process.platform === "win32" ? path.join(venvDir, "Scripts") : path.join(venvDir, "bin");
  const cliPath = path.join(binDir, process.platform === "win32" ? "specify.exe" : "specify");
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

export function resolveInstalledSpecKitCli(mcpRuntimesDir) {
  const { cliPath } = getManagedSpecKitPaths(mcpRuntimesDir);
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
    "import sys; print(sys.executable) if sys.version_info[:2] >= (3, 11) else sys.exit(1)";

  for (const { cmd, prefix } of candidates) {
    const found = probePythonExecutable(cmd, prefix, probeCode);
    if (found) return found;
  }

  // Fallback: reuse an already-installed uv-managed Python without downloading anything.
  const uvExe = findUvExecutable();
  if (uvExe) {
    const res = spawnSync(uvExe, ["python", "find", "--no-python-downloads", ">=3.11"], {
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

export async function ensureSpecKitRuntime(mcpRuntimesDir, { force = false } = {}) {
  const { venvDir, cliPath, venvPython } = getManagedSpecKitPaths(mcpRuntimesDir);

  if (!force && fs.existsSync(cliPath)) {
    return { cliPath, installed: false };
  }

  const pythonExe = resolveCompatiblePython();
  if (!pythonExe) {
    throw new Error(
      `Spec Kit v${SPEC_KIT_VERSION} (specify-cli) requires Python >=3.11 to create its isolated runtime venv.`
    );
  }

  fs.mkdirSync(path.dirname(venvDir), { recursive: true });
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "rea-spec-kit-"));
  const wheelPath = path.join(tempDir, SPEC_KIT_WHEEL_FILENAME);

  try {
    console.log(`Downloading Spec Kit v${SPEC_KIT_VERSION} (${SPEC_KIT_WHEEL_FILENAME})...`);
    const response = await fetch(SPEC_KIT_WHEEL_URL, {
      redirect: "follow",
      headers: { "User-Agent": "rea-antigravity-pack/1.0" }
    });
    if (!response.ok) {
      throw new Error(`Failed to download ${SPEC_KIT_WHEEL_URL}: HTTP ${response.status} ${response.statusText}`);
    }
    const bytes = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(wheelPath, bytes);

    const actualSha = sha256File(wheelPath);
    if (actualSha !== SPEC_KIT_WHEEL_SHA256) {
      throw new Error(
        `SHA-256 mismatch for ${SPEC_KIT_WHEEL_FILENAME}: expected ${SPEC_KIT_WHEEL_SHA256}, got ${actualSha}`
      );
    }

    if (fs.existsSync(venvDir)) {
      fs.rmSync(venvDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    }

    const uvExe = findUvExecutable();
    console.log(`Creating isolated Python venv for Spec Kit v${SPEC_KIT_VERSION} at ${venvDir}...`);
    if (uvExe) {
      runChecked(uvExe, ["venv", "--seed", "--python", pythonExe, venvDir], "Create Spec Kit venv with uv");
      runChecked(uvExe, ["pip", "install", "--python", venvPython, wheelPath], "Install specify-cli with uv");
    } else {
      runChecked(pythonExe, ["-m", "venv", venvDir], "Create Spec Kit venv");
      runChecked(
        venvPython,
        ["-m", "pip", "install", "--disable-pip-version-check", "--no-input", wheelPath],
        "Install specify-cli with pip"
      );
    }

    if (!fs.existsSync(cliPath)) {
      throw new Error(`Expected Specify CLI executable at ${cliPath} after install, but it was not found.`);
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

async function main() {
  const args = new Set(process.argv.slice(2));
  const dryRun = args.has("--dry-run");
  const force = args.has("--force");
  const mcpRuntimesDir = path.join(os.homedir(), ".gemini", "config", "mcp-runtimes");
  const { venvDir, cliPath } = getManagedSpecKitPaths(mcpRuntimesDir);

  if (dryRun) {
    const pythonExe = resolveCompatiblePython();
    console.log("Spec Kit Runtime Installer (dry run)");
    console.log(`  Package:      specify-cli v${SPEC_KIT_VERSION} (github/spec-kit)`);
    console.log(`  Wheel URL:    ${SPEC_KIT_WHEEL_URL}`);
    console.log(`  SHA-256:      ${SPEC_KIT_WHEEL_SHA256}`);
    console.log(`  Python >=3.11: ${pythonExe ?? "(not found)"}`);
    console.log(`  uv:           ${findUvExecutable() ?? "(not found, will use python -m venv/pip)"}`);
    console.log(`  Target venv:  ${venvDir}`);
    console.log(`  CLI binary:   ${cliPath}`);
    console.log(`  Installed:    ${fs.existsSync(cliPath) ? "yes" : "no"}`);
    return;
  }

  const { cliPath: installedCli, installed } = await ensureSpecKitRuntime(mcpRuntimesDir, { force });
  console.log(
    installed
      ? `Spec Kit v${SPEC_KIT_VERSION} installed at ${installedCli}`
      : `Spec Kit v${SPEC_KIT_VERSION} already installed at ${installedCli}`
  );
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  main().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
