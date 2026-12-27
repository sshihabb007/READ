# Self-Hosting Firecrawl (`firecrawl/firecrawl`)

This plugin runs `firecrawl-mcp` locally over stdio and never vendors AGPL-3.0 server code. You can connect the same MCP server and CLI to your own self-hosted [`firecrawl/firecrawl`](https://github.com/firecrawl/firecrawl) deployment at any time.

## 1. Quick Local Docker Compose Start

1. Clone an exact release tag of [`firecrawl/firecrawl`](https://github.com/firecrawl/firecrawl) (avoid floating `main` in production).
2. Create a root `.env` matching the variables referenced by `docker-compose.yaml`:

```env
PORT=3002
HOST=0.0.0.0
USE_DB_AUTHENTICATION=false
# Optional LLM provider for structured extraction / agent features:
# OPENAI_API_KEY=
# OLLAMA_BASE_URL=http://host.docker.internal:11434/api
# Optional admin route bearer key (leave unset to disable /admin routes):
# BULL_AUTH_KEY=
```

3. Start the baseline stack (API on port `3002`, workers, Playwright service, Redis, RabbitMQ, and NuQ PostgreSQL):

```bash
docker compose up -d
curl -s http://localhost:3002/test
```

## 2. Connect This Plugin's MCP Server & CLI to Your Self-Hosted Instance

Set `FIRECRAWL_API_URL` in your OS environment (never hardcode secrets inside `mcp_config.json`):

```bash
# macOS / Linux
export FIRECRAWL_API_URL="http://localhost:3002"

# Windows PowerShell
$env:FIRECRAWL_API_URL = "http://localhost:3002"
```

- Restart Antigravity so the `firecrawl` stdio MCP server inherits `FIRECRAWL_API_URL`.
- For CLI calls, `firecrawl --api-url http://localhost:3002 scrape "https://example.com"` (or the `FIRECRAWL_API_URL` env var) targets your local instance directly.

## 3. Production Hardening Checklist

- **Authentication & TLS:** Keep the default unauthenticated `USE_DB_AUTHENTICATION=false` stack strictly on localhost or a private VPC; provision DB auth, TLS termination, and network ACLs before exposing externally.
- **Persistence:** The root Compose file defines no persistent volumes for NuQ PostgreSQL, Redis, or RabbitMQ—add explicit volumes and backup schedules for durable deployments.
- **Private ports:** Keep PostgreSQL, Redis, RabbitMQ, and worker ports unpublished.
- **SSRF / Proxy isolation:** If routing scrapes through `PROXY_SERVER`, isolate the egress proxy outside your internal network and block loopback, RFC 1918, and link-local metadata ranges (`169.254.169.254`) after DNS resolution. Keep `ALLOW_LOCAL_WEBHOOKS` unset in production.
- **Admin routes:** Only set `BULL_AUTH_KEY` with a high-entropy secret and restricted network access.
