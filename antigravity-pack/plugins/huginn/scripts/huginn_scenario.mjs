#!/usr/bin/env node
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const PLUGIN_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CATALOG_PATH = path.join(PLUGIN_ROOT, "data", "agents.json");

export const VALID_SCHEDULES = new Set([
  "every_1m",
  "every_2m",
  "every_5m",
  "every_10m",
  "every_30m",
  "every_1h",
  "every_2h",
  "every_5h",
  "every_12h",
  "every_1d",
  "every_2d",
  "every_7d",
  "midnight",
  "1am",
  "2am",
  "3am",
  "4am",
  "5am",
  "6am",
  "7am",
  "8am",
  "9am",
  "10am",
  "11am",
  "noon",
  "1pm",
  "2pm",
  "3pm",
  "4pm",
  "5pm",
  "6pm",
  "7pm",
  "8pm",
  "9pm",
  "10pm",
  "11pm",
  "never"
]);

export const VALID_KEEP_EVENTS_FOR = new Set([
  0,
  3600,
  21600,
  86400,
  172800,
  259200,
  345600,
  432000,
  604800,
  1209600,
  1814400,
  2592000,
  3888000,
  7776000,
  15552000,
  31536000
]);

const SECRET_KEY_PATTERN = /(?:^|_)(?:api_?key|secret|password|passwd|token|auth_?token|access_?token|webhook_?url|authorization|bearer)(?:$|_)/i;
const SECRET_VALUE_PATTERN =
  /^(?:sk-[A-Za-z0-9_-]{12,}|xox[baprs]-[A-Za-z0-9-]{10,}|gh[pousr]_[A-Za-z0-9]{16,}|https:\/\/hooks\.slack\.com\/services\/[A-Za-z0-9/_-]+|Bearer\s+(?!\{%)[A-Za-z0-9._-]{12,})/;
const LIQUID_CREDENTIAL_PATTERN = /\{%\s*credential\s+[A-Za-z0-9_.-]+\s*%\}/;

export function loadAgentCatalog() {
  return JSON.parse(fs.readFileSync(CATALOG_PATH, "utf8"));
}

export function searchAgents({ query = "", category = "" } = {}) {
  const catalog = loadAgentCatalog();
  const q = query.trim().toLowerCase();
  const cat = category.trim().toLowerCase();
  return catalog.agents.filter((agent) => {
    if (cat && agent.category.toLowerCase() !== cat) return false;
    if (!q) return true;
    return (
      agent.type.toLowerCase().includes(q) ||
      agent.name.toLowerCase().includes(q) ||
      agent.summary.toLowerCase().includes(q) ||
      agent.category.toLowerCase().includes(q)
    );
  });
}

function scanSecrets(value, keyPath, findings) {
  if (value === null || value === undefined) return;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed || LIQUID_CREDENTIAL_PATTERN.test(trimmed)) return;
    if (SECRET_VALUE_PATTERN.test(trimmed)) {
      findings.push(`Hardcoded credential-like value at ${keyPath}; replace with {% credential <name> %}`);
      return;
    }
    const leafKey = keyPath.split(".").pop() ?? "";
    if (SECRET_KEY_PATTERN.test(leafKey) && trimmed.length >= 6 && !/^\{\{[\s\S]+\}\}$/.test(trimmed)) {
      findings.push(`Plaintext secret field at ${keyPath}; replace with {% credential <name> %}`);
    }
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, idx) => scanSecrets(item, `${keyPath}[${idx}]`, findings));
    return;
  }
  if (typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      scanSecrets(v, keyPath ? `${keyPath}.${k}` : k, findings);
    }
  }
}

