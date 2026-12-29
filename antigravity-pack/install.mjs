#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  AGENT_REACH_VERSION,
  ensureAgentReachRuntime,
  getManagedAgentReachPaths,
  resolveInstalledAgentReachCli
} from "./plugins/agent-reach/scripts/install-runtime.mjs";
import {
  CLAUDE_SEO_VERSION,
  ensureClaudeSeoRuntime,
  getManagedClaudeSeoPaths,
  resolveInstalledClaudeSeoPython
} from "./plugins/claude-seo/scripts/install-runtime.mjs";
import {
  CONDUCTOR_CLI_VERSION,
  ensureConductorCliRuntime,
  getManagedConductorPaths,
  resolveInstalledConductorCli
} from "./plugins/conductor-oss/scripts/install-runtime.mjs";
import {
  CRAFT_ANYTHING_VERSION,
  ensureCraftAnythingRuntime,
  resolveInstalledCraftAnythingCli
} from "./plugins/craft-anything/scripts/install-runtime.mjs";
import {
  EARSHOT_VERSION,
  ensureEarshotRuntime,
  findUvExecutable,
  getManagedEarshotPaths,
  resolveInstalledEarshotCli
} from "./plugins/earshot/scripts/install-runtime.mjs";
import {
  FIRECRAWL_CLI_PACKAGE,
  FIRECRAWL_CLI_VERSION,
  FIRECRAWL_MCP_PACKAGE,
  FIRECRAWL_MCP_VERSION,
  resolveFirecrawlMcpCli
} from "./plugins/firecrawl/scripts/runtime.mjs";
import {
  FLOW_MCP_VERSION,
  ensureFlowMcpRuntime,
  getManagedFlowMcpPaths,
  resolveInstalledFlowMcpCli
} from "./plugins/flow-mcp/scripts/install-runtime.mjs";
import { GEMINI_MCP_PACKAGE, GEMINI_MCP_VERSION } from "./plugins/gemini-mcp/scripts/setup-mcp.mjs";
import {
  GEO_SEO_VERSION,
  ensureGeoSeoRuntime,
  getManagedGeoSeoPaths,
  resolveInstalledGeoSeoPython
} from "./plugins/geo-seo/scripts/install-runtime.mjs";
import {
  GRAVITAS_VERSION,
  ensureGravitasRuntime,
  getManagedGravitasPaths,
  resolveInstalledGravitasCli
} from "./plugins/gravitas/scripts/install-runtime.mjs";
import {
  HEADROOM_VERSION,
  ensureHeadroomRuntime,
  getManagedHeadroomPaths,
  resolveInstalledHeadroomCli
} from "./plugins/headroom/scripts/install-runtime.mjs";
import {
  MARKITDOWN_MCP_VERSION,
  MARKITDOWN_VERSION,
  ensureMarkitdownRuntime,
  getManagedMarkitdownPaths,
  resolveInstalledMarkitdownMcpCli
} from "./plugins/markitdown/scripts/install-runtime.mjs";
import {
  MOTIONSITES_VERSION,
  ensureMotionsitesAssets,
  getManagedMotionsitesPaths,
  hydrateMotionsitesAssets,
  resolveInstalledMotionsitesAssets
} from "./plugins/motionsites-web-builder/scripts/install-runtime.mjs";
import {
  OBSCURA_VERSION,
  ensureObscuraRuntime,
  getManagedObscuraPaths,
  getPlatformAsset as getObscuraPlatformAsset,
  resolveInstalledObscuraCli
} from "./plugins/obscura/scripts/install-runtime.mjs";
import { MUAPI_CLI_PACKAGE, MUAPI_CLI_VERSION } from "./plugins/open-generative-ai/scripts/runtime.mjs";
import {
  REANIMATE_VERSION,
  ensureReanimateRuntime,
  findBunExecutable,
  getManagedReanimatePaths,
  linkReanimateNodeModules,
  resolveInstalledReanimateRuntime
} from "./plugins/reanimate/scripts/install-runtime.mjs";
import { SHADCN_PACKAGE, SHADCN_VERSION } from "./plugins/react-bits/scripts/react_bits.mjs";
import {
  SERENA_VERSION,
  ensureSerenaRuntime,
  getManagedSerenaPaths,
  resolveInstalledSerenaCli
} from "./plugins/serena/scripts/install-runtime.mjs";
import {
  SPEC_KIT_VERSION,
  ensureSpecKitRuntime,
  getManagedSpecKitPaths,
  resolveInstalledSpecKitCli
} from "./plugins/spec-kit/scripts/install-runtime.mjs";
import {
  VIDEO_EDITING_SKILL_VERSION,
  ensureVideoEditingSkillRuntime,
  getManagedVideoEditingSkillPaths,
  resolveInstalledVideoEditingSkillPython
} from "./plugins/video-editing-skill/scripts/install-runtime.mjs";
import {
  VIDEO_USE_VERSION,
  ensureVideoUseRuntime,
  getManagedVideoUsePaths,
  resolveInstalledVideoUsePython
} from "./plugins/video-use/scripts/install-runtime.mjs";

