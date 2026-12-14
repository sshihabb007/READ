#!/usr/bin/env node
/**
 * React Bits metadata catalog, project flavor detector, and registry setup CLI.
 *
 * Indexes public catalog metadata from DavidHDev/react-bits without bundling or
 * redistributing any React Bits component source code or Sound Lab audio/code.
 * Components and sounds are always installed directly from https://reactbits.dev/r/.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const PLUGIN_ROOT = path.resolve(__dirname, "..");
export const CATALOG_PATH = path.join(PLUGIN_ROOT, "data", "catalog.json");
export const REACT_BITS_REGISTRY_KEY = "@react-bits";
export const REACT_BITS_REGISTRY_URL = "https://reactbits.dev/r/{name}.json";
export const SHADCN_PACKAGE = "shadcn";
export const SHADCN_VERSION = "4.24.1";

const COMMON_ANIMATION_DEPS = [
  "gsap",
  "@gsap/react",
  "motion",
  "framer-motion",
  "three",
  "@react-three/fiber",
  "@react-three/drei",
  "ogl",
  "matter-js",
  "lucide-react",
  "tailwindcss",
  "@tailwindcss/vite",
  "@tailwindcss/postcss"
];

export function loadCatalog(catalogPath = CATALOG_PATH) {
  return JSON.parse(fs.readFileSync(catalogPath, "utf8"));
}

function normalizeToken(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function tokenize(value) {
  return String(value || "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

export function normalizeCategory(raw) {
  if (!raw) return null;
  const norm = normalizeToken(raw);
  const map = {
    textanimations: "TextAnimations",
    text: "TextAnimations",
    animations: "Animations",
    animation: "Animations",
    components: "Components",
    component: "Components",
    micro: "Micro",
    microinteractions: "Micro",
    backgrounds: "Backgrounds",
    background: "Backgrounds",
    bg: "Backgrounds",
    sounds: "Sounds",
    sound: "Sounds",
    soundlab: "Sounds"
  };
  return map[norm] ?? raw;
}

export function searchCatalog(catalog, query, options = {}) {
  const category = normalizeCategory(options.category);
  const depFilter = options.dep ? String(options.dep).toLowerCase() : null;
  const includeSounds = Boolean(options.includeSounds || category === "Sounds");
  const limit = Number.isFinite(options.limit) && options.limit > 0 ? options.limit : 20;

  const qNorm = normalizeToken(query);
  const qTokens = tokenize(query);

  const scoreItem = (fields) => {
    if (!qNorm && qTokens.length === 0) return 1;
    const nameNorm = normalizeToken(fields.name);
    const haystack = [fields.name, fields.category || "", fields.description || "", ...(fields.tags || []), ...(fields.dependencies || [])]
      .join(" ")
      .toLowerCase();

    let score = 0;
    if (nameNorm === qNorm) score += 100;
    else if (nameNorm.startsWith(qNorm)) score += 60;
    else if (nameNorm.includes(qNorm)) score += 40;

    let matchedTokens = 0;
    for (const tok of qTokens) {
      if (nameNorm.includes(tok)) {
        score += 20;
        matchedTokens++;
      } else if (haystack.includes(tok)) {
        score += 10;
        matchedTokens++;
      }
    }
    if (qTokens.length > 0 && matchedTokens === 0) return 0;
    if (qTokens.length > 1 && matchedTokens === qTokens.length) score += 15;
    return score;
  };

  const results = [];
  if (category !== "Sounds") {
    for (const comp of catalog.components) {
      if (category && comp.category !== category) continue;
      if (depFilter && !(comp.dependencies || []).some((d) => d.toLowerCase().includes(depFilter))) continue;
      const score = scoreItem(comp);
      if (score > 0) {
        results.push({ kind: "component", score, ...comp });
      }
    }
  }

  if (includeSounds) {
    for (const sound of catalog.sounds || []) {
      if (depFilter) continue;
      const score = scoreItem({ ...sound, category: "Sounds" });
      if (score > 0) {
        results.push({ kind: "sound", category: "Sounds", score, ...sound });
      }
    }
  }

  results.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  return results.slice(0, limit);
}

export function findCatalogItem(catalog, rawName) {
  const norm = normalizeToken(rawName);
  if (!norm) return null;

  for (const comp of catalog.components) {
    if (normalizeToken(comp.name) === norm || normalizeToken(comp.id) === norm) {
      return { kind: "component", ...comp };
    }
  }
  for (const sound of catalog.sounds || []) {
    if (normalizeToken(sound.name) === norm || normalizeToken(sound.title) === norm) {
      return { kind: "sound", category: "Sounds", ...sound };
    }
  }
  return null;
}

export function detectProjectContext(projectDir = process.cwd()) {
  const resolvedDir = path.resolve(projectDir);
  const pkgPath = path.join(resolvedDir, "package.json");
  const tsconfigPath = path.join(resolvedDir, "tsconfig.json");
  const componentsJsonPath = path.join(resolvedDir, "components.json");

  let pkg = null;
  if (fs.existsSync(pkgPath)) {
    try {
      pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
    } catch {
      pkg = null;
    }
  }

  const allDeps = {
    ...(pkg?.dependencies ?? {}),
    ...(pkg?.devDependencies ?? {}),
    ...(pkg?.peerDependencies ?? {})
  };

  const hasTypeScript = fs.existsSync(tsconfigPath) || Boolean(allDeps.typescript);
  const hasTailwind = Boolean(
    allDeps.tailwindcss ||
      allDeps["@tailwindcss/vite"] ||
      allDeps["@tailwindcss/postcss"] ||
      fs.existsSync(path.join(resolvedDir, "tailwind.config.js")) ||
      fs.existsSync(path.join(resolvedDir, "tailwind.config.ts")) ||
      fs.existsSync(path.join(resolvedDir, "tailwind.config.mjs")) ||
      fs.existsSync(path.join(resolvedDir, "tailwind.config.cjs"))
  );

  let packageManager = "npm";
  if (fs.existsSync(path.join(resolvedDir, "pnpm-lock.yaml"))) packageManager = "pnpm";
  else if (fs.existsSync(path.join(resolvedDir, "yarn.lock"))) packageManager = "yarn";
  else if (fs.existsSync(path.join(resolvedDir, "bun.lock")) || fs.existsSync(path.join(resolvedDir, "bun.lockb"))) {
    packageManager = "bun";
  }

  let hasComponentsJson = false;
  let hasReactBitsRegistry = false;
  let reactBitsRegistryValue = null;
  if (fs.existsSync(componentsJsonPath)) {
    hasComponentsJson = true;
    try {
      const compJson = JSON.parse(fs.readFileSync(componentsJsonPath, "utf8"));
      if (compJson?.registries && typeof compJson.registries === "object") {
        reactBitsRegistryValue = compJson.registries[REACT_BITS_REGISTRY_KEY] ?? null;
        hasReactBitsRegistry = Boolean(reactBitsRegistryValue);
      }
    } catch {
      // Malformed JSON is reported clearly during setup-registry.
    }
  }

  const language = hasTypeScript ? "TS" : "JS";
  const style = hasTailwind ? "TW" : "CSS";
  const installedAnimationDeps = COMMON_ANIMATION_DEPS.filter((dep) => Boolean(allDeps[dep]));

  return {
    projectDir: resolvedDir,
    hasPackageJson: Boolean(pkg),
    framework: allDeps.next ? "next" : allDeps.vite ? "vite" : allDeps.react ? "react" : "unknown",
    language,
    style,
    variant: `${language}-${style}`,
    soundVariant: language,
    packageManager,
    hasComponentsJson,
    hasReactBitsRegistry,
    reactBitsRegistryValue,
    installedAnimationDeps
  };
}

function runnerPrefix(pm) {
  switch (pm) {
    case "pnpm":
      return "pnpm dlx";
    case "yarn":
      return "yarn dlx";
    case "bun":
      return "bunx --bun";
    default:
      return "npx";
  }
}

export function buildInstallCommands(item, options = {}) {
  const pm = options.pm || "npm";
  const runner = runnerPrefix(pm);
  const isSound = item.kind === "sound";

  let variant = options.variant;
  if (!variant) {
    variant = isSound ? "TS" : "TS-TW";
  }
  variant = variant.toUpperCase();
  if (!item.variants.includes(variant)) {
    variant = item.variants[0];
  }

  const slug = `${item.name}-${variant}`;
  const directJsonUrl = `https://reactbits.dev/r/${slug}.json`;
  const jsrepoUrl = `https://reactbits.dev/r/${slug}`;

  return {
    name: item.name,
    kind: item.kind,
    variant,
    slug,
    shadcnRegistryCommand: `${runner} shadcn@latest add ${REACT_BITS_REGISTRY_KEY}/${slug}`,
    shadcnDirectUrlCommand: `${runner} shadcn@latest add ${directJsonUrl}`,
    jsrepoCommand: `${runner} jsrepo@latest add ${jsrepoUrl}`,
    directJsonUrl,
    dependencies: item.dependencies || []
  };
}

export function setupReactBitsRegistry(projectDir, options = {}) {
  const resolvedDir = path.resolve(projectDir);
  const componentsJsonPath = path.join(resolvedDir, "components.json");
  const dryRun = Boolean(options.dryRun);
  const createIfMissing = Boolean(options.create);

  if (!fs.existsSync(componentsJsonPath)) {
    if (!createIfMissing) {
      return {
        ok: false,
        status: "missing_components_json",
        componentsJsonPath,
        message:
          "components.json does not exist in this project. Run `npx shadcn@latest init` first, or rerun with `--create` to write a minimal components.json with the @react-bits registry."
      };
    }

    const detected = detectProjectContext(resolvedDir);
    const minimalConfig = {
      $schema: "https://ui.shadcn.com/schema.json",
      style: "new-york",
      rsc: detected.framework === "next",
      tsx: detected.language === "TS",
      tailwind: {
        config: "",
        css: "src/index.css",
        baseColor: "neutral",
        cssVariables: true,
        prefix: ""
      },
      aliases: {
        components: "@/components",
        utils: "@/lib/utils",
        ui: "@/components/ui",
        lib: "@/lib",
        hooks: "@/hooks"
      },
      registries: {
        [REACT_BITS_REGISTRY_KEY]: REACT_BITS_REGISTRY_URL
      }
    };

    if (!dryRun) {
      fs.writeFileSync(componentsJsonPath, JSON.stringify(minimalConfig, null, 2) + "\n", "utf8");
    }

    return {
      ok: true,
      status: dryRun ? "would_create" : "created",
      componentsJsonPath,
      backupPath: null,
      registry: { [REACT_BITS_REGISTRY_KEY]: REACT_BITS_REGISTRY_URL }
    };
  }

  const raw = fs.readFileSync(componentsJsonPath, "utf8");
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    return {
      ok: false,
      status: "invalid_json",
      componentsJsonPath,
      message: `components.json is not valid JSON: ${err.message}`
    };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return {
      ok: false,
      status: "invalid_json",
      componentsJsonPath,
      message: "components.json root must be a JSON object."
    };
  }

  const existingRegistries =
    parsed.registries && typeof parsed.registries === "object" && !Array.isArray(parsed.registries)
      ? parsed.registries
      : {};

  if (existingRegistries[REACT_BITS_REGISTRY_KEY] === REACT_BITS_REGISTRY_URL) {
    return {
      ok: true,
      status: "already_configured",
      componentsJsonPath,
      backupPath: null,
      registry: { [REACT_BITS_REGISTRY_KEY]: REACT_BITS_REGISTRY_URL }
    };
  }

  const updated = {
    ...parsed,
    registries: {
      ...existingRegistries,
      [REACT_BITS_REGISTRY_KEY]: REACT_BITS_REGISTRY_URL
    }
  };

  const backupPath = `${componentsJsonPath}.react-bits.bak`;
  if (!dryRun) {
    if (!fs.existsSync(backupPath)) {
      fs.writeFileSync(backupPath, raw, "utf8");
    }
    fs.writeFileSync(componentsJsonPath, JSON.stringify(updated, null, 2) + "\n", "utf8");
  }

  return {
    ok: true,
    status: dryRun ? "would_update" : "updated",
    componentsJsonPath,
    backupPath,
    registry: { [REACT_BITS_REGISTRY_KEY]: REACT_BITS_REGISTRY_URL }
  };
}

function parseCliArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith("--")) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith("--") && !["json", "dry-run", "create", "live", "include-sounds", "help"].includes(key)) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    } else {
      positionals.push(arg);
    }
  }
  return { command: positionals[0] || "help", rest: positionals.slice(1), flags };
}

function printUsage() {
  console.log(`React Bits Antigravity Helper CLI (DavidHDev/react-bits — metadata & official registry workflow)

Usage:
  node scripts/react_bits.mjs search <query> [--category <cat>] [--dep <pkg>] [--include-sounds] [--limit <n>] [--json]
  node scripts/react_bits.mjs list [--category TextAnimations|Animations|Components|Micro|Backgrounds|Sounds] [--json]
  node scripts/react_bits.mjs info <ComponentOrSound> [--variant TS-TW] [--live] [--json]
  node scripts/react_bits.mjs detect [--dir <projectDir>] [--json]
  node scripts/react_bits.mjs install-cmd <ComponentOrSound> [--dir <projectDir>] [--variant <v>] [--pm npm|pnpm|yarn|bun] [--json]
  node scripts/react_bits.mjs setup-registry [--dir <projectDir>] [--dry-run] [--create] [--json]
`);
}

async function main() {
  const { command, rest, flags } = parseCliArgs(process.argv.slice(2));
  if (command === "help" || flags.help) {
    printUsage();
    return;
  }

  const catalog = loadCatalog();

  if (command === "search") {
    const query = rest.join(" ");
    const results = searchCatalog(catalog, query, {
      category: flags.category,
      dep: flags.dep,
      includeSounds: Boolean(flags["include-sounds"]),
      limit: flags.limit ? Number(flags.limit) : 20
    });
    if (flags.json) {
      console.log(JSON.stringify({ query, count: results.length, results }, null, 2));
      return;
    }
    if (results.length === 0) {
      console.log(`No React Bits entries matched "${query}".`);
      return;
    }
    for (const item of results) {
      const deps = item.dependencies?.length ? ` [deps: ${item.dependencies.join(", ")}]` : "";
      console.log(`- ${item.name} (${item.category})${deps}: ${item.description}`);
    }
    return;
  }

  if (command === "list") {
    const cat = normalizeCategory(flags.category);
    if (!cat) {
      if (flags.json) {
        console.log(JSON.stringify(catalog.counts, null, 2));
      } else {
        console.log(`React Bits Catalog (${catalog.counts.components} components + ${catalog.counts.sounds} Sound Lab items):`);
        for (const [name, count] of Object.entries(catalog.counts.categories)) {
          console.log(`  - ${name}: ${count}`);
        }
        console.log(`  - Sounds: ${catalog.counts.sounds}`);
      }
      return;
    }
    const items = cat === "Sounds" ? catalog.sounds : catalog.components.filter((c) => c.category === cat);
    if (flags.json) {
      console.log(JSON.stringify({ category: cat, count: items.length, items }, null, 2));
    } else {
      console.log(`${cat} (${items.length}):`);
      for (const item of items) {
        console.log(`  - ${item.name}: ${item.description}`);
      }
    }
    return;
  }

  if (command === "info") {
    const target = rest.join(" ");
    const item = findCatalogItem(catalog, target);
    if (!item) {
      console.error(`Component or sound "${target}" not found in React Bits catalog.`);
      process.exit(1);
    }
    const cmds = buildInstallCommands(item, { variant: flags.variant, pm: flags.pm || "npm" });
    let liveMeta = null;
    if (flags.live) {
      const res = await fetch(cmds.directJsonUrl, { headers: { "User-Agent": "rea-react-bits-cli" } });
      if (!res.ok) {
        console.error(`Live registry lookup failed (${res.status}) for ${cmds.directJsonUrl}`);
        process.exit(1);
      }
      const data = await res.json();
      // Return factual metadata only — never dump upstream source code files.
      liveMeta = {
        name: data.name,
        type: data.type,
        title: data.title,
        description: data.description,
        dependencies: data.dependencies || [],
        devDependencies: data.devDependencies || [],
        fileCount: Array.isArray(data.files) ? data.files.length : 0,
        filePaths: Array.isArray(data.files) ? data.files.map((f) => f.target || f.path) : []
      };
    }
    const payload = { ...item, install: cmds, ...(liveMeta ? { liveMeta } : {}) };
    if (flags.json) {
      console.log(JSON.stringify(payload, null, 2));
    } else {
      console.log(`${item.name} (${item.category})`);
      console.log(`Description: ${item.description}`);
      if (item.docsUrl) console.log(`Docs:        ${item.docsUrl}`);
      console.log(`Variants:    ${item.variants.join(", ")}`);
      if (item.dependencies?.length) console.log(`Deps:        ${item.dependencies.join(", ")}`);
      console.log(`shadcn:      ${cmds.shadcnRegistryCommand}`);
      console.log(`shadcn URL:  ${cmds.shadcnDirectUrlCommand}`);
      console.log(`jsrepo:      ${cmds.jsrepoCommand}`);
      if (liveMeta) {
        console.log(`Live files:  ${liveMeta.filePaths.join(", ")}`);
      }
    }
    return;
  }

  if (command === "detect") {
    const detected = detectProjectContext(flags.dir || process.cwd());
    if (flags.json) {
      console.log(JSON.stringify(detected, null, 2));
    } else {
      console.log(`Project:      ${detected.projectDir}`);
      console.log(`Framework:    ${detected.framework}`);
      console.log(`Flavor:       ${detected.variant} (Sounds: ${detected.soundVariant})`);
      console.log(`Pkg Manager:  ${detected.packageManager}`);
      console.log(`components.json: ${detected.hasComponentsJson ? "present" : "missing"} (@react-bits: ${detected.hasReactBitsRegistry ? "configured" : "not configured"})`);
      if (detected.installedAnimationDeps.length > 0) {
        console.log(`Existing deps: ${detected.installedAnimationDeps.join(", ")}`);
      }
    }
    return;
  }

  if (command === "install-cmd") {
    const target = rest.join(" ");
    const item = findCatalogItem(catalog, target);
    if (!item) {
      console.error(`Component or sound "${target}" not found in React Bits catalog.`);
      process.exit(1);
    }
    const detected = detectProjectContext(flags.dir || process.cwd());
    const variant = flags.variant || (item.kind === "sound" ? detected.soundVariant : detected.variant);
    const pm = flags.pm || detected.packageManager;
    const cmds = buildInstallCommands(item, { variant, pm });
    const recommended = detected.hasReactBitsRegistry ? cmds.shadcnRegistryCommand : cmds.shadcnDirectUrlCommand;
    const payload = { detected, ...cmds, recommended };
    if (flags.json) {
      console.log(JSON.stringify(payload, null, 2));
    } else {
      console.log(`Recommended: ${recommended}`);
      console.log(`Registry:    ${cmds.shadcnRegistryCommand}`);
      console.log(`Direct URL:  ${cmds.shadcnDirectUrlCommand}`);
      console.log(`jsrepo:      ${cmds.jsrepoCommand}`);
    }
    return;
  }

  if (command === "setup-registry") {
    const result = setupReactBitsRegistry(flags.dir || process.cwd(), {
      dryRun: Boolean(flags["dry-run"]),
      create: Boolean(flags.create)
    });
    if (flags.json) {
      console.log(JSON.stringify(result, null, 2));
    } else if (result.ok) {
      console.log(`[${result.status}] ${result.componentsJsonPath}`);
      if (result.backupPath) console.log(`Backup: ${result.backupPath}`);
    } else {
      console.error(`[${result.status}] ${result.message}`);
    }
    if (!result.ok) process.exit(1);
    return;
  }

  console.error(`Unknown command: ${command}`);
  printUsage();
  process.exit(1);
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isEntrypoint) {
  main().catch((err) => {
    console.error(err?.stack || String(err));
    process.exit(1);
  });
}