export function validateScenario(scenario) {
  const errors = [];
  const warnings = [];
  const catalog = loadAgentCatalog();
  const byType = new Map(catalog.agents.map((a) => [a.type, a]));

  if (!scenario || typeof scenario !== "object" || Array.isArray(scenario)) {
    return { valid: false, errors: ["Scenario root must be a JSON object"], warnings };
  }

  if (scenario.schema_version !== 1) {
    errors.push(`Expected schema_version to be 1, got ${JSON.stringify(scenario.schema_version)}`);
  }
  if (typeof scenario.name !== "string" || scenario.name.trim().length === 0) {
    errors.push("Scenario name must be a non-empty string");
  }
  if (!Array.isArray(scenario.agents) || scenario.agents.length === 0) {
    errors.push("Scenario agents must be a non-empty array");
  }

  const agents = Array.isArray(scenario.agents) ? scenario.agents : [];
  agents.forEach((agent, index) => {
    const prefix = `agents[${index}]`;
    if (!agent || typeof agent !== "object" || Array.isArray(agent)) {
      errors.push(`${prefix} must be an object`);
      return;
    }
    const spec = byType.get(agent.type);
    if (!spec) {
      errors.push(`${prefix}.type "${agent.type}" is not one of the ${catalog.count} official Huginn Agents::* classes`);
    }
    if (typeof agent.name !== "string" || agent.name.trim().length === 0) {
      errors.push(`${prefix}.name must be a non-empty string`);
    }
    if (agent.options !== undefined && (typeof agent.options !== "object" || agent.options === null || Array.isArray(agent.options))) {
      errors.push(`${prefix}.options must be a JSON object`);
    }
    if (agent.schedule !== undefined && agent.schedule !== null) {
      if (!VALID_SCHEDULES.has(String(agent.schedule))) {
        errors.push(`${prefix}.schedule "${agent.schedule}" is not a valid Huginn schedule`);
      } else if (spec && !spec.can_be_scheduled && agent.schedule !== "never") {
        errors.push(`${prefix} (${spec.type}) cannot be scheduled; omit schedule or set "never"`);
      }
    }
    if (agent.keep_events_for !== undefined && agent.keep_events_for !== null) {
      if (!VALID_KEEP_EVENTS_FOR.has(Number(agent.keep_events_for))) {
        warnings.push(`${prefix}.keep_events_for (${agent.keep_events_for}) is outside Huginn's standard EVENT_RETENTION_SCHEDULES`);
      }
    }
    if (agent.options && typeof agent.options === "object") {
      scanSecrets(agent.options, `${prefix}.options`, errors);
    }
  });

  const links = Array.isArray(scenario.links) ? scenario.links : [];
  links.forEach((link, idx) => {
    const prefix = `links[${idx}]`;
    if (!link || !Number.isInteger(link.source) || !Number.isInteger(link.receiver)) {
      errors.push(`${prefix} must define integer source and receiver indices`);
      return;
    }
    if (link.source < 0 || link.source >= agents.length || link.receiver < 0 || link.receiver >= agents.length) {
      errors.push(`${prefix} indices (${link.source} -> ${link.receiver}) out of bounds for ${agents.length} agents`);
      return;
    }
    if (link.source === link.receiver) {
      warnings.push(`${prefix} links agent ${link.source} to itself`);
    }
    const sourceSpec = byType.get(agents[link.source]?.type);
    const receiverSpec = byType.get(agents[link.receiver]?.type);
    if (sourceSpec && !sourceSpec.can_create_events) {
      errors.push(`${prefix}.source (${sourceSpec.type}) cannot create events`);
    }
    if (receiverSpec && !receiverSpec.can_receive_events) {
      errors.push(`${prefix}.receiver (${receiverSpec.type}) cannot receive events`);
    }
  });

  const controlLinks = Array.isArray(scenario.control_links) ? scenario.control_links : [];
  controlLinks.forEach((link, idx) => {
    const prefix = `control_links[${idx}]`;
    if (!link || !Number.isInteger(link.controller) || !Number.isInteger(link.control_target)) {
      errors.push(`${prefix} must define integer controller and control_target indices`);
      return;
    }
    if (
      link.controller < 0 ||
      link.controller >= agents.length ||
      link.control_target < 0 ||
      link.control_target >= agents.length
    ) {
      errors.push(`${prefix} indices out of bounds for ${agents.length} agents`);
    }
  });

  return { valid: errors.length === 0, errors, warnings, agentCount: agents.length, linkCount: links.length };
}

function stableGuid(seed) {
  return crypto.createHash("sha256").update(seed).digest("hex").slice(0, 32);
}