const args = new Set(process.argv.slice(2));
const dryRun = args.has("--dry-run");
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const packPluginsDir = path.join(rootDir, "antigravity-pack", "plugins");
const agyConfigDir = path.join(os.homedir(), ".gemini", "config");
const targetPluginsDir = path.join(agyConfigDir, "plugins");
const mcpRuntimesDir = path.join(agyConfigDir, "mcp-runtimes");

const PLUGIN_NAMES = [
  "rea-security-forensics",
  "architecture-studio",
  "engineering-craft",
  "ecc-core",
  "ecc-languages",
  "ecc-agentic-ai",
  "ecc-ops-business",
  "claude-code-setup",
  "frontend-design",
  "skill-creator",
  "playground",
  "mcp-server-dev",
  "claude-md-management",
  "anthropic-official-extras",
  "claude-mem",
  "headroom",
  "harness2",
  "gravitas",
  "spec-kit",
  "gemini-conductor",
  "conductor-oss",
  "huginn",
  "cli-anything",
  "serena",
  "gemini-mcp",
  "vercel-skills",
  "anydoc",
  "markitdown",
  "firecrawl",
  "agent-reach",
  "academic-writing-skills",
  "humanize-writing",
  "humanize-writing-skill",
  "humanizer",
  "replica-suite",
  "remotion-suite",
  "hyperframes",
  "ghost-editor",
  "video-editing-skill",
  "video-use",
  "ffmpeg-skill",
  "earshot",
  "whisper-captions",
  "yt-dlp-media",
  "higgsfield-studio",
  "flow-mcp",
  "open-generative-ai",
  "claude-shorts",
  "openmontage-studio",
  "lemo-opuscar",
  "craft-anything",
  "unslop",
  "awwwards",
  "motionsites-web-builder",
  "mobbin",
  "ui-ux-pro-max",
  "reanimate",
  "react-bits",
  "geo-seo",
  "claude-seo",
  "obscura",
  "playwright-qa",
  "chrome-devtools-plugin",
  "windows-safe-cleanup",
  "remote-jobs",
  "voltagent-core-dev",
  "voltagent-lang",
  "voltagent-infra",
  "voltagent-qa-sec",
  "voltagent-data-ai",
  "voltagent-dev-exp",
  "voltagent-domains",
  "voltagent-biz",
  "voltagent-meta",
  "voltagent-research"
];

function resolvePythonExecutable() {
  const candidates =
    process.platform === "win32"
      ? [
          { cmd: "python", prefix: [] },
          { cmd: "py", prefix: ["-3"] },
          { cmd: "python3", prefix: [] }
        ]
      : [
          { cmd: "python3", prefix: [] },
          { cmd: "python", prefix: [] }
        ];

  const probeCode = "import sys; print(sys.executable) if sys.version_info >= (3, 10) else sys.exit(1)";

  for (const { cmd, prefix } of candidates) {
    const res = spawnSync(cmd, [...prefix, "-c", probeCode], { encoding: "utf8", shell: false });
    if (res.status === 0) {
      const exe = (res.stdout || "").trim().split(/\r?\n/).pop();
      if (exe && fs.existsSync(exe)) {
        return exe;
      }
    }
  }

  // Fallback: reuse an already-installed uv-managed Python without downloading anything.
  const uvExe = findUvExecutable();
  if (uvExe) {
    const uvRes = spawnSync(uvExe, ["python", "find", "--no-python-downloads", ">=3.10"], {
      encoding: "utf8",
      shell: false
    });
    if (uvRes.status === 0) {
      const candidate = (uvRes.stdout || "").trim().split(/\r?\n/).pop();
      if (candidate && fs.existsSync(candidate)) {
        const verifyRes = spawnSync(candidate, ["-c", probeCode], { encoding: "utf8", shell: false });
        if (verifyRes.status === 0) {
          const exe = (verifyRes.stdout || "").trim().split(/\r?\n/).pop();
          if (exe && fs.existsSync(exe)) {
            return exe;
          }
        }
      }
    }
  }

  return process.platform === "win32" ? "python" : "python3";
}

const pythonExe = resolvePythonExecutable();
const existingCraftAnythingCli = resolveInstalledCraftAnythingCli(mcpRuntimesDir);
const plannedCraftAnythingCli =
  existingCraftAnythingCli ??
  path.join(
    mcpRuntimesDir,
    "craft-anything",
    `v${CRAFT_ANYTHING_VERSION}`,
    process.platform === "win32" ? "craft-anything-cli.exe" : "craft-anything-cli"
  );
