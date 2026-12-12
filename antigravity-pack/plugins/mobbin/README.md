# Mobbin (Antigravity Companion Plugin)

Official **Mobbin** plugin packaged from [`mobbin/skills`](https://github.com/mobbin/skills) (`v1.5.0`, MIT) and [`mobbin/mobbin-mcp-server`](https://github.com/mobbin/mobbin-mcp-server) (`https://api.mobbin.com/mcp`).

## What Is Included

- **Streamable HTTP MCP server (`mcp_config.json`):** Connects Antigravity to `https://api.mobbin.com/mcp` (no local install or API key needed — opens a browser window for Mobbin OAuth on first use).
- **4 Official Skills:**
  - `best-practices` — Mobbin capabilities, connection checks, and skill routing rules.
  - `search` — Semantic search best practices for `search_screens`, `search_flows`, and `search_sections`.
  - `redesign-screen` — Evidence-backed screen redesign workflow using real production app references, HTML reference/before-after/variation boards, and bundled `scripts/embed-images.py`.
  - `plain-writing` — Plain, human designer prose pass scoped to Mobbin skill outputs.

## Verification

```bash
node antigravity-pack/plugins/mobbin/tests/test_mobbin_bundle.mjs
```