export function buildScaffold(templateName, customName) {
  const exportedAt = new Date().toISOString();
  const base = {
    schema_version: 1,
    source_url: "",
    tag_fg_color: "#ffffff",
    tag_bg_color: "#5bc0de",
    icon: "gear",
    exported_at: exportedAt,
    control_links: []
  };

  if (templateName === "website-monitor") {
    return {
      ...base,
      name: customName || "Website Change Monitor",
      description: "Scrapes a page on schedule, deduplicates extracted items, and emails changes.",
      guid: stableGuid("huginn:website-monitor"),
      agents: [
        {
          type: "Agents::WebsiteAgent",
          name: "Scrape Target Page",
          disabled: false,
          guid: stableGuid("huginn:website-monitor:0"),
          schedule: "every_1h",
          keep_events_for: 604800,
          propagate_immediately: true,
          options: {
            expected_update_period_in_days: "2",
            url: "https://example.com/changelog",
            type: "html",
            mode: "on_change",
            extract: {
              title: { css: "article h2", value: "string(.)" },
              url: { css: "article h2 a", value: "@href" }
            }
          }
        },
        {
          type: "Agents::DeDuplicationAgent",
          name: "Deduplicate Releases",
          disabled: false,
          guid: stableGuid("huginn:website-monitor:1"),
          keep_events_for: 604800,
          propagate_immediately: true,
          options: {
            property: "{{ url }}",
            lookback: "100",
            expected_update_period_in_days: "7"
          }
        },
        {
          type: "Agents::EmailAgent",
          name: "Email Change Alert",
          disabled: false,
          guid: stableGuid("huginn:website-monitor:2"),
          propagate_immediately: true,
          options: {
            subject: "New update: {{ title }}",
            headline: "Detected a new item on the monitored page",
            recipients: ["{% credential alert_email %}"],
            expected_receive_period_in_days: "14"
          }
        }
      ],
      links: [
        { source: 0, receiver: 1 },
        { source: 1, receiver: 2 }
      ]
    };
  }

  if (templateName === "rss-digest") {
    return {
      ...base,
      name: customName || "Filtered RSS Daily Digest",
      description: "Polls an RSS feed, filters by keyword rules, batches daily digest, and emails summary.",
      guid: stableGuid("huginn:rss-digest"),
      agents: [
        {
          type: "Agents::RssAgent",
          name: "Fetch RSS Feed",
          disabled: false,
          guid: stableGuid("huginn:rss-digest:0"),
          schedule: "every_1h",
          keep_events_for: 604800,
          propagate_immediately: true,
          options: {
            expected_update_period_in_days: "5",
            clean: "false",
            url: ["https://example.com/feed.xml"]
          }
        },
        {
          type: "Agents::TriggerAgent",
          name: "Filter Matching Topics",
          disabled: false,
          guid: stableGuid("huginn:rss-digest:1"),
          keep_events_for: 604800,
          propagate_immediately: true,
          options: {
            expected_receive_period_in_days: "5",
            keep_event: "true",
            rules: [{ type: "regex", value: "security|release|cve", path: "title" }]
          }
        },
        {
          type: "Agents::DigestAgent",
          name: "Daily Digest Compiler",
          disabled: false,
          guid: stableGuid("huginn:rss-digest:2"),
          schedule: "8am",
          keep_events_for: 604800,
          propagate_immediately: true,
          options: {
            message: "{{ events | map: 'title' | join: ', ' }}",
            expected_receive_period_in_days: "5",
            retained_events: "0"
          }
        },
        {
          type: "Agents::EmailAgent",
          name: "Send Daily Digest",
          disabled: false,
          guid: stableGuid("huginn:rss-digest:3"),
          propagate_immediately: true,
          options: {
            subject: "Daily RSS Digest",
            recipients: ["{% credential alert_email %}"],
            expected_receive_period_in_days: "5"
          }
        }
      ],
      links: [
        { source: 0, receiver: 1 },
        { source: 1, receiver: 2 },
        { source: 2, receiver: 3 }
      ]
    };
  }

  if (templateName === "webhook-to-slack") {
    return {
      ...base,
      name: customName || "Webhook to Slack Notifier",
      description: "Receives authenticated webhook JSON payloads, formats a clean summary, and posts to Slack.",
      guid: stableGuid("huginn:webhook-to-slack"),
      agents: [
        {
          type: "Agents::WebhookAgent",
          name: "Inbound Webhook Listener",
          disabled: false,
          guid: stableGuid("huginn:webhook-to-slack:0"),
          keep_events_for: 604800,
          propagate_immediately: true,
          options: {
            secret: "{% credential webhook_secret %}",
            expected_receive_period_in_days: "7",
            verbs: "post"
          }
        },
        {
          type: "Agents::EventFormattingAgent",
          name: "Format Alert Message",
          disabled: false,
          guid: stableGuid("huginn:webhook-to-slack:1"),
          keep_events_for: 604800,
          propagate_immediately: true,
          options: {
            instructions: {
              message: "[{{ severity | default: 'info' }}] {{ title }} — {{ url }}"
            },
            mode: "clean"
          }
        },
        {
          type: "Agents::SlackAgent",
          name: "Post Alert to Slack",
          disabled: false,
          guid: stableGuid("huginn:webhook-to-slack:2"),
          propagate_immediately: true,
          options: {
            webhook_url: "{% credential slack_webhook_url %}",
            channel: "#alerts",
            username: "Huginn",
            message: "{{ message }}"
          }
        }
      ],
      links: [
        { source: 0, receiver: 1 },
        { source: 1, receiver: 2 }
      ]
    };
  }

  if (templateName === "ai-summarizer") {
    return {
      ...base,
      name: customName || "RSS to LLM Summarizer",
      description: "Fetches feed entries, calls an OpenAI-compatible endpoint using Liquid credentials, and sends Slack summaries.",
      guid: stableGuid("huginn:ai-summarizer"),
      agents: [
        {
          type: "Agents::RssAgent",
          name: "Source Feed",
          disabled: false,
          guid: stableGuid("huginn:ai-summarizer:0"),
          schedule: "every_2h",
          keep_events_for: 604800,
          propagate_immediately: true,
          options: {
            expected_update_period_in_days: "3",
            url: ["https://example.com/feed.xml"]
          }
        },
        {
          type: "Agents::PostAgent",
          name: "Summarize via LLM API",
          disabled: false,
          guid: stableGuid("huginn:ai-summarizer:1"),
          keep_events_for: 604800,
          propagate_immediately: true,
          options: {
            post_url: "https://api.openai.com/v1/chat/completions",
            expected_receive_period_in_days: "3",
            content_type: "json",
            method: "post",
            emit_events: "true",
            headers: {
              Authorization: "Bearer {% credential llm_api_key %}"
            },
            payload: {
              model: "gpt-4o-mini",
              messages: [
                {
                  role: "user",
                  content: "Summarize in two bullets: {{ title }} {{ description }}"
                }
              ]
            }
          }
        },
        {
          type: "Agents::SlackAgent",
          name: "Deliver AI Summary",
          disabled: false,
          guid: stableGuid("huginn:ai-summarizer:2"),
          propagate_immediately: true,
          options: {
            webhook_url: "{% credential slack_webhook_url %}",
            channel: "#digests",
            username: "Huginn AI",
            message: "{{ body.choices[0].message.content }}"
          }
        }
      ],
      links: [
        { source: 0, receiver: 1 },
        { source: 1, receiver: 2 }
      ]
    };
  }

  throw new Error(`Unknown template "${templateName}". Available: website-monitor, rss-digest, webhook-to-slack, ai-summarizer`);
}

