#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CATALOG_PATH = path.join(PLUGIN_ROOT, "data", "models.json");
const MUAPI_BASE_URL = "https://api.muapi.ai";

export const STUDIOS = [
  { id: "image", name: "Image Studio", modes: ["t2i", "i2i"], notes: "Dual-mode text-to-image and multi-image edit (up to 14 refs)" },
  { id: "video", name: "Video Studio", modes: ["t2v", "i2v"], notes: "Dual-mode text-to-video and start-frame image-to-video" },
  { id: "v2v", name: "Video-to-Video & Effects", modes: ["v2v"], notes: "Video restyling, upscaling, watermark removal, effects" },
  { id: "audio", name: "Audio Studio", modes: ["audio"], notes: "AI music generation, remixing, and audio synthesis" },
  { id: "lipsync", name: "Lip Sync Studio", modes: ["lipsync"], notes: "Portrait image + audio or video + audio talking/lipsync models" },
  { id: "cinema", name: "Cinema Studio", modes: ["t2i", "t2v"], notes: "Virtual camera body, cine lens, focal length (8mm-85mm), aperture (f/1.4-f/11)" },
  { id: "recast", name: "Body Swap / Recast Studio", modes: ["recast"], notes: "Subject and appearance recast across image and video" },
  { id: "motion", name: "Motion Control Studio", modes: ["motion"], notes: "Camera & subject trajectory-controlled video synthesis" },
  { id: "layers", name: "Layers Studio", modes: ["i2i"], notes: "Image layer decomposition (bytedance-seedream-5.0-pro-layer)" },
  { id: "vibe-motion", name: "Vibe Motion Studio", modes: ["v2v"], notes: "Stylized motion graphics and animated visual effects" },
  { id: "clipping", name: "AI Clipping Studio", modes: ["v2v"], notes: "Highlight extraction from long-form video" },
  { id: "marketing", name: "Marketing Studio", modes: ["t2i", "i2i"], notes: "Ad creative variations from product assets" },
  { id: "workflow", name: "Workflow Studio (Vibe Workflow)", modes: ["t2i", "t2v", "audio"], notes: "Node-based multi-step pipeline builder and playground" },
  { id: "agent", name: "Agent Studio", modes: ["t2i", "t2v"], notes: "Multi-turn conversational creative planning and execution" },
  { id: "design-agent", name: "Design Agent Studio", modes: ["t2i", "i2i"], notes: "Canvas-based autonomous design iteration" },
  { id: "influencer", name: "AI Influencer Studio", modes: ["t2i", "i2i", "i2v"], notes: "Consistent persona generation and management" },
  { id: "local-sdcpp", name: "Local Inference: sd.cpp", modes: ["t2i"], notes: "Bundled desktop C++ engine (Metal/CUDA/Vulkan/ROCm) for SD 1.5, SDXL, Z-Image" },
  { id: "local-wan2gp", name: "Local Inference: Wan2GP", modes: ["t2v", "i2v", "t2i"], notes: "BYO CUDA/ROCm GPU engine (local CLI or remote Streamable HTTP MCP port 7866)" }
];

export function loadModelsCatalog() {
  return JSON.parse(fs.readFileSync(CATALOG_PATH, "utf8"));
}

export function searchModels({ query = "", category = "", provider = "", limit = 25 } = {}) {
  const catalog = loadModelsCatalog();
  const q = query.trim().toLowerCase();
  const cat = category.trim().toLowerCase();
  const prov = provider.trim().toLowerCase();

  const matches = catalog.models.filter((m) => {
    if (cat && m.category !== cat) return false;
    if (prov && !m.provider.includes(prov) && !(m.providerName || "").toLowerCase().includes(prov)) return false;
    if (!q) return true;
    return (
      m.id.toLowerCase().includes(q) ||
      m.name.toLowerCase().includes(q) ||
      m.endpoint.toLowerCase().includes(q) ||
      m.provider.includes(q) ||
      (m.description || "").toLowerCase().includes(q)
    );
  });

  const boundedLimit = Number.isFinite(limit) && limit > 0 ? limit : matches.length;
  return {
    totalMatches: matches.length,
    returned: Math.min(matches.length, boundedLimit),
    models: matches.slice(0, boundedLimit)
  };
}

