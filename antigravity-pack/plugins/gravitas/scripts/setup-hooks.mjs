#!/usr/bin/env node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { GRAVITAS_VERSION, getManagedGravitasPaths } from "./install-runtime.mjs";

export function parseHookSetupArgs(argv) {
  let dryRun = false;
  let action = "enable";

  for (const arg of argv) {
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--enable") {
      action = "enable";
    } else if (arg === "--disable") {
      action = "disable";
    } else if (arg === "-h" || arg === "--help") {
      return { help: true, dryRun, action };
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return { help: false, dryRun, action };
}

export function renderGravitasHooksJson(templateText, { venvPython, scriptsDir }) {
  const escapedPython = venvPython.replaceAll("\\", "/");
  const escapedScriptsDir = scriptsDir.replaceAll("\\", "/");
  return templateText
    .replaceAll("{{GRAVITAS_PYTHON}}", escapedPython)
    .replaceAll("{{GRAVITAS_SCRIPTS_DIR}}", escapedScriptsDir);
}

function backupExistingNativeState(pluginDir, backupsRoot, timestamp) {
  const hooksPath = path.join(pluginDir, "hooks.json");
  const rulesDir = path.join(pluginDir, "rules");
  const hasHooks = fs.existsSync(hooksPath);
  const hasRules = fs.existsSync(rulesDir);
  if (!hasHooks && !hasRules) return null;

  const backupDir = path.join(backupsRoot, `gravitas-hooks-${timestamp}`);
  fs.mkdirSync(backupDir, { recursive: true });
  if (hasHooks) {
    fs.copyFileSync(hooksPath, path.join(backupDir, "hooks.json"));
  }
  if (hasRules) {
    fs.cpSync(rulesDir, path.join(backupDir, "rules"), { recursive: true });
  }
  return backupDir;
}

export function applyGravitasHookSetup({
  agyConfigDir = path.join(os.homedir(), ".gemini", "config"),
  action = "enable",
  dryRun = false
} = {}) {
  const pluginDir = path.join(agyConfigDir, "plugins", "gravitas");
  const nativeBundleDir = path.join(pluginDir, "native-bundle");
  const hooksTemplatePath = path.join(nativeBundleDir, "hooks.template.json");
  const sourceRulesDir = path.join(nativeBundleDir, "rules");
  const scriptsDir = path.join(nativeBundleDir, "scripts");
  const targetHooksPath = path.join(pluginDir, "hooks.json");
  const targetRulesDir = path.join(pluginDir, "rules");
  const backupsRoot = path.join(agyConfigDir, "backups");
  const mcpRuntimesDir = path.join(agyConfigDir, "mcp-runtimes");
  const { venvPython } = getManagedGravitasPaths(mcpRuntimesDir);

  if (action === "disable") {
    const plan = {
      action: "disable",
      pluginDir,
      targetHooksPath,
      targetRulesDir,
      hooksActive: fs.existsSync(targetHooksPath),
      rulesActive: fs.existsSync(targetRulesDir),
      dryRun
    };
    if (!dryRun) {
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      plan.backupDir = backupExistingNativeState(pluginDir, backupsRoot, stamp);
      fs.rmSync(targetHooksPath, { force: true });
      fs.rmSync(targetRulesDir, { recursive: true, force: true });
    }
    return plan;
  }

  const runtimeReady = fs.existsSync(venvPython);
  const bundleReady = fs.existsSync(hooksTemplatePath) && fs.existsSync(scriptsDir);

  const plan = {
    action: "enable",
    pluginDir,
    targetHooksPath,
    targetRulesDir,
    venvPython,
    scriptsDir,
    runtimeReady,
    bundleReady,
    dryRun
  };

  if (!dryRun) {
    if (!runtimeReady) {
      throw new Error(
        `Gravitas v${GRAVITAS_VERSION} Python runtime not found at ${venvPython}. Run 'npm run setup:antigravity-pack' first.`
      );
    }
    if (!bundleReady) {
      throw new Error(
        `Gravitas native-bundle assets not found under ${nativeBundleDir}. Run 'npm run setup:antigravity-pack' first.`
      );
    }
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    plan.backupDir = backupExistingNativeState(pluginDir, backupsRoot, stamp);
    const rendered = renderGravitasHooksJson(fs.readFileSync(hooksTemplatePath, "utf8"), {
      venvPython,
      scriptsDir
    });
    // Validate JSON syntax before writing
    JSON.parse(rendered);
    fs.writeFileSync(targetHooksPath, rendered, "utf8");
    if (fs.existsSync(sourceRulesDir)) {
      fs.rmSync(targetRulesDir, { recursive: true, force: true });
      fs.cpSync(sourceRulesDir, targetRulesDir, { recursive: true });
    }
  }

  return plan;
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  try {
    const parsed = parseHookSetupArgs(process.argv.slice(2));
    if (parsed.help) {
      console.log(`GRAVITAS Native Hook Mode Setup (v${GRAVITAS_VERSION})

Usage:
  node antigravity-pack/plugins/gravitas/scripts/setup-hooks.mjs [options]

Options:
  --enable     Activate Antigravity hooks.json + always-on gravitas-invariants rule (default)
  --disable    Back up and remove hooks.json + rules/ (revert to Core Mode)
  --dry-run    Preview planned changes without writing files
  -h, --help   Show this help
`);
      process.exit(0);
    }

    const result = applyGravitasHookSetup(parsed);
    console.log(`GRAVITAS Native Hook Setup (${result.dryRun ? "dry run" : "applied"})`);
    console.log(`  - Action:       ${result.action}`);
    console.log(`  - Hooks target: ${result.targetHooksPath}`);
    console.log(`  - Rules target: ${result.targetRulesDir}`);
    if (result.action === "enable") {
      console.log(`  - Venv Python:  ${result.venvPython} (${result.runtimeReady ? "ready" : "MISSING"})`);
      console.log(`  - Hook scripts: ${result.scriptsDir} (${result.bundleReady ? "ready" : "MISSING"})`);
    }
    if (result.backupDir) {
      console.log(`  - Backup saved: ${result.backupDir}`);
    }
    if (!result.dryRun) {
      console.log("\nRestart Antigravity so the Language Server reloads GRAVITAS hook/rule state.");
    }
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}
