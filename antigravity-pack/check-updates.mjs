#!/usr/bin/env node
/**
 * Read-only upstream update checker for the REA Enhanced Antigravity Companion Pack.
 *
 * Reads antigravity-pack/upstream-registry.json and queries upstream GitHub remotes
 * (via `git ls-remote`, avoiding GitHub REST API rate limits), npm registry, and PyPI
 * to report available updates. NEVER modifies plugin files automatically — users must
 * review the report and explicitly approve which plugins to update.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REGISTRY_PATH = path.join(__dirname, "upstream-registry.json");
export const INSTALLER_PATH = path.join(__dirname, "install.mjs");
export const PLUGINS_DIR = path.join(__dirname, "plugins");

const CONCURRENCY = 6;
const TIMEOUT_MS = 15_000;

export function parseSemver(raw) {
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim().replace(/^v/i, "");
  const match = cleaned.match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/);
  if (!match) return null;
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    prerelease: match[4] ?? null,
    raw: raw.trim()
  };
}

export function compareSemver(a, b) {
  const pa = typeof a === "string" ? parseSemver(a) : a;
  const pb = typeof b === "string" ? parseSemver(b) : b;
  if (!pa || !pb) return null;
  if (pa.major !== pb.major) return pa.major - pb.major;
  if (pa.minor !== pb.minor) return pa.minor - pb.minor;
  if (pa.patch !== pb.patch) return pa.patch - pb.patch;
  if (pa.prerelease === pb.prerelease) return 0;
  if (pa.prerelease === null) return 1;
  if (pb.prerelease === null) return -1;
  return pa.prerelease.localeCompare(pb.prerelease);
}

export function extractInstallerPluginNames(installerSource = fs.readFileSync(INSTALLER_PATH, "utf8")) {
  const match = installerSource.match(/const\s+PLUGIN_NAMES\s*=\s*\[([\s\S]*?)\];/);
  if (!match) {
    throw new Error("Could not parse PLUGIN_NAMES from antigravity-pack/install.mjs");
  }
  return [...match[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
}

export function loadAndValidateRegistry() {
  const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, "utf8"));
  const installerPlugins = extractInstallerPluginNames();
  const registryPlugins = registry.plugins.map((entry) => entry.plugin);

  const missingInRegistry = installerPlugins.filter((name) => !registryPlugins.includes(name));
  const extraInRegistry = registryPlugins.filter((name) => !installerPlugins.includes(name));
  const versionMismatches = [];
  const invalidUrls = [];

  for (const entry of registry.plugins) {
    const manifestPath = path.join(PLUGINS_DIR, entry.plugin, "plugin.json");
    if (!fs.existsSync(manifestPath)) {
      versionMismatches.push({ plugin: entry.plugin, registryVersion: entry.version, manifestVersion: null });
      continue;
    }
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
    if (manifest.version !== entry.version) {
      versionMismatches.push({
        plugin: entry.plugin,
        registryVersion: entry.version,
        manifestVersion: manifest.version ?? null
      });
    }
    for (const source of entry.sources ?? []) {
      if (typeof source.url !== "string" || !source.url.startsWith("https://")) {
        invalidUrls.push({ plugin: entry.plugin, url: source.url });
      }
    }
  }

  return {
    registry,
    validation: {
      valid:
        missingInRegistry.length === 0 &&
        extraInRegistry.length === 0 &&
        versionMismatches.length === 0 &&
        invalidUrls.length === 0,
      installerCount: installerPlugins.length,
      registryCount: registryPlugins.length,
      missingInRegistry,
      extraInRegistry,
      versionMismatches,
      invalidUrls
    }
  };
}

function runGitLsRemote(repoUrl) {
  const gitUrl = repoUrl.endsWith(".git") ? repoUrl : `${repoUrl}.git`;
  return new Promise((resolve) => {
    const child = spawn("git", ["ls-remote", "--symref", "--heads", "--tags", gitUrl], {
      env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GCM_INTERACTIVE: "never" },
      stdio: ["ignore", "pipe", "pipe"],
      shell: false
    });
    let stdout = "";
    let stderr = "";
    let settled = false;
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      child.kill();
      resolve({ ok: false, error: `git ls-remote timed out after ${TIMEOUT_MS}ms` });
    }, TIMEOUT_MS);

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString("utf8");
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString("utf8");
    });
    child.on("error", (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ ok: false, error: err.message });
    });
    child.on("close", (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (code !== 0) {
        resolve({ ok: false, error: (stderr || stdout || `git exited ${code}`).trim().split(/\r?\n/)[0] });
        return;
      }
      resolve({ ok: true, data: parseGitLsRemote(stdout) });
    });
  });
}

export function parseGitLsRemote(stdout) {
  let headRef = null;
  const heads = new Map();
  const tags = new Map();

  for (const rawLine of stdout.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith("ref: ")) {
      const m = line.match(/^ref:\s+refs\/heads\/(\S+)\s+HEAD$/);
      if (m) headRef = m[1];
      continue;
    }
    const parts = line.split(/\s+/);
    if (parts.length < 2) continue;
    const [sha, ref] = parts;
    if (ref.startsWith("refs/heads/")) {
      heads.set(ref.slice("refs/heads/".length), sha);
    } else if (ref.startsWith("refs/tags/")) {
      const tagRaw = ref.slice("refs/tags/".length);
      const isPeeled = tagRaw.endsWith("^{}");
      const tagName = isPeeled ? tagRaw.slice(0, -3) : tagRaw;
      if (isPeeled || !tags.has(tagName)) {
        tags.set(tagName, sha);
      }
    }
  }

  const defaultBranch = headRef ?? (heads.has("main") ? "main" : heads.has("master") ? "master" : [...heads.keys()][0] ?? null);
  const headCommit = defaultBranch ? heads.get(defaultBranch) ?? null : null;

  const semverTags = [];
  for (const [name, sha] of tags.entries()) {
    const parsed = parseSemver(name);
    if (parsed && parsed.prerelease === null) {
      semverTags.push({ name, sha, parsed });
    }
  }
  semverTags.sort((a, b) => compareSemver(b.parsed, a.parsed));

  return {
    defaultBranch,
    headCommit,
    latestSemverTag: semverTags[0] ?? null,
    tagCount: tags.size
  };
}

async function fetchNpmLatest(pkgName) {
  const url = `https://registry.npmjs.org/${encodeURIComponent(pkgName).replace("%40", "@")}/latest`;
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { "User-Agent": "rea-antigravity-pack-update-checker/1.0" }
    });
    if (!res.ok) return { ok: false, error: `npm HTTP ${res.status}` };
    const data = await res.json();
    return { ok: true, version: data.version ?? null };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

async function fetchPypiLatest(pkgName) {
  const url = `https://pypi.org/pypi/${encodeURIComponent(pkgName)}/json`;
  try {
    const res = await fetch(url, {
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: { "User-Agent": "rea-antigravity-pack-update-checker/1.0" }
    });
    if (!res.ok) return { ok: false, error: `PyPI HTTP ${res.status}` };
    const data = await res.json();
    return { ok: true, version: data?.info?.version ?? null };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

function shortSha(sha) {
  return typeof sha === "string" && sha.length >= 7 ? sha.slice(0, 7) : sha;
}

function evaluateSource(entry, source, remoteResult) {
  if (source.kind === "local") {
    return {
      kind: "local",
      url: source.url,
      status: "local",
      pinned: entry.version,
      latest: entry.version,
      compareUrl: null
    };
  }

  if (!remoteResult.ok) {
    return {
      kind: source.kind,
      url: source.url,
      package: source.package ?? null,
      status: "error",
      pinned: source.pinnedVersion ?? source.pinnedTag ?? shortSha(source.pinnedCommit) ?? null,
      latest: null,
      error: remoteResult.error,
      compareUrl: null
    };
  }

  if (source.kind === "npm" || source.kind === "pypi") {
    const latest = remoteResult.version;
    const pinned = source.pinnedVersion ?? null;
    if (!pinned) {
      return {
        kind: source.kind,
        package: source.package,
        url: source.url,
        status: "floating",
        pinned: "floating",
        latest,
        compareUrl: source.url
      };
    }
    const cmp = compareSemver(latest, pinned);
    const status = cmp === null ? "unpinned" : cmp > 0 ? "update_available" : "up_to_date";
    return {
      kind: source.kind,
      package: source.package,
      url: source.url,
      status,
      pinned,
      latest,
      compareUrl: status === "update_available" ? source.url : null
    };
  }

  // GitHub source
  const info = remoteResult.data;
  const repoBase = source.url.replace(/\/+$/, "");

  if (source.pinnedCommit && (entry.updateStrategy === "github-head" || !source.pinnedTag)) {
    const matches = Boolean(info.headCommit && info.headCommit.startsWith(source.pinnedCommit));
    const latestTagNote = info.latestSemverTag ? ` (latest tag ${info.latestSemverTag.name})` : "";
    return {
      kind: "github",
      url: source.subpath ? `${repoBase}/tree/${info.defaultBranch ?? "main"}/${source.subpath}` : repoBase,
      status: matches ? "up_to_date" : "update_available",
      pinned: shortSha(source.pinnedCommit),
      latest: `${shortSha(info.headCommit)}${latestTagNote}`,
      compareUrl: matches || !info.headCommit ? null : `${repoBase}/compare/${shortSha(source.pinnedCommit)}...${shortSha(info.headCommit)}`
    };
  }

  if (source.pinnedTag) {
    if (info.latestSemverTag) {
      const cmp = compareSemver(info.latestSemverTag.name, source.pinnedTag);
      if (cmp !== null && cmp < 0) {
        return {
          kind: "github",
          url: repoBase,
          status: "unpinned",
          pinned: source.pinnedTag,
          latest: `HEAD ${shortSha(info.headCommit)} (latest tag ${info.latestSemverTag.name})`,
          compareUrl: `${repoBase}/commits/${info.defaultBranch ?? "main"}`
        };
      }
      const status = cmp === null ? "unpinned" : cmp > 0 ? "update_available" : "up_to_date";
      return {
        kind: "github",
        url: repoBase,
        status,
        pinned: source.pinnedTag,
        latest: info.latestSemverTag.name,
        compareUrl:
          status === "update_available"
            ? `${repoBase}/compare/${encodeURIComponent(source.pinnedTag)}...${encodeURIComponent(info.latestSemverTag.name)}`
            : null
      };
    }
    // Repo does not publish matching semver tags; report HEAD transparently.
    return {
      kind: "github",
      url: repoBase,
      status: "unpinned",
      pinned: source.pinnedTag,
      latest: info.headCommit ? `HEAD ${shortSha(info.headCommit)}` : "unknown",
      compareUrl: `${repoBase}/commits/${info.defaultBranch ?? "main"}`
    };
  }

  // Unpinned branch tracker: check if a semver tag exceeds manifest version, otherwise surface HEAD.
  if (info.latestSemverTag) {
    const cmp = compareSemver(info.latestSemverTag.name, entry.version);
    if (cmp !== null && cmp > 0) {
      return {
        kind: "github",
        url: source.subpath ? `${repoBase}/tree/${info.defaultBranch ?? "main"}/${source.subpath}` : repoBase,
        status: "update_available",
        pinned: `v${entry.version}`,
        latest: info.latestSemverTag.name,
        compareUrl: `${repoBase}/releases`
      };
    }
  }

  return {
    kind: "github",
    url: source.subpath ? `${repoBase}/tree/${info.defaultBranch ?? "main"}/${source.subpath}` : repoBase,
    status: "unpinned",
    pinned: `v${entry.version} (commit unpinned)`,
    latest: info.headCommit
      ? `HEAD ${shortSha(info.headCommit)}${info.latestSemverTag ? ` / ${info.latestSemverTag.name}` : ""}`
      : "unknown",
    compareUrl: source.subpath
      ? `${repoBase}/commits/${info.defaultBranch ?? "main"}/${source.subpath}`
      : `${repoBase}/commits/${info.defaultBranch ?? "main"}`
  };
}

function summarizePluginStatus(sourceResults) {
  if (sourceResults.some((s) => s.status === "update_available")) return "update_available";
  if (sourceResults.some((s) => s.status === "error")) return "error";
  if (sourceResults.every((s) => s.status === "local")) return "local";
  if (sourceResults.some((s) => s.status === "up_to_date")) return "up_to_date";
  if (sourceResults.some((s) => s.status === "floating")) return "floating";
  return "unpinned";
}

async function runPool(items, limit, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;
  async function runNext() {
    while (nextIndex < items.length) {
      const idx = nextIndex++;
      results[idx] = await worker(items[idx], idx);
    }
  }
  const workers = Array.from({ length: Math.min(limit, items.length) }, () => runNext());
  await Promise.all(workers);
  return results;
}

export async function checkUpdates({ pluginFilter = null, offline = false } = {}) {
  const { registry, validation } = loadAndValidateRegistry();
  let entries = registry.plugins;

  if (pluginFilter && pluginFilter.size > 0) {
    entries = entries.filter((e) => pluginFilter.has(e.plugin));
  }

  if (offline) {
    return {
      checkedAt: new Date().toISOString(),
      offline: true,
      policy: registry.policy,
      validation,
      pluginsChecked: entries.length,
      summary: {
        update_available: 0,
        up_to_date: 0,
        unpinned: 0,
        floating: 0,
        local: entries.filter((e) => e.updateStrategy === "local").length,
        error: 0
      },
      results: entries.map((e) => ({
        plugin: e.plugin,
        version: e.version,
        license: e.license,
        status: e.updateStrategy === "local" ? "local" : "offline",
        sources: e.sources
      }))
    };
  }

  // Deduplicate unique upstream queries across plugins (e.g., 4 ecc-* plugins share affaan-m/ecc).
  const queryMap = new Map();
  for (const entry of entries) {
    for (const src of entry.sources) {
      if (src.kind === "local") continue;
      const key = src.kind === "github" ? `github:${src.url}` : `${src.kind}:${src.package}`;
      if (!queryMap.has(key)) {
        queryMap.set(key, { key, kind: src.kind, url: src.url, package: src.package });
      }
    }
  }

  const queries = [...queryMap.values()];
  const fetched = await runPool(queries, CONCURRENCY, async (q) => {
    if (q.kind === "github") return [q.key, await runGitLsRemote(q.url)];
    if (q.kind === "npm") return [q.key, await fetchNpmLatest(q.package)];
    if (q.kind === "pypi") return [q.key, await fetchPypiLatest(q.package)];
    return [q.key, { ok: false, error: `Unknown source kind: ${q.kind}` }];
  });
  const cache = new Map(fetched);

  const summary = {
    update_available: 0,
    up_to_date: 0,
    unpinned: 0,
    floating: 0,
    local: 0,
    error: 0
  };

  const results = entries.map((entry) => {
    const sourceResults = entry.sources.map((src) => {
      if (src.kind === "local") return evaluateSource(entry, src, { ok: true });
      const key = src.kind === "github" ? `github:${src.url}` : `${src.kind}:${src.package}`;
      return evaluateSource(entry, src, cache.get(key));
    });
    const status = summarizePluginStatus(sourceResults);
    summary[status] = (summary[status] ?? 0) + 1;
    return {
      plugin: entry.plugin,
      version: entry.version,
      license: entry.license,
      packaging: entry.packaging,
      status,
      sources: sourceResults
    };
  });

  return {
    checkedAt: new Date().toISOString(),
    offline: false,
    policy: registry.policy,
    validation,
    pluginsChecked: entries.length,
    uniqueUpstreamQueries: queries.length,
    summary,
    results
  };
}

function parseArgs(argv) {
  const opts = { json: false, offline: false, onlyUpdates: false, help: false, plugins: new Set() };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--json") opts.json = true;
    else if (arg === "--offline") opts.offline = true;
    else if (arg === "--only-updates") opts.onlyUpdates = true;
    else if (arg === "--help" || arg === "-h") opts.help = true;
    else if (arg === "--plugin" && argv[i + 1]) {
      for (const name of argv[++i].split(",")) {
        if (name.trim()) opts.plugins.add(name.trim());
      }
    } else if (arg.startsWith("--plugin=")) {
      for (const name of arg.slice("--plugin=".length).split(",")) {
        if (name.trim()) opts.plugins.add(name.trim());
      }
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return opts;
}

function formatTextReport(report, { onlyUpdates = false } = {}) {
  const lines = [];
  lines.push("REA Enhanced Antigravity Pack — Upstream Update Check (Read-Only)");
  lines.push(`Checked: ${report.pluginsChecked} plugins (${report.offline ? "offline validation" : `${report.uniqueUpstreamQueries} unique upstream queries`})`);
  if (!report.validation.valid) {
    lines.push("WARNING: Registry validation issues detected:");
    if (report.validation.missingInRegistry.length) {
      lines.push(`  - Missing in upstream-registry.json: ${report.validation.missingInRegistry.join(", ")}`);
    }
    if (report.validation.extraInRegistry.length) {
      lines.push(`  - Extra in upstream-registry.json:   ${report.validation.extraInRegistry.join(", ")}`);
    }
    if (report.validation.versionMismatches.length) {
      lines.push(`  - Version mismatches: ${JSON.stringify(report.validation.versionMismatches)}`);
    }
    if (report.validation.invalidUrls.length) {
      lines.push(`  - Invalid URLs: ${JSON.stringify(report.validation.invalidUrls)}`);
    }
  }

  if (report.offline) {
    lines.push(`Registry valid: ${report.validation.valid} (${report.validation.registryCount}/${report.validation.installerCount} plugins matched).`);
    return lines.join("\n");
  }

  lines.push(
    `Summary: ${report.summary.update_available} updates available | ${report.summary.up_to_date} up-to-date | ${report.summary.unpinned} unpinned | ${report.summary.floating} floating | ${report.summary.local} local | ${report.summary.error} errors`
  );
  lines.push("");

  const labelMap = {
    update_available: "UPDATE",
    up_to_date: "OK    ",
    unpinned: "CHECK ",
    floating: "FLOAT ",
    local: "LOCAL ",
    error: "ERROR "
  };

  for (const item of report.results) {
    if (onlyUpdates && item.status !== "update_available" && item.status !== "error") continue;
    const primary =
      item.sources.find((s) => s.status === item.status) ??
      item.sources[0];
    const detail =
      primary.status === "error"
        ? `error: ${primary.error}`
        : `${primary.pinned ?? item.version} -> ${primary.latest ?? "unknown"}`;
    const link = primary.compareUrl ?? primary.url;
    lines.push(`[${labelMap[item.status] ?? item.status}] ${item.plugin.padEnd(25)} ${detail.padEnd(34)} ${link}`);
  }

  lines.push("");
  lines.push("No files were modified. Review the upstream links above and explicitly approve which plugins to update.");
  return lines.join("\n");
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectRun) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    if (opts.help) {
      console.log(`Usage: node antigravity-pack/check-updates.mjs [options]

Read-only upstream update checker for all bundled Antigravity plugins.

Options:
  --plugin <name[,name]>  Check only the named plugin(s)
  --only-updates          Print only plugins with available updates or errors
  --offline               Validate registry sync with install.mjs & plugin.json without network
  --json                  Output machine-readable JSON report
  -h, --help              Show this help`);
      process.exit(0);
    }

    const report = await checkUpdates({
      pluginFilter: opts.plugins.size > 0 ? opts.plugins : null,
      offline: opts.offline
    });

    if (opts.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(formatTextReport(report, { onlyUpdates: opts.onlyUpdates }));
    }

    if (!report.validation.valid) {
      process.exit(1);
    }
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  }
}
