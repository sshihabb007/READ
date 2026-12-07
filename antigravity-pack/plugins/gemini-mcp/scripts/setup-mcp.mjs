#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const GEMINI_MCP_VERSION = "0.8.1";
export const GEMINI_MCP_PACKAGE = "@rlabs-inc/gemini-mcp";

export const VALID_PRESETS = new Set(["minimal", "text", "image", "research", "media", "full"]);

export const VALID_TOOL_GROUPS = new Set([
  "query",
  "brainstorm",
  "analyze",
  "summarize",
  "image-gen",
  "image-edit",
  "video-gen",
  "code-exec",
  "search",
  "structured",
  "youtube",
  "document",
  "url-context",
  "cache",
  "speech",
  "token-count",
  "deep-research",
  "image-analyze"
]);

export function resolveGeminiMcpCli(mcpRuntimesDir) {
  return path.join(mcpRuntimesDir, "node_modules", "@rlabs-inc", "gemini-mcp", "dist", "index.js");
}

export function parseSetupArgs(argv) {
  let dryRun = false;
  let action = "enable";
  let preset = "full";
  let enabledTools = null;
  let model = null;
  let outputDir = null;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--enable") {
      action = "enable";
    } else if (arg === "--disable") {
      action = "disable";
    } else if (arg === "--preset") {
      const next = argv[i + 1];
      if (!next || !VALID_PRESETS.has(next)) {
        throw new Error(
          `Invalid --preset value: ${next ?? "(missing)"}. Expected one of: ${[...VALID_PRESETS].join(", ")}`
        );
      }
      preset = next;
      i += 1;
    } else if (arg === "--enabled-tools") {
      const next = argv[i + 1];
      if (!next) {
        throw new Error("Missing value for --enabled-tools (comma-separated tool group IDs)");
      }
      const parsed = next
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const invalid = parsed.filter((g) => !VALID_TOOL_GROUPS.has(g));
      if (parsed.length === 0 || invalid.length > 0) {
        throw new Error(
          `Invalid --enabled-tools group(s): ${invalid.join(", ") || "(empty)"}. Valid groups: ${[...VALID_TOOL_GROUPS].join(", ")}`
        );
      }
      enabledTools = parsed.join(",");
      i += 1;
    } else if (arg === "--model") {
      const next = argv[i + 1];
      if (!next) throw new Error("Missing value for --model");
      model = next;
      i += 1;
    } else if (arg === "--output-dir") {
      const next = argv[i + 1];
      if (!next) throw new Error("Missing value for --output-dir");
      outputDir = path.resolve(next);
      i += 1;
    } else if (arg === "-h" || arg === "--help") {
      return { help: true, dryRun, action, preset, enabledTools, model, outputDir };
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return { help: false, dryRun, action, preset, enabledTools, model, outputDir };
}

export function buildGeminiMcpConfig({
  nodeExe = process.execPath,
  cliPath,
  preset = "full",
  enabledTools = null,
  model = null,
  outputDir = null
}) {
  if (!VALID_PRESETS.has(preset)) {
    throw new Error(`Invalid preset: ${preset}`);
  }
  const env = { GEMINI_TOOL_PRESET: preset, QUIET: "true" };
  if (enabledTools) env.GEMINI_ENABLED_TOOLS = enabledTools;
  if (model) env.GEMINI_MODEL = model;
  if (outputDir) env.GEMINI_OUTPUT_DIR = outputDir;

  return {
    mcpServers: {
      "gemini-mcp": {
        command: nodeExe,
        args: [cliPath],
        env
      }
    }
  };
}

function backupFileIfExists(filePath, backupsRoot, timestamp) {
  if (!fs.existsSync(filePath)) return null;
  const backupDir = path.join(backupsRoot, `gemini-mcp-${timestamp}`);
  fs.mkdirSync(backupDir, { recursive: true });
  const dest = path.join(backupDir, path.basename(filePath));
  fs.copyFileSync(filePath, dest);
  return dest;
}

