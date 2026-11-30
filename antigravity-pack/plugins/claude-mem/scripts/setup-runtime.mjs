#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const CLAUDE_MEM_VERSION = "17.1.1";

const ALLOWED_SETUP_MODES = new Set(["defer", "browser"]);
const ALLOWED_PROVIDERS = new Set(["claude", "codex", "gemini", "openrouter", "host"]);

export function parseSetupArgs(argv) {
  let dryRun = false;
  let setupMode = "defer";
  let provider = null;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--setup") {
      const next = argv[i + 1];
      if (!next || !ALLOWED_SETUP_MODES.has(next)) {
        throw new Error(`Invalid --setup value: ${next ?? "(missing)"}. Expected: defer | browser`);
      }
      setupMode = next;
      i += 1;
    } else if (arg === "--provider") {
      const next = argv[i + 1];
      if (!next || !ALLOWED_PROVIDERS.has(next)) {
        throw new Error(
          `Invalid --provider value: ${next ?? "(missing)"}. Expected: claude | codex | gemini | openrouter | host`
        );
      }
      provider = next;
      i += 1;
    } else if (arg === "-h" || arg === "--help") {
      return { help: true, dryRun, setupMode, provider };
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return { help: false, dryRun, setupMode, provider };
}

export function buildInstallArgs({ setupMode = "defer", provider = null } = {}) {
  const args = ["-y", `claude-mem@${CLAUDE_MEM_VERSION}`, "install", "--ide", "antigravity"];
  if (provider) {
    args.push("--provider", provider);
  } else {
    args.push("--setup", setupMode);
  }
  return args;
}

export function buildAntigravityHooksArgs() {
  return ["-y", `claude-mem@${CLAUDE_MEM_VERSION}`, "antigravity-cli", "install"];
}

export function backupAntigravityFiles(homeDir = os.homedir(), timestamp = new Date().toISOString().replace(/[:.]/g, "-")) {
  const targets = [
    path.join(homeDir, ".gemini", "config", "mcp_config.json"),
    path.join(homeDir, ".gemini", "antigravity", "mcp_config.json"),
    path.join(homeDir, ".gemini", "config", "hooks.json"),
    path.join(homeDir, ".gemini", "GEMINI.md"),
    path.join(homeDir, ".agents", "rules", "claude-mem-context.md")
  ];
  const existing = targets.filter((p) => fs.existsSync(p));
  if (existing.length === 0) {
    return { backupDir: null, copied: [] };
  }
  const backupDir = path.join(homeDir, ".gemini", "config", "backups", `claude-mem-${timestamp}`);
  fs.mkdirSync(backupDir, { recursive: true });
  const copied = [];
  for (const src of existing) {
    const rel = path.relative(homeDir, src);
    const dest = path.join(backupDir, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
    copied.push({ src, dest });
  }
  return { backupDir, copied };
}

function resolveNpxInvocation(npxArgs) {
  const bundledNpxCli = path.join(
    path.dirname(process.execPath),
    "node_modules",
    "npm",
    "bin",
    "npx-cli.js"
  );
  if (fs.existsSync(bundledNpxCli)) {
    return { command: process.execPath, args: [bundledNpxCli, ...npxArgs], shell: false };
  }
  if (process.platform === "win32") {
    return {
      command: process.env.ComSpec || "cmd.exe",
      args: ["/d", "/s", "/c", "npx.cmd", ...npxArgs],
      shell: false
    };
  }
  return { command: "npx", args: npxArgs, shell: false };
}

function main() {
  const opts = parseSetupArgs(process.argv.slice(2));
  if (opts.help) {
    console.log("Usage: node setup-runtime.mjs [--dry-run] [--setup defer|browser] [--provider claude|codex|gemini|openrouter|host]");
    return;
  }

  const installArgs = buildInstallArgs(opts);
  const hooksArgs = buildAntigravityHooksArgs();
  const homeDir = os.homedir();
  const backupTargets = [
    path.join(homeDir, ".gemini", "config", "mcp_config.json"),
    path.join(homeDir, ".gemini", "antigravity", "mcp_config.json"),
    path.join(homeDir, ".gemini", "config", "hooks.json"),
    path.join(homeDir, ".gemini", "GEMINI.md"),
    path.join(homeDir, ".agents", "rules", "claude-mem-context.md")
  ].filter((p) => fs.existsSync(p));

  console.log(`Claude-Mem v${CLAUDE_MEM_VERSION} Antigravity Runtime Setup`);
  console.log("Planned actions:");
  if (backupTargets.length > 0) {
    console.log(`  - Back up ${backupTargets.length} existing Antigravity/Gemini config file(s) into ~/.gemini/config/backups/`);
  }
  console.log(`  - Run upstream installer: npx ${installArgs.join(" ")}`);
  console.log(`  - Wire Antigravity hooks & MCP: npx ${hooksArgs.join(" ")}`);
  console.log("  - Upstream installer provisions Bun/uv if missing, installs claude-mem plugin cache, registers Antigravity hooks + MCP, and starts worker (http://localhost:37777)");

  if (opts.dryRun) {
    console.log("\nDry run complete (no files written). Re-run without --dry-run to install.");
    return;
  }

  const { backupDir, copied } = backupAntigravityFiles(homeDir);
  if (backupDir) {
    console.log(`Backed up ${copied.length} file(s) to: ${backupDir}`);
  }

  for (const stepArgs of [installArgs, hooksArgs]) {
    const invocation = resolveNpxInvocation(stepArgs);
    const res = spawnSync(invocation.command, invocation.args, {
      stdio: "inherit",
      shell: invocation.shell
    });
    if (res.error) {
      console.error("Failed to launch claude-mem installer:", res.error.message);
      process.exit(1);
    }
    if (res.status !== 0) {
      process.exit(res.status ?? 1);
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
