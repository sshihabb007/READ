---
name: huginn
description: Design, scaffold, validate, and self-host Huginn event-driven automation scenarios across all 74 official Agents::* classes (website scraping, RSS digests, webhooks, Slack/email alerts, LLM API chains, Liquid formatting, credential hygiene, and Postgres/Smokescreen Docker Compose). Use when building, auditing, importing, or deploying Huginn workflows or choosing self-hosted IFTTT/Zapier agent pipelines.
---

# Huginn Automation Architect

Use this skill to design, validate, and deploy self-hosted [Huginn](https://github.com/huginn/huginn) automation scenarios without guessing agent class names, schedules, link indices, or Liquid credential syntax.

## Bundled Zero-Dependency CLI

Run from this plugin's directory (or by absolute path to `scripts/huginn_scenario.mjs`):

```bash
# 1. Search all 74 official Agents::* classes offline
node scripts/huginn_scenario.mjs agents --search website
node scripts/huginn_scenario.mjs agents --category filter --json

# 2. Scaffold a valid schema_version=1 Scenario JSON
node scripts/huginn_scenario.mjs scaffold website-monitor --out scenario.json
node scripts/huginn_scenario.mjs scaffold rss-digest --out digest.json
node scripts/huginn_scenario.mjs scaffold webhook-to-slack --out alerts.json
node scripts/huginn_scenario.mjs scaffold ai-summarizer --out ai-digest.json

# 3. Validate any Scenario JSON (classes, schedules, links, and hardcoded secrets)
node scripts/huginn_scenario.mjs validate scenario.json

# 4. Emit hardened Postgres 18 + Smokescreen Docker Compose stack
node scripts/huginn_scenario.mjs compose --out docker-compose.yml
```

## Scenario Authoring Rules

1. **Use exact official `Agents::*` class names:** Check `references/agent-catalog.md` or `agents --search` before writing `type`.
2. **Respect schedule and event contracts:**
   - Valid schedules: `every_1m`, `every_2m`, `every_5m`, `every_10m`, `every_30m`, `every_1h`, `every_2h`, `every_5h`, `every_12h`, `every_1d`, `every_2d`, `every_7d`, `midnight`, `1am`..`11am`, `noon`, `1pm`..`11pm`, `never`.
   - Event-only agents marked `cannot_be_scheduled!` (e.g., `WebhookAgent`, `TriggerAgent`, `EmailAgent`, `SlackAgent`) must omit `schedule` or set `"never"`.
   - Terminal output agents marked `cannot_create_events!` cannot be a `link.source`; source-only agents marked `cannot_receive_events!` cannot be a `link.receiver`.
3. **Never hardcode secrets in `options`:** Always reference Huginn Credentials via Liquid (`{% credential slack_webhook_url %}`, `{% credential llm_api_key %}`). Always run `validate` before delivering any Scenario JSON to catch accidental plaintext credentials.
4. **Connect via 0-based indices:** `links` uses `{ "source": <idx>, "receiver": <idx> }` referencing positions in `agents[]`; `control_links` uses `{ "controller": <idx>, "control_target": <idx> }`.
5. **Prefer `on_change` + `DeDuplicationAgent`:** For scraping or API polling, pair `WebsiteAgent` (`mode: "on_change"`) with `DeDuplicationAgent` to avoid alert storms.

## References

- [Full 74-Agent Catalog](references/agent-catalog.md)
- [Docker Compose Self-Hosting & Smokescreen SSRF Hardening](references/docker-self-hosting.md)
