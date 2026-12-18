#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const FLOW_MCP_VERSION = "0.1.0";
export const FLOW_MCP_COMMIT = "d8bace39a2102fa171bcba3b36008f067ee4829b";
export const FLOW_MCP_ARCHIVE_URL = `https://github.com/GTAI-1/flow-mcp/archive/${FLOW_MCP_COMMIT}.tar.gz`;
export const FLOW_MCP_ARCHIVE_SHA256 =
  "d1cfcd021f0ee4f2c7a87c7f05d64ce1893678bd835eb3a9a6bbb845ebc4154e";

export function getManagedFlowMcpPaths(mcpRuntimesDir) {
  const versionDir = path.join(mcpRuntimesDir, "flow-mcp", `v${FLOW_MCP_VERSION}`);
  const cliPath = path.join(versionDir, "dist", "index.js");
  const loginPath = path.join(versionDir, "dist", "login.js");
  const studioPath = path.join(versionDir, "dist", "studio.js");
  const markerPath = path.join(versionDir, ".installed.json");
  return { versionDir, cliPath, loginPath, studioPath, markerPath };
}

export function resolveInstalledFlowMcpCli(mcpRuntimesDir) {
  const { cliPath, markerPath } = getManagedFlowMcpPaths(mcpRuntimesDir);
  if (fs.existsSync(cliPath) && fs.existsSync(markerPath)) {
    try {
      const marker = JSON.parse(fs.readFileSync(markerPath, "utf8"));
      if (marker.commit === FLOW_MCP_COMMIT) return cliPath;
    } catch {
      return null;
    }
  }
  return null;
}

function sha256File(filePath) {
  const hash = crypto.createHash("sha256");
  hash.update(fs.readFileSync(filePath));
  return hash.digest("hex");
}

function runChecked(command, args, cwd, label) {
  const res = spawnSync(command, args, {
    cwd,
    stdio: "inherit",
    shell: process.platform === "win32" && /\.(cmd|bat)$/i.test(command)
  });
  if (res.error) throw new Error(`${label} failed to launch (${command}): ${res.error.message}`);
  if (res.status !== 0) throw new Error(`${label} exited with code ${res.status ?? 1}`);
}

async function downloadAndVerifyArchive(destArchivePath) {
  const res = await fetch(FLOW_MCP_ARCHIVE_URL, {
    headers: { "User-Agent": "rea-antigravity-pack-installer" }
  });
  if (!res.ok) {
    throw new Error(`Failed to download flow-mcp archive (${res.status}): ${FLOW_MCP_ARCHIVE_URL}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(destArchivePath, buf);
  const actualSha = sha256File(destArchivePath);
  if (actualSha !== FLOW_MCP_ARCHIVE_SHA256) {
    fs.rmSync(destArchivePath, { force: true });
    throw new Error(
      `SHA-256 mismatch for flow-mcp archive: expected ${FLOW_MCP_ARCHIVE_SHA256}, got ${actualSha}`
    );
  }
}

export async function ensureFlowMcpRuntime(mcpRuntimesDir, { force = false } = {}) {
  if (!force) {
    const existing = resolveInstalledFlowMcpCli(mcpRuntimesDir);
    if (existing) {
      return { cliPath: existing, installed: false };
    }
  }

  const nodeMajor = Number(process.versions.node.split(".")[0]);
  if (!Number.isFinite(nodeMajor) || nodeMajor < 22) {
    throw new Error(`flow-mcp v${FLOW_MCP_VERSION} requires Node.js >= 22 (current: ${process.versions.node}).`);
  }

  const { versionDir, cliPath, markerPath } = getManagedFlowMcpPaths(mcpRuntimesDir);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "rea-flow-mcp-"));
  const archivePath = path.join(tmpDir, `flow-mcp-${FLOW_MCP_COMMIT}.tar.gz`);

  try {
    console.log(`Downloading & SHA-256 verifying flow-mcp v${FLOW_MCP_VERSION} (${FLOW_MCP_COMMIT.slice(0, 8)})...`);
    await downloadAndVerifyArchive(archivePath);

    const tarExe = process.platform === "win32" ? "tar.exe" : "tar";
    const extractRes = spawnSync(tarExe, ["-xzf", archivePath, "-C", tmpDir], {
      encoding: "utf8",
      shell: false
    });
    if (extractRes.status !== 0) {
      throw new Error(`Failed to extract flow-mcp archive: ${extractRes.stderr || extractRes.stdout}`);
    }

    const extractedRoot = path.join(tmpDir, `flow-mcp-${FLOW_MCP_COMMIT}`);
    if (!fs.existsSync(path.join(extractedRoot, "package.json"))) {
      throw new Error(`Extracted flow-mcp archive missing package.json at ${extractedRoot}`);
    }

    fs.rmSync(versionDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    fs.mkdirSync(path.dirname(versionDir), { recursive: true });
    fs.cpSync(extractedRoot, versionDir, { recursive: true });

    const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
    runChecked(npmCmd, ["ci", "--no-audit", "--no-fund"], versionDir, "Install flow-mcp npm dependencies");
    runChecked(npmCmd, ["run", "build"], versionDir, "Build flow-mcp TypeScript runtime");

    if (!fs.existsSync(cliPath)) {
      throw new Error(`Expected built flow-mcp server at ${cliPath} after build.`);
    }

    fs.writeFileSync(
      markerPath,
      JSON.stringify(
        {
          version: FLOW_MCP_VERSION,
          commit: FLOW_MCP_COMMIT,
          sha256: FLOW_MCP_ARCHIVE_SHA256,
          installedAt: new Date().toISOString()
        },
        null,
        2
      ) + "\n",
      "utf8"
    );

    return { cliPath, installed: true };
  } catch (err) {
    if (fs.existsSync(versionDir)) {
      fs.rmSync(versionDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    }
    throw err;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  const cliArgs = new Set(process.argv.slice(2));
  const dryRun = cliArgs.has("--dry-run");
  const force = cliArgs.has("--force");
  const mcpRuntimesDir = path.join(os.homedir(), ".gemini", "config", "mcp-runtimes");
  const existing = resolveInstalledFlowMcpCli(mcpRuntimesDir);
  const { versionDir, cliPath, loginPath, studioPath } = getManagedFlowMcpPaths(mcpRuntimesDir);

  if (dryRun) {
    console.log("Flow MCP Runtime Installer (dry run)");
    console.log(`  - Version:       flow-mcp ${FLOW_MCP_VERSION} (${FLOW_MCP_COMMIT.slice(0, 12)})`);
    console.log(`  - Archive:       ${FLOW_MCP_ARCHIVE_URL}`);
    console.log(`  - SHA-256:       ${FLOW_MCP_ARCHIVE_SHA256}`);
    console.log(`  - Target dir:    ${versionDir}`);
    console.log(`  - Existing CLI:  ${existing ?? "not installed"}`);
    console.log(`  - Planned CLI:   ${cliPath}`);
    console.log(`  - Login helper:  ${loginPath}`);
    console.log(`  - Studio helper: ${studioPath}`);
    process.exit(0);
  }

  ensureFlowMcpRuntime(mcpRuntimesDir, { force })
    .then(({ cliPath: installedCli, installed }) => {
      console.log(
        installed
          ? `Installed flow-mcp v${FLOW_MCP_VERSION} runtime at: ${installedCli}`
          : `Using existing flow-mcp v${FLOW_MCP_VERSION} runtime at: ${installedCli}`
      );
    })
    .catch((err) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(1);
    });
}
