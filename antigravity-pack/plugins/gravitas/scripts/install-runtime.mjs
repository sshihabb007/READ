#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const GRAVITAS_VERSION = "4.0.0";
export const GRAVITAS_COMMIT = "91300d175fcd153dd0c085450a6c4edfb41293c2";
export const GRAVITAS_ARCHIVE_FILENAME = `gravitas-${GRAVITAS_COMMIT}.tar.gz`;
export const GRAVITAS_ARCHIVE_URL = `https://github.com/udaysharmadev/Gravitas/archive/${GRAVITAS_COMMIT}.tar.gz`;
export const GRAVITAS_ARCHIVE_SHA256 =
  "0bc506ab444ac9f484022ed22b43aea2625b05bb6bdb5643f39d773b8af96ca4";

export function getManagedGravitasPaths(mcpRuntimesDir) {
  const venvDir = path.join(mcpRuntimesDir, "gravitas", `v${GRAVITAS_VERSION}`);
  const binDir = process.platform === "win32" ? path.join(venvDir, "Scripts") : path.join(venvDir, "bin");
  const cliPath = path.join(binDir, process.platform === "win32" ? "gravitas.exe" : "gravitas");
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

export function resolveInstalledGravitasCli(mcpRuntimesDir) {
  const { cliPath } = getManagedGravitasPaths(mcpRuntimesDir);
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
          { cmd: "py", prefix: ["-3.10"] },
          { cmd: "py", prefix: ["-3.9"] },
          { cmd: "py", prefix: ["-3"] },
          { cmd: "python3", prefix: [] }
        ]
      : [
          { cmd: "python3.14", prefix: [] },
          { cmd: "python3.13", prefix: [] },
          { cmd: "python3.12", prefix: [] },
          { cmd: "python3.11", prefix: [] },
          { cmd: "python3.10", prefix: [] },
          { cmd: "python3.9", prefix: [] },
          { cmd: "python3", prefix: [] },
          { cmd: "python", prefix: [] }
        ];

  const probeCode =
    "import sys; print(sys.executable) if (3, 9) <= sys.version_info[:2] < (3, 15) else sys.exit(1)";

  for (const { cmd, prefix } of candidates) {
    const found = probePythonExecutable(cmd, prefix, probeCode);
    if (found) return found;
  }

  // Fallback: reuse an already-installed uv-managed Python without downloading anything.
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

function sha256File(filePath) {
  const hash = crypto.createHash("sha256");
  hash.update(fs.readFileSync(filePath));
  return hash.digest("hex");
}

function runChecked(command, args, label, options = {}) {
  const res = spawnSync(command, args, { stdio: "inherit", shell: false, ...options });
  if (res.error) {
    throw new Error(`${label} failed to launch (${command}): ${res.error.message}`);
  }
  if (res.status !== 0) {
    throw new Error(`${label} exited with code ${res.status ?? 1}`);
  }
}

function extractTarGzSafely(pythonExe, archivePath, destDir) {
  const extractScript = [
    "import os, sys, tarfile",
    "archive_path, dest_dir = sys.argv[1], sys.argv[2]",
    "dest_real = os.path.realpath(dest_dir)",
    "with tarfile.open(archive_path, 'r:gz') as tf:",
    "    for member in tf.getmembers():",
    "        if member.issym() or member.islnk():",
    "            raise RuntimeError(f'Refusing link member in archive: {member.name}')",
    "        target = os.path.realpath(os.path.join(dest_real, member.name))",
    "        if target != dest_real and not target.startswith(dest_real + os.sep):",
    "            raise RuntimeError(f'Refusing path traversal member: {member.name}')",
    "    if sys.version_info >= (3, 12):",
    "        tf.extractall(dest_real, filter='data')",
    "    else:",
    "        tf.extractall(dest_real)"
  ].join("\n");

  runChecked(pythonExe, ["-c", extractScript, archivePath, destDir], "Extract Gravitas source archive");
}

export async function ensureGravitasRuntime(mcpRuntimesDir, { force = false } = {}) {
  const { venvDir, cliPath, venvPython } = getManagedGravitasPaths(mcpRuntimesDir);

  if (!force && fs.existsSync(cliPath)) {
    return { cliPath, venvPython, installed: false };
  }

  const pythonExe = resolveCompatiblePython();
  if (!pythonExe) {
    throw new Error(
      `Gravitas v${GRAVITAS_VERSION} requires Python >=3.9, <3.15 to create its isolated runtime venv.`
    );
  }

  fs.mkdirSync(path.dirname(venvDir), { recursive: true });
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "rea-gravitas-"));
  const archivePath = path.join(tempDir, GRAVITAS_ARCHIVE_FILENAME);
  const extractDir = path.join(tempDir, "src");
  fs.mkdirSync(extractDir, { recursive: true });

  try {
    console.log(`Downloading Gravitas v${GRAVITAS_VERSION} (${GRAVITAS_ARCHIVE_FILENAME})...`);
    const response = await fetch(GRAVITAS_ARCHIVE_URL, {
      redirect: "follow",
      headers: { "User-Agent": "rea-antigravity-pack/1.0" }
    });
    if (!response.ok) {
      throw new Error(
        `Failed to download ${GRAVITAS_ARCHIVE_URL}: HTTP ${response.status} ${response.statusText}`
      );
    }
    const bytes = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(archivePath, bytes);

    const actualSha = sha256File(archivePath);
    if (actualSha !== GRAVITAS_ARCHIVE_SHA256) {
      throw new Error(
        `SHA-256 mismatch for ${GRAVITAS_ARCHIVE_FILENAME}: expected ${GRAVITAS_ARCHIVE_SHA256}, got ${actualSha}`
      );
    }

    extractTarGzSafely(pythonExe, archivePath, extractDir);
    const extractedRoot = path.join(extractDir, `Gravitas-${GRAVITAS_COMMIT}`);
    if (!fs.existsSync(path.join(extractedRoot, "pyproject.toml"))) {
      throw new Error(`Expected extracted Gravitas source at ${extractedRoot}, but pyproject.toml was missing.`);
    }

    if (fs.existsSync(venvDir)) {
      fs.rmSync(venvDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    }

    const uvExe = findUvExecutable();
    console.log(`Creating isolated Python venv for Gravitas v${GRAVITAS_VERSION} at ${venvDir}...`);
    if (uvExe) {
      runChecked(uvExe, ["venv", "--seed", "--python", pythonExe, venvDir], "Create Gravitas venv with uv");
      runChecked(uvExe, ["pip", "install", "--python", venvPython, "."], "Install Gravitas with uv", {
        cwd: extractedRoot
      });
    } else {
      runChecked(pythonExe, ["-m", "venv", venvDir], "Create Gravitas venv");
      runChecked(
        venvPython,
        ["-m", "pip", "install", "--disable-pip-version-check", "--no-input", "."],
        "Install Gravitas with pip",
        { cwd: extractedRoot }
      );
    }

    if (!fs.existsSync(cliPath)) {
      throw new Error(`Expected Gravitas executable at ${cliPath} after install, but it was not found.`);
    }

    return { cliPath, venvPython, installed: true };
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
  const existing = resolveInstalledGravitasCli(mcpRuntimesDir);
  const { cliPath, venvDir } = getManagedGravitasPaths(mcpRuntimesDir);
  const pythonExe = resolveCompatiblePython();

  if (dryRun) {
    console.log("Gravitas Runtime Installer (dry run)");
    console.log(`  - Version:        gravitas ${GRAVITAS_VERSION} (${GRAVITAS_COMMIT.slice(0, 12)})`);
    console.log(`  - Archive SHA256: ${GRAVITAS_ARCHIVE_SHA256}`);
    console.log(`  - Python:         ${pythonExe ?? "NOT FOUND (requires Python >=3.9, <3.15)"}`);
    console.log(`  - Target venv:    ${venvDir}`);
    console.log(`  - Existing CLI:   ${existing ?? "not installed"}`);
    console.log(`  - Planned CLI:    ${cliPath}`);
    process.exit(0);
  }

  ensureGravitasRuntime(mcpRuntimesDir, { force })
    .then(({ cliPath: installedCli, installed }) => {
      console.log(
        installed
          ? `Installed Gravitas v${GRAVITAS_VERSION} at: ${installedCli}`
          : `Using existing Gravitas v${GRAVITAS_VERSION} at: ${installedCli}`
      );
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    });
}
