# Huginn Companion Plugin

Packages the complete **74-agent** catalog, zero-dependency Scenario JSON scaffolder/validator, and Docker Compose self-hosting blueprints from [`huginn/huginn`](https://github.com/huginn/huginn) (MIT).

## Capabilities

- **Offline 74-Agent Catalog (`data/agents.json`):** Every `Agents::*` class from `huginn/huginn` with schedule, emit/receive, and dry-run metadata.
- **Scenario Validator (`scripts/huginn_scenario.mjs validate`):** Verifies `schema_version: 1`, real agent classes, valid Huginn `SCHEDULES`, link direction/bounds, and flags hardcoded secrets instead of `{% credential ... %}`.
- **Scenario Scaffolder (`scripts/huginn_scenario.mjs scaffold`):** Emits ready-to-import JSON for `website-monitor`, `rss-digest`, `webhook-to-slack`, and `ai-summarizer`.
- **Hardened Self-Hosting (`scripts/huginn_scenario.mjs compose`):** Emits a PostgreSQL 18 + `ghcr.io/huginn/huginn-single-process` (`web` + `threaded`) Compose stack with `ENABLE_SMOKESCREEN=true`.
