#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const HARNESS2_REPO_URL = "https://github.com/google-research/harness2.git";
export const HARNESS2_VERSION = "0.1.0";

export function parseArgs(argv) {
  let dryRun = false;
  let targetDir = path.join(os.homedir(), "harness2");
  let withRender = true;
  let runDemo = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--dir") {
      const next = argv[i + 1];
      if (!next || next.startsWith("-")) {
        throw new Error("--dir requires a target directory path");
      }
      targetDir = path.resolve(next);
      i += 1;
    } else if (arg === "--no-render") {
      withRender = false;
    } else if (arg === "--run-demo") {
      runDemo = true;
    } else if (arg === "-h" || arg === "--help") {
      return { help: true, dryRun, targetDir, withRender, runDemo };
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return { help: false, dryRun, targetDir, withRender, runDemo };
}

export function resolveUvCommand(homeDir = os.homedir()) {
  const candidates =
    process.platform === "win32"
      ? [path.join(homeDir, ".local", "bin", "uv.exe"), "uv"]
      : [path.join(homeDir, ".local", "bin", "uv"), "uv"];
  for (const candidate of candidates) {
    if (path.isAbsolute(candidate) && fs.existsSync(candidate)) {
      return candidate;
    }
    const probe = spawnSync(candidate, ["--version"], { encoding: "utf8", shell: false });
    if (probe.status === 0) return candidate;
  }
  return null;
}

export function buildInstallSteps({ targetDir, withRender = true, runDemo = false }) {
  const venvDir = path.join(targetDir, ".venv");
  const venvPython =
    process.platform === "win32"
      ? path.join(venvDir, "Scripts", "python.exe")
      : path.join(venvDir, "bin", "python");
  const demoBin =
    process.platform === "win32"
      ? path.join(venvDir, "Scripts", "harness2-demo.exe")
      : path.join(venvDir, "bin", "harness2-demo");
  const editableTarget = withRender ? ".[render]" : ".";

  return {
    venvDir,
    venvPython,
    demoBin,
    editableTarget,
    runDemo
  };
}

function runChecked(command, args, options = {}) {
  const res = spawnSync(command, args, { stdio: "inherit", shell: false, ...options });
  if (res.error) {
    throw new Error(`Failed to execute ${command}: ${res.error.message}`);
  }
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log(
      "Usage: node setup-harness2.mjs [--dry-run] [--dir <path>] [--no-render] [--run-demo]"
    );
    return;
  }

  const uvCmd = resolveUvCommand();
  const plan = buildInstallSteps(opts);
  const exists = fs.existsSync(path.join(opts.targetDir, ".git"));

  console.log(`Harness² v${HARNESS2_VERSION} Local Workspace Setup`);
  console.log("Planned actions:");
  if (exists) {
    console.log(`  - Update existing git clone in ${opts.targetDir} (git pull --ff-only)`);
  } else {
    console.log(`  - Clone ${HARNESS2_REPO_URL} -> ${opts.targetDir}`);
  }
  console.log(`  - Create Python 3.12 virtualenv via uv (${uvCmd ?? "uv — not found on PATH"}) -> ${plan.venvDir}`);
  console.log(`  - Install editable package: uv pip install --python ${plan.venvPython} -e "${plan.editableTarget}"`);
  if (opts.runDemo) {
    console.log(`  - Run deterministic demo: ${plan.demoBin} --output ${path.join(opts.targetDir, "runs", "demo")} --k 2`);
  }
  if (process.platform === "win32") {
    console.log(
      "  - Note: Full model-backed Harness² benchmarks target Linux/WSL (POSIX); use WSL2 for JobBench/LAB/WorkBuddy-Bench."
    );
  }

  if (opts.dryRun) {
    console.log("\nDry run complete (no files written). Pass without --dry-run to install.");
    return;
  }

  if (!uvCmd) {
    console.error("uv is required to provision Python 3.12 and install harness2. Install uv from https://docs.astral.sh/uv/");
    process.exit(1);
  }

  if (exists) {
    runChecked("git", ["-C", opts.targetDir, "pull", "--ff-only"]);
  } else {
    fs.mkdirSync(path.dirname(opts.targetDir), { recursive: true });
    runChecked("git", ["clone", "--depth", "1", HARNESS2_REPO_URL, opts.targetDir]);
  }

  runChecked(uvCmd, ["venv", "--python", "3.12", plan.venvDir], { cwd: opts.targetDir });
  runChecked(uvCmd, ["pip", "install", "--python", plan.venvPython, "-e", plan.editableTarget], {
    cwd: opts.targetDir
  });

  if (opts.runDemo) {
    runChecked(plan.demoBin, ["--output", path.join(opts.targetDir, "runs", "demo"), "--k", "2"], {
      cwd: opts.targetDir
    });
  }

  console.log(`\nHarness² ready in ${opts.targetDir}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
