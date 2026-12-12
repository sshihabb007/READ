#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const HEADROOM_VERSION = "0.45.0";
export const HEADROOM_MCP_EXTRA_DEPS = [
  "mcp>=2.2.0,<3.0.0",
  "httpx>=0.24.0",
  "starlette>=0.27.0",
  "uvicorn>=0.23.0,<1.0"
];

export const PYPI_WHEELS = {
  "win32-x64": {
    filename: `headroom_ai-${HEADROOM_VERSION}-cp310-abi3-win_amd64.whl`,
    url: "https://files.pythonhosted.org/packages/46/c1/7f37945c519f6d6663f9e93f490416473f31fb089f04a78b3619548b009d/headroom_ai-0.45.0-cp310-abi3-win_amd64.whl",
    sha256: "9ddcf12e6a70c73525783a7db31b7261a612215e47dcedec2e94d72260aa2648"
  },
  "darwin-arm64": {
    filename: `headroom_ai-${HEADROOM_VERSION}-cp310-abi3-macosx_11_0_arm64.whl`,
    url: "https://files.pythonhosted.org/packages/f5/38/1530981783c165d4350a5aee0556662ea6459d8edebbc64466acb26f7861/headroom_ai-0.45.0-cp310-abi3-macosx_11_0_arm64.whl",
    sha256: "3b7f9ee266039ab5a8b10c5da5868f9b640f1f949d34005dc26362be526a5165"
  },
  "darwin-x64": {
    filename: `headroom_ai-${HEADROOM_VERSION}-cp310-abi3-macosx_10_12_x86_64.whl`,
    url: "https://files.pythonhosted.org/packages/30/81/47813dbd1591c3fc72dd430a293adbc1c913b198849b27eba2bb361d94fe/headroom_ai-0.45.0-cp310-abi3-macosx_10_12_x86_64.whl",
    sha256: "8a7d039f3f99664b9f8518e1dcb966363d67c75e33a8f28e08c8f2ebc50f2f19"
  },
  "linux-x64": {
    filename: `headroom_ai-${HEADROOM_VERSION}-cp310-abi3-manylinux_2_28_x86_64.whl`,
    url: "https://files.pythonhosted.org/packages/26/bc/aee4580f537985e7b9fa03b5ef2300f9e03828455c457e660911c25e2d6e/headroom_ai-0.45.0-cp310-abi3-manylinux_2_28_x86_64.whl",
    sha256: "75c386fb9d9124ea9259a61567ffa46128759f2695691459c6e7d751f9d4c2ca"
  },
  "linux-arm64": {
    filename: `headroom_ai-${HEADROOM_VERSION}-cp310-abi3-manylinux_2_28_aarch64.whl`,
    url: "https://files.pythonhosted.org/packages/15/8b/8ee31bb6164670f91734b6580422bf2fb5e50517df9494c383afa6a3e459/headroom_ai-0.45.0-cp310-abi3-manylinux_2_28_aarch64.whl",
    sha256: "61bf883957bcd81d3f0ca08f2e0d1af6828fd710ec7dad2a07efe7998b7eb17b"
  }
};

export function getPlatformWheel(platform = process.platform, arch = process.arch) {
  return PYPI_WHEELS[`${platform}-${arch}`] ?? null;
}

