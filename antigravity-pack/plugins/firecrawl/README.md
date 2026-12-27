# Firecrawl Companion Plugin

Integrates the official **Firecrawl MCP server** (`firecrawl-mcp@3.47.0`, MIT), **Firecrawl CLI** (`firecrawl-cli@1.32.0`, ISC), and **13 official core skills** (`firecrawl/skills`, ISC) into the REA Enhanced Antigravity Companion Pack.

## Connection Modes (Zero Secrets Stored in Config)

The installer wires `firecrawl` automatically as a local Node.js stdio MCP server using `~/.gemini/config/mcp-runtimes/node_modules/firecrawl-mcp/dist/index.js`. It inherits environment variables from your OS session:

1. **Keyless Free Tier (Default):** Works immediately with no API key configured.
2. **Firecrawl Cloud:** Set `FIRECRAWL_API_KEY` in your OS environment (or authenticate once via `firecrawl login`) and restart Antigravity to unlock the full cloud toolset.
3. **Self-Hosted (`firecrawl/firecrawl`):** Set `FIRECRAWL_API_URL=http://localhost:3002` (see `skills/firecrawl/references/self-hosting.md`) to run against your own Docker Compose or Kubernetes Firecrawl engine.

## Bundled Core Skills (13)

- `firecrawl`
- `firecrawl-agent`
- `firecrawl-alexandria`
- `firecrawl-crawl`
- `firecrawl-developer-index`
- `firecrawl-download`
- `firecrawl-interact`
- `firecrawl-map`
- `firecrawl-monitor`
- `firecrawl-parse`
- `firecrawl-research-index`
- `firecrawl-scrape`
- `firecrawl-search`

## Licensing Separation

- `firecrawl-mcp-server`: **MIT**
- `firecrawl/skills` & `firecrawl-cli`: **ISC**
- Upstream `firecrawl/firecrawl` server source is **AGPL-3.0** and is **not** vendored in this plugin; users self-hosting the engine deploy it separately from upstream.