export function renderDockerCompose() {
  return [
    "services:",
    "  postgres:",
    "    image: postgres:18",
    "    restart: unless-stopped",
    "    environment:",
    "      POSTGRES_USER: huginn",
    "      POSTGRES_PASSWORD: ${HUGINN_DB_PASSWORD:?Set HUGINN_DB_PASSWORD in .env}",
    "      POSTGRES_DB: huginn_production",
    "    volumes:",
    "      - huginn_postgres_data:/var/lib/postgresql/data",
    "    healthcheck:",
    '      test: ["CMD-SHELL", "pg_isready -U huginn -d huginn_production"]',
    "      interval: 10s",
    "      timeout: 5s",
    "      retries: 5",
    "",
    "  web:",
    "    image: ghcr.io/huginn/huginn-single-process",
    "    restart: unless-stopped",
    "    ports:",
    '      - "127.0.0.1:3000:3000"',
    "    environment:",
    "      DATABASE_ADAPTER: postgresql",
    "      DATABASE_HOST: postgres",
    '      DATABASE_PORT: "5432"',
    "      DATABASE_NAME: huginn_production",
    "      DATABASE_USERNAME: huginn",
    "      DATABASE_PASSWORD: ${HUGINN_DB_PASSWORD:?Set HUGINN_DB_PASSWORD in .env}",
    "      APP_SECRET_TOKEN: ${HUGINN_APP_SECRET_TOKEN:?Generate with openssl rand -hex 64}",
    "      INVITATION_CODE: ${HUGINN_INVITATION_CODE:?Set a private invitation code}",
    "      TIMEZONE: ${HUGINN_TIMEZONE:-UTC}",
    '      ENABLE_SMOKESCREEN: "true"',
    "    depends_on:",
    "      postgres:",
    "        condition: service_healthy",
    "",
    "  threaded:",
    "    image: ghcr.io/huginn/huginn-single-process",
    "    command: /scripts/init bin/threaded.rb",
    "    restart: unless-stopped",
    "    environment:",
    "      DATABASE_ADAPTER: postgresql",
    "      DATABASE_HOST: postgres",
    '      DATABASE_PORT: "5432"',
    "      DATABASE_NAME: huginn_production",
    "      DATABASE_USERNAME: huginn",
    "      DATABASE_PASSWORD: ${HUGINN_DB_PASSWORD:?Set HUGINN_DB_PASSWORD in .env}",
    "      APP_SECRET_TOKEN: ${HUGINN_APP_SECRET_TOKEN:?Generate with openssl rand -hex 64}",
    "      TIMEZONE: ${HUGINN_TIMEZONE:-UTC}",
    '      ENABLE_SMOKESCREEN: "true"',
    "    depends_on:",
    "      postgres:",
    "        condition: service_healthy",
    "      web:",
    "        condition: service_started",
    "",
    "volumes:",
    "  huginn_postgres_data:",
    ""
  ].join("\n");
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
        "Huginn Scenario & Agent Catalog Helper",
        "Commands:",
        "  agents [--search <q>] [--category <cat>] [--json]",
        "  validate <scenario.json> [--json]",
        "  scaffold <website-monitor|rss-digest|webhook-to-slack|ai-summarizer> [--name <title>] [--out <file>]",
        "  compose [--out <docker-compose.yml>]"
      ].join("\n")
    );
    return 0;
  }

  if (cmd === "agents") {
    const query = getFlag(rest, "--search");
    const category = getFlag(rest, "--category");
    const matches = searchAgents({ query, category });
    if (asJson) {
      console.log(JSON.stringify({ count: matches.length, agents: matches }, null, 2));
    } else {
      console.log(`Matched ${matches.length} Huginn agent(s):`);
      for (const a of matches) {
        const flags = [
          a.can_be_scheduled ? `sched(${a.default_schedule ?? "opt"})` : "no-sched",
          a.can_create_events ? "emit" : "no-emit",
          a.can_receive_events ? "recv" : "no-recv"
        ].join(",");
        console.log(`  - ${a.type} [${a.category}] (${flags}): ${a.summary}`);
      }
    }
    return 0;
  }

  if (cmd === "validate") {
    const target = rest.find((a) => !a.startsWith("-"));
    if (!target) {
      console.error("Usage: huginn_scenario.mjs validate <scenario.json> [--json]");
      return 1;
    }
    const scenario = JSON.parse(fs.readFileSync(target, "utf8"));
    const result = validateScenario(scenario);
    if (asJson) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(`Valid: ${result.valid} (agents=${result.agentCount}, links=${result.linkCount})`);
      for (const err of result.errors) console.error(`  ERROR: ${err}`);
      for (const warn of result.warnings) console.warn(`  WARN:  ${warn}`);
    }
    return result.valid ? 0 : 1;
  }

  if (cmd === "scaffold") {
    const template = rest.find((a) => !a.startsWith("-"));
    if (!template) {
      console.error("Usage: huginn_scenario.mjs scaffold <website-monitor|rss-digest|webhook-to-slack|ai-summarizer>");
      return 1;
    }
    const name = getFlag(rest, "--name");
    const out = getFlag(rest, "--out");
    const scenario = buildScaffold(template, name);
    const serialized = JSON.stringify(scenario, null, 2) + "\n";
    if (out) {
      fs.writeFileSync(out, serialized, "utf8");
      console.log(`Wrote ${out}`);
    } else {
      process.stdout.write(serialized);
    }
    return 0;
  }

  if (cmd === "compose") {
    const out = getFlag(rest, "--out");
    const yaml = renderDockerCompose();
    if (out) {
      fs.writeFileSync(out, yaml, "utf8");
      console.log(`Wrote ${out}`);
    } else {
      process.stdout.write(yaml);
    }
    return 0;
  }

  console.error(`Unknown command: ${cmd}`);
  return 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exit(runCli(process.argv.slice(2)));
}