const existingSerenaCli = resolveInstalledSerenaCli(mcpRuntimesDir);
const { cliPath: managedSerenaCli, venvDir: managedSerenaVenv } = getManagedSerenaPaths(mcpRuntimesDir);
const plannedSerenaCli = existingSerenaCli ?? managedSerenaCli;
const existingSpecKitCli = resolveInstalledSpecKitCli(mcpRuntimesDir);
const { cliPath: managedSpecKitCli, venvDir: managedSpecKitVenv } = getManagedSpecKitPaths(mcpRuntimesDir);
const plannedSpecKitCli = existingSpecKitCli ?? managedSpecKitCli;
const existingEarshotCli = resolveInstalledEarshotCli(mcpRuntimesDir);
const { cliPath: managedEarshotCli, venvDir: managedEarshotVenv } = getManagedEarshotPaths(mcpRuntimesDir);
const plannedEarshotCli = existingEarshotCli ?? managedEarshotCli;
const existingGravitasCli = resolveInstalledGravitasCli(mcpRuntimesDir);
const { cliPath: managedGravitasCli, venvDir: managedGravitasVenv } = getManagedGravitasPaths(mcpRuntimesDir);
const plannedGravitasCli = existingGravitasCli ?? managedGravitasCli;
const existingHeadroomCli = resolveInstalledHeadroomCli(mcpRuntimesDir);
const { cliPath: managedHeadroomCli, venvDir: managedHeadroomVenv } = getManagedHeadroomPaths(mcpRuntimesDir);
const plannedHeadroomCli = existingHeadroomCli ?? managedHeadroomCli;
const existingMarkitdownMcpCli = resolveInstalledMarkitdownMcpCli(mcpRuntimesDir);
const { mcpCliPath: managedMarkitdownMcpCli, venvDir: managedMarkitdownVenv } =
  getManagedMarkitdownPaths(mcpRuntimesDir);
const plannedMarkitdownMcpCli = existingMarkitdownMcpCli ?? managedMarkitdownMcpCli;
const existingAgentReachCli = resolveInstalledAgentReachCli(mcpRuntimesDir);
const { cliPath: managedAgentReachCli, venvDir: managedAgentReachVenv } =
  getManagedAgentReachPaths(mcpRuntimesDir);
const plannedAgentReachCli = existingAgentReachCli ?? managedAgentReachCli;
const existingConductorCli = resolveInstalledConductorCli(mcpRuntimesDir);
const { cliPath: managedConductorCli, versionDir: managedConductorDir } = getManagedConductorPaths(mcpRuntimesDir);
const plannedConductorCli = existingConductorCli ?? managedConductorCli;
const existingGeoSeoPython = resolveInstalledGeoSeoPython(mcpRuntimesDir);
const { venvPython: managedGeoSeoPython, venvDir: managedGeoSeoVenv } = getManagedGeoSeoPaths(mcpRuntimesDir);
const plannedGeoSeoPython = existingGeoSeoPython ?? managedGeoSeoPython;
const existingClaudeSeoPython = resolveInstalledClaudeSeoPython();
const { venvPython: managedClaudeSeoPython, venvDir: managedClaudeSeoVenv } = getManagedClaudeSeoPaths();
const plannedClaudeSeoPython = existingClaudeSeoPython ?? managedClaudeSeoPython;
const existingReanimateRuntime = resolveInstalledReanimateRuntime(mcpRuntimesDir);
const { runtimeDir: managedReanimateDir } = getManagedReanimatePaths(mcpRuntimesDir);
const bunExe = findBunExecutable();
const existingObscuraCli = resolveInstalledObscuraCli(mcpRuntimesDir);
const { cliPath: managedObscuraCli, versionDir: managedObscuraDir } = getManagedObscuraPaths(mcpRuntimesDir);
const obscuraPlatformAsset = getObscuraPlatformAsset();
const plannedObscuraCli = existingObscuraCli ?? (obscuraPlatformAsset ? managedObscuraCli : null);
const existingMotionsitesAssets = resolveInstalledMotionsitesAssets(mcpRuntimesDir);
const { versionDir: managedMotionsitesDir } = getManagedMotionsitesPaths(mcpRuntimesDir);
const existingVideoEditingSkillPython = resolveInstalledVideoEditingSkillPython(mcpRuntimesDir);
const { venvPython: managedVideoEditingSkillPython, venvDir: managedVideoEditingSkillVenv } =
  getManagedVideoEditingSkillPaths(mcpRuntimesDir);