export function applyGeminiMcpSetup({
  agyConfigDir = path.join(os.homedir(), ".gemini", "config"),
  action = "enable",
  preset = "full",
  enabledTools = null,
  model = null,
  outputDir = null,
  dryRun = false
} = {}) {
  const pluginDir = path.join(agyConfigDir, "plugins", "gemini-mcp");
  const mcpConfigPath = path.join(pluginDir, "mcp_config.json");
  const mcpRuntimesDir = path.join(agyConfigDir, "mcp-runtimes");
  const backupsRoot = path.join(agyConfigDir, "backups");
  const cliPath = resolveGeminiMcpCli(mcpRuntimesDir);
  const runtimeInstalled = fs.existsSync(cliPath);
  const apiKeyPresentInEnv = Boolean(process.env.GEMINI_API_KEY);

  if (action === "disable") {
    const plan = {
      action: "disable",
      mcpConfigPath,
      exists: fs.existsSync(mcpConfigPath),
      dryRun
    };
    if (!dryRun && fs.existsSync(mcpConfigPath)) {
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      plan.backupPath = backupFileIfExists(mcpConfigPath, backupsRoot, stamp);
      fs.rmSync(mcpConfigPath, { force: true });
    }
    return plan;
  }

  const config = buildGeminiMcpConfig({
    nodeExe: process.execPath,
    cliPath,
    preset,
    enabledTools,
    model,
    outputDir
  });

  const plan = {
    action: "enable",
    mcpConfigPath,
    cliPath,
    runtimeInstalled,
    apiKeyPresentInEnv,
    config,
    dryRun
  };

  if (!dryRun) {
    if (!runtimeInstalled) {
      throw new Error(
        `@rlabs-inc/gemini-mcp runtime not found at ${cliPath}. Run 'npm run setup:antigravity-pack' first.`
      );
    }
    fs.mkdirSync(pluginDir, { recursive: true });
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    plan.backupPath = backupFileIfExists(mcpConfigPath, backupsRoot, stamp);
    fs.writeFileSync(mcpConfigPath, JSON.stringify(config, null, 2) + "\n", "utf8");
  }

  return plan;
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  try {
    const parsed = parseSetupArgs(process.argv.slice(2));
    if (parsed.help) {
      console.log(`Gemini MCP Antigravity Setup (@rlabs-inc/gemini-mcp v${GEMINI_MCP_VERSION})

Usage:
  node antigravity-pack/plugins/gemini-mcp/scripts/setup-mcp.mjs [options]

Options:
  --enable                Write ~/.gemini/config/plugins/gemini-mcp/mcp_config.json (default)
  --disable               Back up and remove ~/.gemini/config/plugins/gemini-mcp/mcp_config.json
  --preset <name>         Tool preset: minimal | text | image | research | media | full (default: full)
  --enabled-tools <csv>   Extra/specific tool groups (comma-separated)
  --model <id>            Override GEMINI_MODEL
  --output-dir <path>     Override GEMINI_OUTPUT_DIR for generated images/videos/audio
  --dry-run               Show planned changes without writing files
  -h, --help              Show this help
`);
      process.exit(0);
    }

    const result = applyGeminiMcpSetup(parsed);
    console.log(`Gemini MCP Setup (${result.dryRun ? "dry run" : "applied"})`);
    console.log(`  - Action:           ${result.action}`);
    console.log(`  - Target config:    ${result.mcpConfigPath}`);
    if (result.action === "enable") {
      console.log(`  - Runtime CLI:      ${result.cliPath} (${result.runtimeInstalled ? "installed" : "MISSING"})`);
      console.log(`  - Tool preset:      ${result.config.mcpServers["gemini-mcp"].env.GEMINI_TOOL_PRESET}`);
      console.log(
        `  - GEMINI_API_KEY:   ${result.apiKeyPresentInEnv ? "detected in current shell env" : "NOT SET in current shell env (set in OS User env vars before restarting Antigravity)"}`
      );
    }
    if (result.backupPath) {
      console.log(`  - Backup saved:     ${result.backupPath}`);
    }
    if (!result.dryRun) {
      console.log("\nRestart Antigravity so the Language Server reloads the gemini-mcp configuration.");
    }
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}
