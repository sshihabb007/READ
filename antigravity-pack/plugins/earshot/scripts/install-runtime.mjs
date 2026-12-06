#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const EARSHOT_VERSION = "1.0.0";
export const EARSHOT_COMMIT = "7a7f7c5c70d4a763a1eca4b3666af7c77e313f97";
export const EARSHOT_ARCHIVE_FILENAME = `earshot-${EARSHOT_COMMIT}.tar.gz`;
export const EARSHOT_ARCHIVE_URL = `https://github.com/Leonxlnx/earshot/archive/${EARSHOT_COMMIT}.tar.gz`;
export const EARSHOT_ARCHIVE_SHA256 =
  "136763a49f1ad0c9d11ee3f4db8cd9afb0d838ce71366cd88e68943cadd31efa";

export function getManagedEarshotPaths(mcpRuntimesDir) {
  const venvDir = path.join(mcpRuntimesDir, "earshot", `v${EARSHOT_VERSION}`);
  const binDir = process.platform === "win32" ? path.join(venvDir, "Scripts") : path.join(venvDir, "bin");
  const cliPath = path.join(binDir, process.platform === "win32" ? "earshot.exe" : "earshot");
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

export function resolveInstalledEarshotCli(mcpRuntimesDir) {
  const { cliPath } = getManagedEarshotPaths(mcpRuntimesDir);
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
          { cmd: "py", prefix: ["-3.13"] },
          { cmd: "py", prefix: ["-3.12"] },
          { cmd: "py", prefix: ["-3.11"] },
          { cmd: "py", prefix: ["-3.10"] },
          { cmd: "py", prefix: ["-3"] },
          { cmd: "python3", prefix: [] }
        ]
      : [
          { cmd: "python3.13", prefix: [] },
          { cmd: "python3.12", prefix: [] },
          { cmd: "python3.11", prefix: [] },
          { cmd: "python3.10", prefix: [] },
          { cmd: "python3", prefix: [] },
          { cmd: "python", prefix: [] }
        ];

  const probeCode =
    "import sys; print(sys.executable) if (3, 10) <= sys.version_info[:2] < (3, 14) else sys.exit(1)";

  for (const { cmd, prefix } of candidates) {
    const found = probePythonExecutable(cmd, prefix, probeCode);
    if (found) return found;
  }

  // Fallback: reuse an already-installed uv-managed Python without downloading anything.
  const uvExe = findUvExecutable();
  if (uvExe) {
    const res = spawnSync(uvExe, ["python", "find", "--no-python-downloads", ">=3.10,<3.14"], {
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

  runChecked(pythonExe, ["-c", extractScript, archivePath, destDir], "Extract Earshot source archive");
}

export async function ensureEarshotRuntime(
  mcpRuntimesDir,
  { force = false, withListen = false } = {}
) {
  const { venvDir, cliPath, venvPython } = getManagedEarshotPaths(mcpRuntimesDir);

  if (!force && !withListen && fs.existsSync(cliPath)) {
    return { cliPath, installed: false };
  }

  const pythonExe = resolveCompatiblePython();
  if (!pythonExe) {
    throw new Error(
      `Earshot v${EARSHOT_VERSION} requires Python >=3.10, <3.14 to create its isolated runtime venv.`
    );
  }

  fs.mkdirSync(path.dirname(venvDir), { recursive: true });
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "rea-earshot-"));
  const archivePath = path.join(tempDir, EARSHOT_ARCHIVE_FILENAME);
  const extractDir = path.join(tempDir, "src");
  fs.mkdirSync(extractDir, { recursive: true });

  const needFreshVenv = force || !fs.existsSync(venvPython);

  try {
    console.log(`Downloading Earshot v${EARSHOT_VERSION} (${EARSHOT_ARCHIVE_FILENAME})...`);
    const response = await fetch(EARSHOT_ARCHIVE_URL, {
      redirect: "follow",
      headers: { "User-Agent": "rea-antigravity-pack/1.0" }
    });
    if (!response.ok) {
      throw new Error(
        `Failed to download ${EARSHOT_ARCHIVE_URL}: HTTP ${response.status} ${response.statusText}`
      );
    }
    const bytes = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(archivePath, bytes);

    const actualSha = sha256File(archivePath);
    if (actualSha !== EARSHOT_ARCHIVE_SHA256) {
      throw new Error(
        `SHA-256 mismatch for ${EARSHOT_ARCHIVE_FILENAME}: expected ${EARSHOT_ARCHIVE_SHA256}, got ${actualSha}`
      );
    }

    extractTarGzSafely(pythonExe, archivePath, extractDir);
    const extractedRoot = path.join(extractDir, `earshot-${EARSHOT_COMMIT}`);
    if (!fs.existsSync(path.join(extractedRoot, "pyproject.toml"))) {
      throw new Error(`Expected extracted Earshot source at ${extractedRoot}, but pyproject.toml was missing.`);
    }

    const uvExe = findUvExecutable();

    if (needFreshVenv) {
      if (fs.existsSync(venvDir)) {
        fs.rmSync(venvDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
      }
      console.log(`Creating isolated Python venv for Earshot v${EARSHOT_VERSION} at ${venvDir}...`);
      if (uvExe) {
        runChecked(uvExe, ["venv", "--seed", "--python", pythonExe, venvDir], "Create Earshot venv with uv");
      } else {
        runChecked(pythonExe, ["-m", "venv", venvDir], "Create Earshot venv");
      }
    }

    const extraSpec = withListen ? ".[listen,measure,images,mcp]" : ".[mcp]";
    if (withListen) {
      console.log("Installing CPU-only PyTorch wheel for Earshot listening models...");
      if (uvExe) {
        runChecked(
          uvExe,
          ["pip", "install", "--python", venvPython, "--index-url", "https://download.pytorch.org/whl/cpu", "torch>=2.6"],
          "Install CPU PyTorch with uv"
        );
      } else {
        runChecked(
          venvPython,
          [
            "-m",
            "pip",
            "install",
            "--disable-pip-version-check",
            "--no-input",
            "--index-url",
            "https://download.pytorch.org/whl/cpu",
            "torch>=2.6"
          ],
          "Install CPU PyTorch with pip"
        );
      }
    }

    if (uvExe) {
      runChecked(
        uvExe,
        ["pip", "install", "--python", venvPython, extraSpec],
        `Install Earshot (${extraSpec}) with uv`,
        { cwd: extractedRoot }
      );
    } else {
      runChecked(
        venvPython,
        ["-m", "pip", "install", "--disable-pip-version-check", "--no-input", extraSpec],
        `Install Earshot (${extraSpec}) with pip`,
        { cwd: extractedRoot }
      );
    }

    if (!fs.existsSync(cliPath)) {
      throw new Error(`Expected Earshot executable at ${cliPath} after install, but it was not found.`);
    }

    return { cliPath, installed: true };
  } catch (err) {
    if (needFreshVenv && fs.existsSync(venvDir)) {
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
  const withListen = cliArgs.has("--with-listen");
  const mcpRuntimesDir = path.join(os.homedir(), ".gemini", "config", "mcp-runtimes");
  const existing = resolveInstalledEarshotCli(mcpRuntimesDir);
  const { cliPath, venvDir } = getManagedEarshotPaths(mcpRuntimesDir);
  const pythonExe = resolveCompatiblePython();

  if (dryRun) {
    console.log("Earshot Runtime Installer (dry run)");
    console.log(`  - Version:        earshot ${EARSHOT_VERSION} (${EARSHOT_COMMIT.slice(0, 12)})`);
    console.log(`  - Extras:         ${withListen ? "listen,measure,images,mcp (with CPU PyTorch)" : "mcp (lightweight synthesis + MCP)"}`);
    console.log(`  - Archive SHA256: ${EARSHOT_ARCHIVE_SHA256}`);
    console.log(`  - Python:         ${pythonExe ?? "NOT FOUND (requires Python >=3.10, <3.14)"}`);
    console.log(`  - Target venv:    ${venvDir}`);
    console.log(`  - Existing CLI:   ${existing ?? "not installed"}`);
    console.log(`  - Planned CLI:    ${cliPath}`);
    process.exit(0);
  }

  ensureEarshotRuntime(mcpRuntimesDir, { force, withListen })
    .then(({ cliPath: installedCli, installed }) => {
      console.log(
        installed
          ? `Installed Earshot v${EARSHOT_VERSION} at: ${installedCli}`
          : `Using existing Earshot v${EARSHOT_VERSION} at: ${installedCli}`
      );
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    });
}