const plannedVideoEditingSkillPython = existingVideoEditingSkillPython ?? managedVideoEditingSkillPython;
const existingVideoUsePython = resolveInstalledVideoUsePython(mcpRuntimesDir);
const { venvPython: managedVideoUsePython, venvDir: managedVideoUseVenv } = getManagedVideoUsePaths(mcpRuntimesDir);
const plannedVideoUsePython = existingVideoUsePython ?? managedVideoUsePython;
const existingFlowMcpCli = resolveInstalledFlowMcpCli(mcpRuntimesDir);
const { cliPath: managedFlowMcpCli, versionDir: managedFlowMcpDir } = getManagedFlowMcpPaths(mcpRuntimesDir);
const plannedFlowMcpCli = existingFlowMcpCli ?? managedFlowMcpCli;

const planned = [
  `Install @playwright/mcp, chrome-devtools-mcp, skills, @firecrawl/anydoc, ${FIRECRAWL_MCP_PACKAGE}@${FIRECRAWL_MCP_VERSION}, ${FIRECRAWL_CLI_PACKAGE}@${FIRECRAWL_CLI_VERSION}, ${MUAPI_CLI_PACKAGE}@${MUAPI_CLI_VERSION}, ${SHADCN_PACKAGE}@${SHADCN_VERSION} & ${GEMINI_MCP_PACKAGE}@${GEMINI_MCP_VERSION} in ${mcpRuntimesDir}`,
  existingCraftAnythingCli
    ? `Use existing craft-anything-cli: ${existingCraftAnythingCli}`
    : `Download & SHA-256 verify craft-anything v${CRAFT_ANYTHING_VERSION} runtime into ${path.join(mcpRuntimesDir, "craft-anything", `v${CRAFT_ANYTHING_VERSION}`)}`,
  existingSerenaCli
    ? `Use existing serena CLI: ${existingSerenaCli}`
    : `Download & SHA-256 verify serena-agent v${SERENA_VERSION} into isolated Python venv ${managedSerenaVenv}`,
  existingSpecKitCli
    ? `Use existing spec-kit CLI: ${existingSpecKitCli}`
    : `Download & SHA-256 verify specify-cli v${SPEC_KIT_VERSION} into isolated Python venv ${managedSpecKitVenv}`,
  existingEarshotCli
    ? `Use existing earshot CLI: ${existingEarshotCli}`
    : `Download & SHA-256 verify earshot v${EARSHOT_VERSION} ([mcp]) into isolated Python venv ${managedEarshotVenv}`,
  existingGravitasCli
    ? `Use existing gravitas CLI: ${existingGravitasCli}`
    : `Download & SHA-256 verify gravitas v${GRAVITAS_VERSION} into isolated Python venv ${managedGravitasVenv}`,
  existingHeadroomCli
    ? `Use existing headroom CLI: ${existingHeadroomCli}`
    : `Download & SHA-256 verify headroom-ai v${HEADROOM_VERSION} ([mcp]) into isolated Python venv ${managedHeadroomVenv}`,
  existingMarkitdownMcpCli
    ? `Use existing markitdown-mcp CLI: ${existingMarkitdownMcpCli}`
    : `Download & SHA-256 verify markitdown v${MARKITDOWN_VERSION} ([all]) + markitdown-mcp v${MARKITDOWN_MCP_VERSION} into isolated Python venv ${managedMarkitdownVenv}`,
  existingAgentReachCli
    ? `Use existing agent-reach CLI: ${existingAgentReachCli}`
    : `Download & SHA-256 verify agent-reach v${AGENT_REACH_VERSION} GitHub release archive into isolated Python venv ${managedAgentReachVenv}`,
  existingConductorCli
    ? `Use existing conductor-oss CLI: ${existingConductorCli}`
    : `Download & SHA-256 verify conductor-cli v${CONDUCTOR_CLI_VERSION} standalone binary into ${managedConductorDir}`,
  existingGeoSeoPython
    ? `Use existing geo-seo Python venv: ${existingGeoSeoPython}`
    : `Provision geo-seo v${GEO_SEO_VERSION} Python dependencies into isolated venv ${managedGeoSeoVenv}`,
  existingClaudeSeoPython
    ? `Use existing claude-seo Python venv: ${existingClaudeSeoPython}`
    : `Provision claude-seo v${CLAUDE_SEO_VERSION} Python dependencies into isolated venv ${managedClaudeSeoVenv}`,
  existingReanimateRuntime
    ? `Use existing reanimate Bun runtime: ${existingReanimateRuntime}`
    : bunExe
      ? `Provision reanimate v${REANIMATE_VERSION} Bun + Playwright runtime into ${managedReanimateDir}`
      : `Skip reanimate Bun runtime provisioning (Bun >= 1.1 not found; install from https://bun.sh then run install-runtime.mjs)`,
  existingObscuraCli
    ? `Use existing obscura CLI: ${existingObscuraCli}`
    : obscuraPlatformAsset
      ? `Download & SHA-256 verify obscura v${OBSCURA_VERSION} (${obscuraPlatformAsset.file}) into ${managedObscuraDir}`
      : `Skip obscura binary download (no prebuilt v${OBSCURA_VERSION} release for ${process.platform}-${process.arch})`,
  existingMotionsitesAssets
    ? `Use existing motionsites-web-builder local examples & media cache: ${existingMotionsitesAssets.versionDir}`
    : `Download & SHA-256 verify motionsites-web-builder v${MOTIONSITES_VERSION} examples & media shelf into ${managedMotionsitesDir}`,
  existingVideoEditingSkillPython
    ? `Use existing video-editing-skill Python venv: ${existingVideoEditingSkillPython}`
    : `Provision video-editing-skill v${VIDEO_EDITING_SKILL_VERSION} Python dependencies (Pillow) into isolated venv ${managedVideoEditingSkillVenv}`,
  existingVideoUsePython
    ? `Use existing video-use Python venv: ${existingVideoUsePython}`
    : `Provision video-use v${VIDEO_USE_VERSION} Python dependencies (requests, librosa, matplotlib, pillow, numpy) into isolated venv ${managedVideoUseVenv}`,
  existingFlowMcpCli
    ? `Use existing flow-mcp Node runtime: ${existingFlowMcpCli}`
    : `Download, SHA-256 verify & build flow-mcp v${FLOW_MCP_VERSION} into ${managedFlowMcpDir}`,
  ...PLUGIN_NAMES.map((name) => {
    const verb =
      name === "chrome-devtools-plugin" ||
      name === "playwright-qa" ||
      name === "obscura" ||
      name === "ffmpeg-skill" ||
      name === "craft-anything" ||
      name === "serena" ||
      name === "spec-kit" ||
      name === "earshot" ||
      name === "headroom" ||
      name === "markitdown" ||
      name === "firecrawl" ||
      name === "react-bits" ||
      name === "flow-mcp"
        ? "Deploy/wire plugin"
        : "Deploy plugin";
    return `${verb}: ${name} -> ${path.join(targetPluginsDir, name)}`;
  }),
  `Wire ffmpeg-skill local stdio MCP using Python: ${pythonExe}`,
  `Wire craft-anything local stdio MCP: ${plannedCraftAnythingCli} mcp`,
  `Wire serena local stdio MCP (disabled by default — on-demand): ${plannedSerenaCli} start-mcp-server --context=antigravity --open-web-dashboard false`,
  `Wire spec-kit local stdio MCP: ${plannedSpecKitCli} mcp`,
  `Wire earshot local stdio MCP: ${plannedEarshotCli} mcp (EARSHOT_THREADS=3)`,
  `Wire headroom local stdio MCP: ${plannedHeadroomCli} mcp serve (HEADROOM_OFFLINE=1)`,
  `Wire markitdown local stdio MCP: ${plannedMarkitdownMcpCli} (MARKITDOWN_ENABLE_PLUGINS=false)`,
  `Wire firecrawl local stdio MCP: ${resolveFirecrawlMcpCli(mcpRuntimesDir)} (keyless by default; honors FIRECRAWL_API_KEY / FIRECRAWL_API_URL)`,
  `Wire obscura local stdio MCP: ${plannedObscuraCli ? `${plannedObscuraCli} mcp` : "skipped (no binary for this platform)"}`,
  `Provision gravitas CLI runtime: ${plannedGravitasCli} (Native hooks remain opt-in via setup-hooks.mjs)`,
  `Provision conductor-oss CLI runtime: ${plannedConductorCli}`,
  `Provision agent-reach CLI runtime: ${plannedAgentReachCli} (read-only 14-channel CLI)`,
  `Provision geo-seo Python runtime: ${plannedGeoSeoPython}`,
  `Provision claude-seo Python runtime: ${plannedClaudeSeoPython} (Playwright Chromium opt-in via --with-browser)`,
  `Provision video-editing-skill Python runtime: ${plannedVideoEditingSkillPython} (local faster-whisper opt-in via --with-whisper)`,
  `Provision video-use Python runtime: ${plannedVideoUsePython} (optional Manim via --with-manim)`,
  `Provision/link reanimate Bun runtime: ${existingReanimateRuntime ?? (bunExe ? managedReanimateDir : "skipped (Bun not found)")}`,
  "Wire higgsfield-studio Streamable HTTP MCP: https://mcp.higgsfield.ai/mcp",
  "Wire mobbin Streamable HTTP MCP: https://api.mobbin.com/mcp (OAuth on first use)",
  `Wire react-bits local stdio shadcn MCP: ${path.join(mcpRuntimesDir, "node_modules", "shadcn", "dist", "index.js")} mcp`,
  `Wire flow-mcp local stdio MCP: ${plannedFlowMcpCli} (one-time Google sign-in via dist/login.js)`
];