export function getManagedHeadroomPaths(mcpRuntimesDir) {
  const venvDir = path.join(mcpRuntimesDir, "headroom", `v${HEADROOM_VERSION}`);
  const binDir = process.platform === "win32" ? path.join(venvDir, "Scripts") : path.join(venvDir, "bin");
  const cliPath = path.join(binDir, process.platform === "win32" ? "headroom.exe" : "headroom");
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

export function resolveInstalledHeadroomCli(mcpRuntimesDir) {
  const { cliPath } = getManagedHeadroomPaths(mcpRuntimesDir);
  if (fs.existsSync(cliPath)) return cliPath;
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

export async function ensureHeadroomRuntime(mcpRuntimesDir, { force = false } = {}) {
  const { venvDir, cliPath, venvPython } = getManagedHeadroomPaths(mcpRuntimesDir);

  if (!force && fs.existsSync(cliPath)) {
    return { cliPath, installed: false };
  }

  const pythonExe = resolveCompatiblePython();
  if (!pythonExe) {
    throw new Error(
      `Headroom v${HEADROOM_VERSION} requires Python >=3.11 to create its isolated runtime venv.`
    );
  }

  const wheel = getPlatformWheel();
  if (!wheel) {
    throw new Error(
      `No pinned prebuilt wheel for headroom-ai v${HEADROOM_VERSION} on ${process.platform}-${process.arch}.`
    );
  }

  fs.mkdirSync(path.dirname(venvDir), { recursive: true });
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "rea-headroom-"));
  const wheelPath = path.join(tempDir, wheel.filename);

  try {
    console.log(`Downloading Headroom v${HEADROOM_VERSION} (${wheel.filename})...`);
    const response = await fetch(wheel.url, {
      redirect: "follow",
      headers: { "User-Agent": "rea-antigravity-pack/1.0" }
    });
    if (!response.ok) {
      throw new Error(`Failed to download ${wheel.url}: HTTP ${response.status} ${response.statusText}`);
    }
    const bytes = Buffer.from(await response.arrayBuffer());
    fs.writeFileSync(wheelPath, bytes);

    const actualSha = sha256File(wheelPath);
    if (actualSha !== wheel.sha256) {
      throw new Error(
        `SHA-256 mismatch for ${wheel.filename}: expected ${wheel.sha256}, got ${actualSha}`
      );
    }

    if (fs.existsSync(venvDir)) {
      fs.rmSync(venvDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    }

    console.log(`Creating isolated Python venv for Headroom v${HEADROOM_VERSION} at ${venvDir}...`);
    runChecked(pythonExe, ["-m", "venv", venvDir], "Create Headroom venv");

    const uvExe = findOnPath(process.platform === "win32" ? "uv.exe" : "uv");
    if (uvExe) {
      runChecked(
        uvExe,
        ["pip", "install", "--python", venvPython, wheelPath, ...HEADROOM_MCP_EXTRA_DEPS],
        "Install Headroom with uv"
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
          wheelPath,
          ...HEADROOM_MCP_EXTRA_DEPS
        ],
        "Install Headroom with pip"
      );
    }

    if (!fs.existsSync(cliPath)) {
      throw new Error(`Expected Headroom executable at ${cliPath} after install, but it was not found.`);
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
  const existing = resolveInstalledHeadroomCli(mcpRuntimesDir);
  const { cliPath, venvDir } = getManagedHeadroomPaths(mcpRuntimesDir);
  const pythonExe = resolveCompatiblePython();
  const wheel = getPlatformWheel();

  if (dryRun) {
    console.log("Headroom Runtime Installer (dry run)");
    console.log(`  - Version:      headroom-ai ${HEADROOM_VERSION} (+ [mcp])`);
    console.log(`  - Platform:     ${process.platform}-${process.arch}`);
    console.log(`  - Wheel:        ${wheel ? wheel.filename : "UNSUPPORTED PLATFORM"}`);
    console.log(`  - Wheel SHA256: ${wheel ? wheel.sha256 : "n/a"}`);
    console.log(`  - Python:       ${pythonExe ?? "NOT FOUND (requires Python >=3.11)"}`);
    console.log(`  - Target venv:  ${venvDir}`);
    console.log(`  - Existing CLI: ${existing ?? "not installed"}`);
    console.log(`  - Planned CLI:  ${cliPath}`);
    process.exit(0);
  }

  ensureHeadroomRuntime(mcpRuntimesDir, { force })
    .then(({ cliPath: installedCli, installed }) => {
      console.log(
        installed
          ? `Installed Headroom v${HEADROOM_VERSION} at: ${installedCli}`
          : `Using existing Headroom v${HEADROOM_VERSION} at: ${installedCli}`
      );
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    });
}
