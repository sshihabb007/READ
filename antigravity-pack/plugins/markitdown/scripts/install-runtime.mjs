#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const MARKITDOWN_VERSION = "0.1.10";
export const MARKITDOWN_MCP_VERSION = "0.0.1a9";

export const PYPI_WHEELS = {
  markitdown: {
    filename: `markitdown-${MARKITDOWN_VERSION}-py3-none-any.whl`,
    url: "https://files.pythonhosted.org/packages/ef/53/0e0c4f23f99cc0562858e1f66616c56f2e17ed0b77868418d05fa9ad6fce/markitdown-0.1.10-py3-none-any.whl",
    sha256: "06972598b8181beac613fb4187625516f88f9c541a62db667a53f0b7edba7a1d"
  },
  markitdownMcp: {
    filename: `markitdown_mcp-${MARKITDOWN_MCP_VERSION}-py3-none-any.whl`,
    url: "https://files.pythonhosted.org/packages/09/fe/0e4b0c7a2b4424a4ae1f85249082ec02a745f50bb39a436e5d2b04396429/markitdown_mcp-0.0.1a9-py3-none-any.whl",
    sha256: "bb16750b04e6176bc995df6a57b666965cc84866aad241796d4b6cf192a74a52"
  }
};

export function getManagedMarkitdownPaths(mcpRuntimesDir) {
  const venvDir = path.join(mcpRuntimesDir, "markitdown", `v${MARKITDOWN_VERSION}`);
  const binDir = process.platform === "win32" ? path.join(venvDir, "Scripts") : path.join(venvDir, "bin");
  const cliPath = path.join(binDir, process.platform === "win32" ? "markitdown.exe" : "markitdown");
  const mcpCliPath = path.join(binDir, process.platform === "win32" ? "markitdown-mcp.exe" : "markitdown-mcp");
  const venvPython = path.join(binDir, process.platform === "win32" ? "python.exe" : "python");
  return { venvDir, binDir, cliPath, mcpCliPath, venvPython };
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

export function resolveInstalledMarkitdownMcpCli(mcpRuntimesDir) {
  const { mcpCliPath } = getManagedMarkitdownPaths(mcpRuntimesDir);
  if (fs.existsSync(mcpCliPath)) return mcpCliPath;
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
    "import sys; v = sys.version_info[:2]; print(sys.executable) if (3, 10) <= v < (3, 15) else sys.exit(1)";

  for (const { cmd, prefix } of candidates) {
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

async function downloadVerifiedWheel(wheel, destDir) {
  const wheelPath = path.join(destDir, wheel.filename);
  console.log(`Downloading ${wheel.filename}...`);
  const response = await fetch(wheel.url, {
    redirect: "follow",
    headers: { "User-Agent": "rea-antigravity-pack/1.0" }
  });
  if (!response.ok) {
    throw new Error(`Failed to download ${wheel.url}: HTTP ${response.status} ${response.statusText}`);
  }
  fs.writeFileSync(wheelPath, Buffer.from(await response.arrayBuffer()));
  const actualSha = sha256File(wheelPath);
  if (actualSha !== wheel.sha256) {
    throw new Error(
      `SHA-256 mismatch for ${wheel.filename}: expected ${wheel.sha256}, got ${actualSha}`
    );
  }
  return wheelPath;
}

export async function ensureMarkitdownRuntime(mcpRuntimesDir, { force = false } = {}) {
  const { venvDir, cliPath, mcpCliPath, venvPython } = getManagedMarkitdownPaths(mcpRuntimesDir);

  if (!force && fs.existsSync(mcpCliPath) && fs.existsSync(cliPath)) {
    return { cliPath, mcpCliPath, installed: false };
  }

  const pythonExe = resolveCompatiblePython();
  if (!pythonExe) {
    throw new Error(
      `MarkItDown v${MARKITDOWN_VERSION} requires Python >=3.10,<3.15 to create its isolated runtime venv.`
    );
  }

  fs.mkdirSync(path.dirname(venvDir), { recursive: true });
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "rea-markitdown-"));

  try {
    const coreWheelPath = await downloadVerifiedWheel(PYPI_WHEELS.markitdown, tempDir);
    const mcpWheelPath = await downloadVerifiedWheel(PYPI_WHEELS.markitdownMcp, tempDir);

    if (fs.existsSync(venvDir)) {
      fs.rmSync(venvDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    }

    console.log(`Creating isolated Python venv for MarkItDown v${MARKITDOWN_VERSION} at ${venvDir}...`);
    runChecked(pythonExe, ["-m", "venv", venvDir], "Create MarkItDown venv");

    const packages = [`${coreWheelPath}[all]`, mcpWheelPath];
    const uvExe = findOnPath(process.platform === "win32" ? "uv.exe" : "uv");
    if (uvExe) {
      runChecked(
        uvExe,
        ["pip", "install", "--python", venvPython, ...packages],
        "Install MarkItDown with uv"
      );
    } else {
      runChecked(
        venvPython,
        ["-m", "pip", "install", "--disable-pip-version-check", "--no-input", ...packages],
        "Install MarkItDown with pip"
      );
    }

    if (!fs.existsSync(mcpCliPath) || !fs.existsSync(cliPath)) {
      throw new Error(
        `Expected MarkItDown executables at ${mcpCliPath} and ${cliPath} after install, but they were not found.`
      );
    }

    return { cliPath, mcpCliPath, installed: true };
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
  const existing = resolveInstalledMarkitdownMcpCli(mcpRuntimesDir);
  const { cliPath, mcpCliPath, venvDir } = getManagedMarkitdownPaths(mcpRuntimesDir);
  const pythonExe = resolveCompatiblePython();

  if (dryRun) {
    console.log("MarkItDown Runtime Installer (dry run)");
    console.log(`  - Core version: markitdown ${MARKITDOWN_VERSION} ([all])`);
    console.log(`  - MCP version:  markitdown-mcp ${MARKITDOWN_MCP_VERSION}`);
    console.log(`  - Core SHA256:  ${PYPI_WHEELS.markitdown.sha256}`);
    console.log(`  - MCP SHA256:   ${PYPI_WHEELS.markitdownMcp.sha256}`);
    console.log(`  - Python:       ${pythonExe ?? "NOT FOUND (requires Python >=3.10,<3.15)"}`);
    console.log(`  - Target venv:  ${venvDir}`);
    console.log(`  - Existing MCP: ${existing ?? "not installed"}`);
    console.log(`  - Planned CLI:  ${cliPath}`);
    console.log(`  - Planned MCP:  ${mcpCliPath}`);
    process.exit(0);
  }

  ensureMarkitdownRuntime(mcpRuntimesDir, { force })
    .then(({ mcpCliPath: installedMcp, installed }) => {
      console.log(
        installed
          ? `Installed MarkItDown v${MARKITDOWN_VERSION} / markitdown-mcp v${MARKITDOWN_MCP_VERSION} at: ${installedMcp}`
          : `Using existing MarkItDown v${MARKITDOWN_VERSION} at: ${installedMcp}`
      );
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    });
}