console.log("REA Enhanced Antigravity Pack Installer");
console.log("Planned actions:");
for (const item of planned) {
  console.log(`  - ${item}`);
}

if (dryRun) {
  console.log("\nDry run complete (no files written). Pass without --dry-run to install.");
  process.exit(0);
}

fs.mkdirSync(targetPluginsDir, { recursive: true });
fs.mkdirSync(mcpRuntimesDir, { recursive: true });

const runtimePkgPath = path.join(mcpRuntimesDir, "package.json");
if (!fs.existsSync(runtimePkgPath)) {
  fs.writeFileSync(
    runtimePkgPath,
    JSON.stringify({ name: "agy-mcp-runtimes", private: true, version: "1.0.0" }, null, 2) + "\n",
    "utf8"
  );
}

const npmCmd = process.platform === "win32" ? "npm.cmd" : "npm";
const npmRes = spawnSync(
  npmCmd,
  [
    "install",
    "--no-audit",
    "--no-fund",
    "@playwright/mcp",
    "chrome-devtools-mcp",
    "skills",
    "@firecrawl/anydoc",
    `${FIRECRAWL_MCP_PACKAGE}@${FIRECRAWL_MCP_VERSION}`,
    `${FIRECRAWL_CLI_PACKAGE}@${FIRECRAWL_CLI_VERSION}`,
    `${MUAPI_CLI_PACKAGE}@${MUAPI_CLI_VERSION}`,
    `${SHADCN_PACKAGE}@${SHADCN_VERSION}`,
    `${GEMINI_MCP_PACKAGE}@${GEMINI_MCP_VERSION}`
  ],
  { cwd: mcpRuntimesDir, stdio: "inherit", shell: process.platform === "win32" }
);
if (npmRes.status !== 0) {
  console.error("Failed to install MCP runtimes in", mcpRuntimesDir);
  process.exit(npmRes.status ?? 1);
}

