#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const AGENT_REACH_VERSION = "1.6.3";

export const AGENT_REACH_ARCHIVE = {
  filename: `agent-reach-${AGENT_REACH_VERSION}.zip`,
  url: `https://github.com/Panniantong/Agent-Reach/releases/download/v${AGENT_REACH_VERSION}/agent-reach.zip`,
  sha256: "6a6753a511f53756d61d197d93e77b385d49979e9dbca44f2c76257754ccf12f"
};

export function getManagedAgentReachPaths(mcpRuntimesDir) {
  const venvDir = path.join(mcpRuntimesDir, "agent-reach", `v${AGENT_REACH_VERSION}`);
  const binDir = process.platform === "win32" ? path.join(venvDir, "Scripts") : path.join(venvDir, "bin");
  const cliPath = path.join(binDir, process.platform === "win32" ? "agent-reach.exe" : "agent-reach");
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

export function resolveInstalledAgentReachCli(mcpRuntimesDir) {
  const { cliPath } = getManagedAgentReachPaths(mcpRuntimesDir);
  if (fs.existsSync(cliPath)) return cliPath;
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

  const probeCode = "import sys; print(sys.executable) if sys.version_info >= (3, 10) else sys.exit(1)";

  for (const { cmd, prefix } of candidates) {
    const res = spawnSync(cmd, [...prefix, "-c", probeCode], { encoding: "utf8", shell: false });
    if (res.status === 0) {
      const exe = (res.stdout || "").trim().split(/\r?\n/).pop();
      if (exe && fs.existsSync(exe)) return exe;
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

async function downloadVerifiedArchive(destDir) {
  const archivePath = path.join(destDir, AGENT_REACH_ARCHIVE.filename);
  console.log(`Downloading ${AGENT_REACH_ARCHIVE.filename} from GitHub release v${AGENT_REACH_VERSION}...`);
  const response = await fetch(AGENT_REACH_ARCHIVE.url, {
    redirect: "follow",
    headers: { "User-Agent": "rea-antigravity-pack/1.0" }
  });
  if (!response.ok) {
    throw new Error(`Failed to download ${AGENT_REACH_ARCHIVE.url}: HTTP ${response.status} ${response.statusText}`);
  }
  fs.writeFileSync(archivePath, Buffer.from(await response.arrayBuffer()));
  const actualSha = sha256File(archivePath);
  if (actualSha !== AGENT_REACH_ARCHIVE.sha256) {
    throw new Error(
      `SHA-256 mismatch for ${AGENT_REACH_ARCHIVE.filename}: expected ${AGENT_REACH_ARCHIVE.sha256}, got ${actualSha}`
    );
  }
  return archivePath;
}

export async function ensureAgentReachRuntime(mcpRuntimesDir, { force = false } = {}) {
  const { venvDir, cliPath, venvPython } = getManagedAgentReachPaths(mcpRuntimesDir);

  if (!force && fs.existsSync(cliPath)) {
    return { cliPath, installed: false };
  }

  const pythonExe = resolveCompatiblePython();
  if (!pythonExe) {
    throw new Error(`Agent Reach v${AGENT_REACH_VERSION} requires Python >=3.10 to create its isolated runtime venv.`);
  }

  fs.mkdirSync(path.dirname(venvDir), { recursive: true });
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "rea-agent-reach-"));

  try {
    const archivePath = await downloadVerifiedArchive(tempDir);

    if (fs.existsSync(venvDir)) {
      fs.rmSync(venvDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    }

    console.log(`Creating isolated Python venv for Agent Reach v${AGENT_REACH_VERSION} at ${venvDir}...`);
    runChecked(pythonExe, ["-m", "venv", venvDir], "Create Agent Reach venv");

    const uvExe = findOnPath(process.platform === "win32" ? "uv.exe" : "uv");
    if (uvExe) {
      runChecked(uvExe, ["pip", "install", "--python", venvPython, archivePath], "Install Agent Reach with uv");
    } else {
      runChecked(
        venvPython,
        ["-m", "pip", "install", "--disable-pip-version-check", "--no-input", archivePath],
        "Install Agent Reach with pip"
      );
    }

    if (!fs.existsSync(cliPath)) {
      throw new Error(`Expected Agent Reach executable at ${cliPath} after install, but it was not found.`);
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
  const existing = resolveInstalledAgentReachCli(mcpRuntimesDir);
  const { cliPath, venvDir } = getManagedAgentReachPaths(mcpRuntimesDir);
  const pythonExe = resolveCompatiblePython();

  if (dryRun) {
    console.log("Agent Reach Runtime Installer (dry run)");
    console.log(`  - Version:      agent-reach ${AGENT_REACH_VERSION} (GitHub release zip — never PyPI)`);
    console.log(`  - Archive URL:  ${AGENT_REACH_ARCHIVE.url}`);
    console.log(`  - Archive SHA:  ${AGENT_REACH_ARCHIVE.sha256}`);
    console.log(`  - Python:       ${pythonExe ?? "NOT FOUND (requires Python >=3.10)"}`);
    console.log(`  - Target venv:  ${venvDir}`);
    console.log(`  - Existing CLI: ${existing ?? "not installed"}`);
    console.log(`  - Planned CLI:  ${cliPath}`);
    process.exit(0);
  }

  ensureAgentReachRuntime(mcpRuntimesDir, { force })
    .then(({ cliPath: installedCli, installed }) => {
      console.log(
        installed
          ? `Installed Agent Reach v${AGENT_REACH_VERSION} at: ${installedCli}`
          : `Using existing Agent Reach v${AGENT_REACH_VERSION} at: ${installedCli}`
      );
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    });
}
