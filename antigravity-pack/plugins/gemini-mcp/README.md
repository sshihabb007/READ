# Gemini MCP — RLabs Gemini 3 Multimodal & Research Server Plugin

Packages [`@rlabs-inc/gemini-mcp`](https://github.com/rlabs-inc/gemini-mcp) (`v0.8.1`) as a standalone Google Antigravity plugin with a pre-installed local Node.js MCP runtime (`~/.gemini/config/mcp-runtimes`), a progressive-disclosure `gemini-mcp` skill, and an opt-in MCP activation helper.

## What Is Included

- **Pre-installed Local Runtime (`@rlabs-inc/gemini-mcp@0.8.1`)**: Installed into `~/.gemini/config/mcp-runtimes/node_modules/@rlabs-inc/gemini-mcp/` by `npm run setup:antigravity-pack` (pure Node.js >= 18 for MCP server mode).
- **Skill (`gemini-mcp`)**: Actionable tool-selection guide in `skills/gemini-mcp/SKILL.md` covering all 34 Gemini 3 tools across 18 groups, selective tool presets to keep context lean, async polling flows (Deep Research, Veo video), and multi-turn image editing.
- **Opt-In MCP Activation (`scripts/setup-mcp.mjs`)**: Writes or removes `~/.gemini/config/plugins/gemini-mcp/mcp_config.json` with automatic backup.

## Why MCP Activation Is Opt-In

`@rlabs-inc/gemini-mcp` exits immediately on startup if `GEMINI_API_KEY` is not set in the environment. Leaving its MCP server opt-in prevents failed-server errors on Antigravity startup for users who have not configured a Google AI Studio key yet.

## Activating the MCP Server

1. Obtain an API key from [Google AI Studio](https://aistudio.google.com/apikey) and set `GEMINI_API_KEY` in your user environment variables.
2. Preview and enable the MCP server (pick a preset to keep context small, or `full` for all 34 tools):

```bash
# Preview changes without writing files
node antigravity-pack/plugins/gemini-mcp/scripts/setup-mcp.mjs --dry-run --preset research

# Enable MCP server (presets: minimal | text | image | research | media | full)
node antigravity-pack/plugins/gemini-mcp/scripts/setup-mcp.mjs --enable --preset full

# Disable MCP server later (backs up and removes mcp_config.json)
node antigravity-pack/plugins/gemini-mcp/scripts/setup-mcp.mjs --disable
```

3. **Restart Antigravity** so the Language Server picks up `gemini-mcp`.

> **Note:** Your `GEMINI_API_KEY` is inherited from your OS environment at runtime and is never written to repository files or committed. The standalone interactive `gcli` subcommand (`gcli config`) uses Bun file APIs; MCP server mode runs directly on Node.js.

## Tool Presets (18 Groups / 34 Tools)

| Preset | Groups Loaded | Tools |
| :--- | :--- | :---: |
| `minimal` | `query`, `brainstorm` | 2 |
| `text` | `query`, `brainstorm`, `analyze`, `summarize`, `structured` | 7 |
| `image` | `query`, `image-gen`, `image-edit`, `image-analyze` | 8 |
| `research` | `query`, `search`, `deep-research`, `url-context`, `document` | 11 |
| `media` | `query`, `image-gen`, `image-edit`, `image-analyze`, `video-gen`, `youtube`, `speech` | 15 |
| `full` | All 18 groups (adds `code-exec`, `cache`, `token-count`, `analyze`, `summarize`, `structured`, `brainstorm`) | 34 |

## Licensing

Upstream `rlabs-inc/gemini-mcp` is licensed under the **MIT License** (`LICENSE`). Packaged as a standalone companion plugin separate from REA's MIT core.