export function getModelInfo(idOrEndpoint, category = "") {
  const catalog = loadModelsCatalog();
  const needle = idOrEndpoint.trim().toLowerCase();
  const cat = category.trim().toLowerCase();
  const pool = cat ? catalog.models.filter((m) => m.category === cat) : catalog.models;
  return (
    pool.find((m) => m.id.toLowerCase() === needle) ??
    pool.find((m) => m.endpoint.toLowerCase() === needle) ??
    null
  );
}

export function computeStats() {
  const catalog = loadModelsCatalog();
  const byProvider = {};
  for (const m of catalog.models) {
    const p = m.provider || "unknown";
    byProvider[p] = (byProvider[p] ?? 0) + 1;
  }
  const topProviders = Object.entries(byProvider)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([provider, count]) => ({ provider, count }));
  return {
    version: catalog.version,
    totalModels: catalog.totalModels,
    counts: catalog.counts,
    topProviders
  };
}

function coerceValue(raw, spec) {
  if (!spec) return raw;
  if (spec.type === "boolean") {
    if (raw === "true" || raw === true) return true;
    if (raw === "false" || raw === false) return false;
  }
  if (spec.type === "int" || spec.type === "integer" || spec.type === "number") {
    const n = Number(raw);
    if (!Number.isNaN(n)) return n;
  }
  if (spec.type === "array" && typeof raw === "string") {
    if (raw.startsWith("[")) return JSON.parse(raw);
    return raw.split(",").map((s) => s.trim()).filter(Boolean);
  }
  return raw;
}