const playwrightCli = path.join(mcpRuntimesDir, "node_modules", "@playwright", "mcp", "cli.js");
const shadcnCli = path.join(mcpRuntimesDir, "node_modules", "shadcn", "dist", "index.js");
const firecrawlMcpCli = resolveFirecrawlMcpCli(mcpRuntimesDir);
const chromeDevtoolsCli = path.join(
  mcpRuntimesDir,
  "node_modules",
  "chrome-devtools-mcp",
  "out",
  "Default",
  "gen",
  "src",
  "bin",
  "chrome-devtools-mcp.js"
);

function isTransientWindowsLockError(err) {
  return Boolean(
    err && (err.code === "EPERM" || err.code === "EBUSY" || err.code === "EPIPE" || err.errno === 32)
  );
}

function syncDirectoryInPlace(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    if (entry.name === "__pycache__") continue;
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      syncDirectoryInPlace(srcPath, destPath);
    } else if (entry.isFile()) {
      const srcBuf = fs.readFileSync(srcPath);
      let same = false;
      if (fs.existsSync(destPath)) {
        try {
          const destBuf = fs.readFileSync(destPath);
          same = srcBuf.equals(destBuf);
        } catch {
          same = false;
        }
      }
      if (!same) {
        fs.writeFileSync(destPath, srcBuf);
      }
    }
  }
}

