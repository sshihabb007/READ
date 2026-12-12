# Serena — Semantic LSP Code Navigation & Refactoring Plugin

Packages [Oraios Serena](https://github.com/oraios/serena) (`serena-agent` `v2.1.0`) as a standalone Google Antigravity plugin with an isolated Python virtual-environment MCP runtime (`--context=antigravity`) and an actionable usage skill.

## What Is Included

- **MCP Server (`serena`)**: Runs `serena start-mcp-server --context=antigravity --open-web-dashboard false` from an isolated virtual environment under `~/.gemini/config/mcp-runtimes/serena/v2.1.0/` (requires Python 3.11–3.14; zero global Python pollution).
- **Skill (`serena`)**: Progressive-disclosure guide in `skills/serena/SKILL.md` for project activation, token-efficient symbol overview/search, cross-file reference tracing, atomic symbol refactoring, project memories, and v2 REPL mode.
- **Runtime Installer (`scripts/install-runtime.mjs`)**: Downloads the pinned `serena-agent==2.1.0` PyPI wheel, verifies its SHA-256 digest before installation, and installs it into the isolated runtime venv.

## On-Demand Startup (Disabled by Default)

Serena ships with `"disabled": true` in `plugin.json` so its Python + SolidLSP MCP server does **not** auto-start when Antigravity launches. Enable it only when you want symbol-level LSP refactoring:

- **Antigravity UI:** Toggle **Serena** on in **Plugins Manager**, or
- **Antigravity CLI:** `agy plugin enable serena` (and `agy plugin disable serena` when finished), or
- **Global config (`~/.gemini/config/config.json`):** set `"plugins": { "serena": { "enabled": true } }`.

## First-Use Note in Antigravity

Because Antigravity manages global MCP servers without per-workspace `cwd` substitution, ask the agent once per workspace session:

> *"Activate the current workspace directory as a project using Serena."*

Once activated, subsequent chats in the same Serena session reuse the active project automatically.

## Licensing

Upstream Serena combines:
- **Serena application (`serena-agent` v2.1.0)**: **GNU GPL v3.0 or later** (`LICENSES/GPL-3.0-or-later.txt`)
- **SolidLSP**: **MIT License** (`LICENSES/MIT.txt`)

See `LICENSE` for Oraios AI's complete licensing overview. This plugin is packaged as a standalone companion plugin separate from REA's MIT core.
