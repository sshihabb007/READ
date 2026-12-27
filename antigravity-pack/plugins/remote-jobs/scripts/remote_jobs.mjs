#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CATALOG_PATH = path.join(PLUGIN_ROOT, "data", "companies.json");

export function loadCompaniesCatalog() {
  return JSON.parse(fs.readFileSync(CATALOG_PATH, "utf8"));
}

export function searchCompanies({
  query = "",
  tech = [],
  region = "",
  policy = "",
  size = "",
  hasCareers = false,
  limit = 25
} = {}) {
  const catalog = loadCompaniesCatalog();
  const q = query.trim().toLowerCase();
  const techFilters = tech.map((t) => t.trim().toLowerCase()).filter(Boolean);
  const regionFilter = region.trim().toLowerCase();
  const policyFilter = policy.trim().toLowerCase();
  const sizeFilter = size.trim().toLowerCase();

  const matches = catalog.companies.filter((company) => {
    if (hasCareers && !company.careers_url) return false;
    if (regionFilter && !company.region.includes(regionFilter)) return false;
    if (policyFilter && !company.remote_policy.includes(policyFilter)) return false;
    if (sizeFilter && !company.company_size.includes(sizeFilter)) return false;
    if (techFilters.length > 0) {
      const ok = techFilters.every((wanted) =>
        company.technologies.some((t) => t === wanted || t.includes(wanted))
      );
      if (!ok) return false;
    }
    if (!q) return true;
    return (
      company.title.toLowerCase().includes(q) ||
      company.slug.toLowerCase().includes(q) ||
      company.blurb.toLowerCase().includes(q) ||
      company.remote_status.toLowerCase().includes(q) ||
      company.technologies.some((t) => t.includes(q))
    );
  });

  const boundedLimit = Number.isFinite(limit) && limit > 0 ? limit : matches.length;
  return {
    totalMatches: matches.length,
    returned: Math.min(matches.length, boundedLimit),
    companies: matches.slice(0, boundedLimit)
  };
}

export function getCompanyInfo(slugOrTitle) {
  const catalog = loadCompaniesCatalog();
  const needle = slugOrTitle.trim().toLowerCase();
  return (
    catalog.companies.find((c) => c.slug.toLowerCase() === needle) ??
    catalog.companies.find((c) => c.title.toLowerCase() === needle) ??
    null
  );
}

export function computeStats() {
  const catalog = loadCompaniesCatalog();
  const byRegion = {};
  const byPolicy = {};
  const bySize = {};
  const byTech = {};
  let withCareersUrl = 0;

  for (const c of catalog.companies) {
    if (c.careers_url) withCareersUrl += 1;
    const reg = c.region || "unspecified";
    const pol = c.remote_policy || "unspecified";
    const sz = c.company_size || "unspecified";
    byRegion[reg] = (byRegion[reg] ?? 0) + 1;
    byPolicy[pol] = (byPolicy[pol] ?? 0) + 1;
    bySize[sz] = (bySize[sz] ?? 0) + 1;
    for (const t of c.technologies) {
      byTech[t] = (byTech[t] ?? 0) + 1;
    }
  }

  const topTechnologies = Object.entries(byTech)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 25)
    .map(([name, count]) => ({ name, count }));

  return {
    totalCompanies: catalog.count,
    withCareersUrl,
    byRegion,
    byPolicy,
    bySize,
    topTechnologies
  };
}

function getFlag(argv, name) {
  const idx = argv.indexOf(name);
  if (idx === -1 || idx + 1 >= argv.length) return "";
  return argv[idx + 1];
}

function runCli(argv) {
  const [cmd, ...rest] = argv;
  const asJson = rest.includes("--json");

  if (!cmd || cmd === "--help" || cmd === "-h") {
    console.log(
      [
        "Remote In Tech Directory CLI (876 companies)",
        "Commands:",
        "  search [query] [--tech <a,b>] [--region <r>] [--policy <p>] [--size <s>] [--has-careers] [--limit <n>] [--json]",
        "  info <slug> [--json]",
        "  stats [--json]"
      ].join("\n")
    );
    return 0;
  }

  if (cmd === "search") {
    const valueFlags = new Set(["--tech", "--region", "--policy", "--size", "--limit"]);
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
    const techRaw = getFlag(rest, "--tech");
    const tech = techRaw ? techRaw.split(",").map((s) => s.trim()).filter(Boolean) : [];
    const region = getFlag(rest, "--region");
    const policy = getFlag(rest, "--policy");
    const size = getFlag(rest, "--size");
    const limitRaw = getFlag(rest, "--limit");
    const limit = limitRaw ? Number(limitRaw) : 25;
    const hasCareers = rest.includes("--has-careers");

    const result = searchCompanies({ query, tech, region, policy, size, hasCareers, limit });
    if (asJson) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(`Showing ${result.returned} of ${result.totalMatches} matching companies:`);
      for (const c of result.companies) {
        const stack = c.technologies.join(", ") || "n/a";
        console.log(
          `  - ${c.title} (${c.slug}) | ${c.remote_policy || "n/a"} | ${c.region || "n/a"} | ${c.company_size || "n/a"} | [${stack}] | ${c.careers_url || c.website}`
        );
      }
    }
    return 0;
  }

  if (cmd === "info") {
    const slug = rest.find((a) => !a.startsWith("-"));
    if (!slug) {
      console.error("Usage: remote_jobs.mjs info <slug> [--json]");
      return 1;
    }
    const company = getCompanyInfo(slug);
    if (!company) {
      console.error(`Company not found: ${slug}`);
      return 1;
    }
    if (asJson) {
      console.log(JSON.stringify(company, null, 2));
    } else {
      console.log(`${company.title} (${company.slug})`);
      console.log(`  Website:       ${company.website || "n/a"}`);
      console.log(`  Careers URL:   ${company.careers_url || "n/a"}`);
      console.log(`  Region:        ${company.region || "n/a"}`);
      console.log(`  Remote Policy: ${company.remote_policy || "n/a"}`);
      console.log(`  Company Size:  ${company.company_size || "n/a"}`);
      console.log(`  Technologies:  ${company.technologies.join(", ") || "n/a"}`);
      console.log(`  Updated At:    ${company.updatedAt || "n/a"}`);
      if (company.blurb) console.log(`  Blurb:         ${company.blurb}`);
      if (company.remote_status) console.log(`  Remote Status: ${company.remote_status}`);
    }
    return 0;
  }

  if (cmd === "stats") {
    const stats = computeStats();
    if (asJson) {
      console.log(JSON.stringify(stats, null, 2));
    } else {
      console.log(`Total companies: ${stats.totalCompanies} (with careers_url: ${stats.withCareersUrl})`);
      console.log("Regions:", JSON.stringify(stats.byRegion));
      console.log("Policies:", JSON.stringify(stats.byPolicy));
      console.log("Sizes:", JSON.stringify(stats.bySize));
      console.log(
        "Top technologies:",
        stats.topTechnologies.map((t) => `${t.name}(${t.count})`).join(", ")
      );
    }
    return 0;
  }

  console.error(`Unknown command: ${cmd}`);
  return 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(runCli(process.argv.slice(2)));
}