function syncPluginDirectory(srcDir, destDir) {
  const copyFilter = (source) => path.basename(source) !== "__pycache__";
  try {
    fs.rmSync(destDir, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
    fs.cpSync(srcDir, destDir, { recursive: true, filter: copyFilter });
  } catch (err) {
    if (isTransientWindowsLockError(err)) {
      syncDirectoryInPlace(srcDir, destDir);
    } else {
      throw err;
    }
  }
}

function rewriteMarkdownTokens(rootDirToWalk, replacements) {
  if (!fs.existsSync(rootDirToWalk)) return;
  for (const entry of fs.readdirSync(rootDirToWalk, { withFileTypes: true })) {
    const full = path.join(rootDirToWalk, entry.name);
    if (entry.isDirectory()) {
      rewriteMarkdownTokens(full, replacements);
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      const original = fs.readFileSync(full, "utf8");
      let updated = original;
      for (const [from, to] of replacements) {
        if (updated.includes(from)) {
          updated = updated.replaceAll(from, to);
        }
      }
      if (updated !== original) {
        fs.writeFileSync(full, updated, "utf8");
      }
    }
  }
}

const { cliPath: craftAnythingCli } = await ensureCraftAnythingRuntime(mcpRuntimesDir);
const { cliPath: serenaCli } = await ensureSerenaRuntime(mcpRuntimesDir);
const { cliPath: specKitCli } = await ensureSpecKitRuntime(mcpRuntimesDir);
const { cliPath: earshotCli } = await ensureEarshotRuntime(mcpRuntimesDir);
const { cliPath: headroomCli } = await ensureHeadroomRuntime(mcpRuntimesDir);
const { mcpCliPath: markitdownMcpCli } = await ensureMarkitdownRuntime(mcpRuntimesDir);
await ensureAgentReachRuntime(mcpRuntimesDir);
await ensureGravitasRuntime(mcpRuntimesDir);
await ensureConductorCliRuntime(mcpRuntimesDir);
await ensureGeoSeoRuntime(mcpRuntimesDir);
await ensureClaudeSeoRuntime();
let reanimateNodeModulesDir = null;
if (existingReanimateRuntime || bunExe) {
  const { nodeModulesDir } = await ensureReanimateRuntime(mcpRuntimesDir);
  reanimateNodeModulesDir = nodeModulesDir;
} else {
  console.warn(
    "Skipping reanimate Bun runtime provisioning (Bun >= 1.1 not found on PATH; install from https://bun.sh then run: node antigravity-pack/plugins/reanimate/scripts/install-runtime.mjs)"
  );
}
let obscuraCli = null;
if (existingObscuraCli || obscuraPlatformAsset) {
  const { cliPath } = await ensureObscuraRuntime(mcpRuntimesDir);
  obscuraCli = cliPath;
} else {
  console.warn(
    `Skipping obscura binary download (no prebuilt v${OBSCURA_VERSION} archive for ${process.platform}-${process.arch}; install obscura on PATH then rerun setup)`
  );
}
const motionsitesAssets = await ensureMotionsitesAssets(mcpRuntimesDir);
await ensureVideoEditingSkillRuntime(mcpRuntimesDir);
await ensureVideoUseRuntime(mcpRuntimesDir);
const { cliPath: flowMcpCli } = await ensureFlowMcpRuntime(mcpRuntimesDir);

for (const pluginName of PLUGIN_NAMES) {
  const srcDir = path.join(packPluginsDir, pluginName);
  const destDir = path.join(targetPluginsDir, pluginName);

  // Preserve opt-in user activation files across reinstalls.
  let preservedGeminiMcpConfig = null;
  let preservedGravitasHooks = null;
  let preservedGravitasRules = null;
  let preservedVideoUseEnv = null;
  if (pluginName === "gemini-mcp" && fs.existsSync(path.join(destDir, "mcp_config.json"))) {
    preservedGeminiMcpConfig = fs.readFileSync(path.join(destDir, "mcp_config.json"), "utf8");
  }
  if (pluginName === "gravitas") {
    const hooksPath = path.join(destDir, "hooks.json");
    const rulesPath = path.join(destDir, "rules", "gravitas-invariants.md");
    if (fs.existsSync(hooksPath)) preservedGravitasHooks = fs.readFileSync(hooksPath, "utf8");
    if (fs.existsSync(rulesPath)) preservedGravitasRules = fs.readFileSync(rulesPath, "utf8");
  }
  if (pluginName === "video-use") {
    const envPath = path.join(destDir, "skills", "video-use", ".env");
    if (fs.existsSync(envPath)) preservedVideoUseEnv = fs.readFileSync(envPath, "utf8");
  }

  if (pluginName === "reanimate") {
    const existingLink = path.join(destDir, "skills", "reanimate", "scripts", "node_modules");
    try {
      if (fs.lstatSync(existingLink).isSymbolicLink()) {
        fs.rmSync(existingLink, { recursive: true, force: true, maxRetries: 3, retryDelay: 100 });
      }
    } catch {
      // No existing link.
    }
  }

  syncPluginDirectory(srcDir, destDir);

  if (pluginName === "reanimate" && reanimateNodeModulesDir) {
    linkReanimateNodeModules(destDir, reanimateNodeModulesDir);
  }
  if (pluginName === "motionsites-web-builder" && motionsitesAssets) {
    hydrateMotionsitesAssets(destDir, motionsitesAssets);
  }

  if (preservedGeminiMcpConfig !== null) {
    fs.writeFileSync(path.join(destDir, "mcp_config.json"), preservedGeminiMcpConfig, "utf8");
  }
  if (preservedGravitasHooks !== null) {
    fs.writeFileSync(path.join(destDir, "hooks.json"), preservedGravitasHooks, "utf8");
  }
  if (preservedGravitasRules !== null) {
    fs.mkdirSync(path.join(destDir, "rules"), { recursive: true });
    fs.writeFileSync(path.join(destDir, "rules", "gravitas-invariants.md"), preservedGravitasRules, "utf8");
  }
  if (preservedVideoUseEnv !== null) {
    fs.writeFileSync(path.join(destDir, "skills", "video-use", ".env"), preservedVideoUseEnv, "utf8");
  }

  if (pluginName === "claude-seo") {
    const destForward = destDir.replaceAll("\\", "/");
    const pyCmd = process.platform === "win32" ? "python" : "python3";
    const replacements = [
      ['"${CLAUDE_PLUGIN_ROOT}/scripts/claude-seo"', `${pyCmd} "${destForward}/scripts/runtime.py"`],
      ["${CLAUDE_PLUGIN_ROOT}/scripts/claude-seo", `${pyCmd} "${destForward}/scripts/runtime.py"`],
      ["${CLAUDE_PLUGIN_ROOT}", destForward]
    ];
    rewriteMarkdownTokens(path.join(destDir, "skills"), replacements);
    rewriteMarkdownTokens(path.join(destDir, "agents"), replacements);
    rewriteMarkdownTokens(path.join(destDir, "extensions"), replacements);
  }

  const templatePath = path.join(destDir, "mcp_config.template.json");
  if (fs.existsSync(templatePath)) {
    const rawTemplate = fs.readFileSync(templatePath, "utf8");
    if (rawTemplate.includes("{{OBSCURA_CLI}}") && !obscuraCli) {
      fs.rmSync(templatePath, { force: true });
    } else {
      const ffmpegSkillMcpServer = path.join(destDir, "mcp", "server.py");
      const rendered = rawTemplate
        .replaceAll("{{NODE_EXE}}", process.execPath.replaceAll("\\", "\\\\"))
        .replaceAll("{{PYTHON_EXE}}", pythonExe.replaceAll("\\", "\\\\"))
        .replaceAll("{{PLAYWRIGHT_CLI}}", playwrightCli.replaceAll("\\", "\\\\"))
        .replaceAll("{{CHROME_DEVTOOLS_CLI}}", chromeDevtoolsCli.replaceAll("\\", "\\\\"))
        .replaceAll("{{FFMPEG_SKILL_MCP_SERVER}}", ffmpegSkillMcpServer.replaceAll("\\", "\\\\"))
        .replaceAll("{{CRAFT_ANYTHING_CLI}}", craftAnythingCli.replaceAll("\\", "\\\\"))
        .replaceAll("{{SERENA_CLI}}", serenaCli.replaceAll("\\", "\\\\"))
        .replaceAll("{{SPEC_KIT_CLI}}", specKitCli.replaceAll("\\", "\\\\"))
        .replaceAll("{{EARSHOT_CLI}}", earshotCli.replaceAll("\\", "\\\\"))
        .replaceAll("{{HEADROOM_CLI}}", headroomCli.replaceAll("\\", "\\\\"))
        .replaceAll("{{MARKITDOWN_MCP_CLI}}", markitdownMcpCli.replaceAll("\\", "\\\\"))
        .replaceAll("{{FIRECRAWL_MCP_CLI}}", firecrawlMcpCli.replaceAll("\\", "\\\\"))
        .replaceAll("{{OBSCURA_CLI}}", (obscuraCli ?? "").replaceAll("\\", "\\\\"))
        .replaceAll("{{SHADCN_CLI}}", shadcnCli.replaceAll("\\", "\\\\"))
        .replaceAll("{{FLOW_MCP_CLI}}", flowMcpCli.replaceAll("\\", "\\\\"));
      fs.writeFileSync(path.join(destDir, "mcp_config.json"), rendered, "utf8");
      fs.rmSync(templatePath, { force: true });
    }
  }
}

console.log(`\nSuccessfully installed all ${PLUGIN_NAMES.length} REA Enhanced Antigravity plugins!`);
console.log("On-demand local MCP plugins (ship disabled by default so they use 0 MB RAM until toggled on live):");
console.log("  - Enable any on-demand MCP plugin live: agy plugin enable <name>  (or toggle in Antigravity Plugins Manager)");
console.log(
  "    markitdown | earshot | react-bits | headroom | flow-mcp | spec-kit | firecrawl | playwright-qa | chrome-devtools-plugin | ffmpeg-skill | serena"
);
console.log("Optional opt-in activations:");
console.log("  - Claude-Mem live daemon & hooks:       node antigravity-pack/plugins/claude-mem/scripts/setup-runtime.mjs");
console.log("  - Gemini MCP (needs GEMINI_API_KEY):    node antigravity-pack/plugins/gemini-mcp/scripts/setup-mcp.mjs --enable --preset full");
console.log("  - GRAVITAS Native enforcement hooks:    node antigravity-pack/plugins/gravitas/scripts/setup-hooks.mjs --enable");
console.log("Recommended Marketplace plugins to enable alongside this pack:");
console.log("  - Superpowers (antigravity-plugins-partners/plugin/superpowers)");
console.log("  - Context7    (antigravity-plugins-partners/plugin/context7)");