export function buildApiRequest(modelId, { category = "", prompt = "", params = {} } = {}) {
  const model = getModelInfo(modelId, category);
  if (!model) {
    return { ok: false, errors: [`Unknown model id or endpoint: ${modelId}`] };
  }

  const errors = [];
  const payload = {};
  if (prompt) payload.prompt = prompt;

  for (const [key, rawVal] of Object.entries(params)) {
    const spec = model.inputs?.[key];
    const coerced = coerceValue(rawVal, spec);
    if (spec?.enum && Array.isArray(spec.enum) && !spec.enum.includes(coerced)) {
      errors.push(`Invalid value "${coerced}" for "${key}". Allowed: ${spec.enum.join(", ")}`);
    }
    if (typeof spec?.min === "number" && typeof coerced === "number" && coerced < spec.min) {
      errors.push(`Value ${coerced} for "${key}" is below min ${spec.min}`);
    }
    if (typeof spec?.max === "number" && typeof coerced === "number" && coerced > spec.max) {
      errors.push(`Value ${coerced} for "${key}" exceeds max ${spec.max}`);
    }
    payload[key] = coerced;
  }

  for (const reqField of model.required || []) {
    if (payload[reqField] === undefined || payload[reqField] === "") {
      errors.push(`Missing required input "${reqField}" for model "${model.id}"`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    model: {
      id: model.id,
      name: model.name,
      category: model.category,
      endpoint: model.endpoint,
      provider: model.provider
    },
    request: {
      method: "POST",
      url: `${MUAPI_BASE_URL}/api/v1/${model.endpoint}`,
      headers: {
        "Content-Type": "application/json",
        "x-api-key": "$MUAPI_API_KEY"
      },
      body: payload,
      pollUrlTemplate: `${MUAPI_BASE_URL}/api/v1/predictions/{request_id}/result`
    }
  };
}

function getFlag(argv, name) {
  const idx = argv.indexOf(name);
  if (idx === -1 || idx + 1 >= argv.length) return "";
  return argv[idx + 1];
}

function getAllFlags(argv, name) {
  const values = [];
  for (let i = 0; i < argv.length - 1; i += 1) {
    if (argv[i] === name) values.push(argv[i + 1]);
  }
  return values;
}

async function runCli(argv) {
  const [cmd, ...rest] = argv;
  const asJson = rest.includes("--json");

  if (!cmd || cmd === "--help" || cmd === "-h") {
    console.log(
      [
        "Open Generative AI Model & Request CLI (674 models)",
        "Commands:",
        "  models [query] [--category <t2i|i2i|t2v|i2v|v2v|lipsync|recast|motion|audio>] [--provider <p>] [--limit <n>] [--json]",
        "  info <model-id> [--category <cat>] [--json]",
        "  stats [--json]",
        "  studios [--json]",
        "  request <model-id> [--category <cat>] [--prompt <text>] [--param key=val ...] [--execute] [--json]"
      ].join("\n")
    );
    return 0;
  }

  if (cmd === "models") {
    const valueFlags = new Set(["--category", "--provider", "--limit"]);
    let query = "";
    for (let i = 0; i < rest.length; i += 1) {
      if (valueFlags.has(rest[i])) {
        i += 1;
        continue;
      }
      if (!rest[i].startsWith("-")) {
        query = rest[i];
        break;
      }
    }
    const category = getFlag(rest, "--category");
    const provider = getFlag(rest, "--provider");
    const limitRaw = getFlag(rest, "--limit");
    const limit = limitRaw ? Number(limitRaw) : 25;
    const res = searchModels({ query, category, provider, limit });
    if (asJson) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      console.log(`Showing ${res.returned} of ${res.totalMatches} matching model(s):`);
      for (const m of res.models) {
        console.log(`  - [${m.category}] ${m.id} (${m.name}) | provider=${m.provider} | endpoint=${m.endpoint}`);
      }
    }
    return 0;
  }

  if (cmd === "info") {
    const id = rest.find((a) => !a.startsWith("-"));
    const category = getFlag(rest, "--category");
    if (!id) {
      console.error("Usage: open_gen_ai.mjs info <model-id> [--category <cat>] [--json]");
      return 1;
    }
    const model = getModelInfo(id, category);
    if (!model) {
      console.error(`Model not found: ${id}`);
      return 1;
    }
    if (asJson) {
      console.log(JSON.stringify(model, null, 2));
    } else {
      console.log(`${model.name} (${model.id})`);
      console.log(`  Category: ${model.category}`);
      console.log(`  Provider: ${model.provider}`);
      console.log(`  Endpoint: POST ${MUAPI_BASE_URL}/api/v1/${model.endpoint}`);
      if (model.description) console.log(`  Summary:  ${model.description}`);
      if (model.inputs) console.log(`  Inputs:   ${Object.keys(model.inputs).join(", ")}`);
    }
    return 0;
  }

  if (cmd === "stats") {
    const stats = computeStats();
    if (asJson) {
      console.log(JSON.stringify(stats, null, 2));
    } else {
      console.log(`Open Generative AI v${stats.version} — ${stats.totalModels} total models`);
      console.log("By category:", JSON.stringify(stats.counts));
      console.log("Top providers:", stats.topProviders.map((p) => `${p.provider}(${p.count})`).join(", "));
    }
    return 0;
  }

  if (cmd === "studios") {
    if (asJson) {
      console.log(JSON.stringify({ count: STUDIOS.length, studios: STUDIOS }, null, 2));
    } else {
      for (const s of STUDIOS) {
        console.log(`  - ${s.name} [${s.modes.join(",")}]: ${s.notes}`);
      }
    }
    return 0;
  }

  if (cmd === "request") {
    const id = rest.find((a) => !a.startsWith("-"));
    if (!id) {
      console.error("Usage: open_gen_ai.mjs request <model-id> --prompt <text> [--param k=v] [--execute] [--json]");
      return 1;
    }
    const category = getFlag(rest, "--category");
    const prompt = getFlag(rest, "--prompt");
    const execute = rest.includes("--execute");
    const params = {};
    for (const pair of getAllFlags(rest, "--param")) {
      const eq = pair.indexOf("=");
      if (eq > 0) params[pair.slice(0, eq)] = pair.slice(eq + 1);
    }
    const built = buildApiRequest(id, { category, prompt, params });
    if (!built.ok) {
      if (asJson) console.log(JSON.stringify(built, null, 2));
      else for (const e of built.errors) console.error(`ERROR: ${e}`);
      return 1;
    }
    if (!execute) {
      console.log(JSON.stringify({ dryRun: true, ...built }, null, 2));
      return 0;
    }
    const apiKey = (process.env.MUAPI_API_KEY || "").trim();
    if (!apiKey) {
      console.error("MUAPI_API_KEY is not set in the environment. Export MUAPI_API_KEY before using --execute.");
      return 1;
    }
    const resp = await fetch(built.request.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": apiKey },
      body: JSON.stringify(built.request.body)
    });
    const text = await resp.text();
    if (!resp.ok) {
      console.error(`MuAPI request failed (${resp.status}): ${text.slice(0, 300)}`);
      return 1;
    }
    console.log(text);
    return 0;
  }

  console.error(`Unknown command: ${cmd}`);
  return 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli(process.argv.slice(2)).then((code) => process.exit(code));
}
