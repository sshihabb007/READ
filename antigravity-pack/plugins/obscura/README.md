# Obscura — Pure-Rust + V8 Headless Browser Engine, CDP & MCP Plugin

Packages [h4ckf0r0day/obscura](https://github.com/h4ckf0r0day/obscura) (pinned release `v0.2.8`, Apache-2.0) as a standalone Google Antigravity plugin with SHA-256 verified prebuilt binaries, an auto-wired stdio MCP server (`obscura mcp`), the upstream `obscura` skill, and bundled MCP/environment reference guides.

## What Is Included

- **1 Skill (`skills/obscura/SKILL.md`)** + 2 upstream reference docs (`references/mcp-server.md`, `references/environment-variables.md`):
  - Guides CLI (`obscura fetch`, `obscura scrape`), CDP (`obscura serve` for Puppeteer/Playwright), native rendering (PNG screenshots, PDF export, activity-driven screencasts), and live MCP browser sessions.
- **Auto-Wired Local Stdio MCP Server (`obscura`)**:
  - Wired by `npm run setup:antigravity-pack` to launch `<managed-obscura-cli> mcp` over stdio (no Chromium installation or Node.js runtime required).
  - Exposes interactive navigation, compact accessibility snapshots (`browser_snapshot`), Markdown/link/structured extraction, form controls, JS evaluation (`browser_evaluate`), network/console diagnostics, cookies/storage state, multi-tab management, and native `browser_screenshot` / `browser_pdf` tools.
- **SHA-256 Verified Managed Binary Runtime (`~/.gemini/config/mcp-runtimes/obscura/v0.2.8/`)**:
  - Downloads and verifies the official standard rendering release archive (`obscura` + `obscura-worker` + required runtime DLLs) for Windows x64, macOS arm64/x64, and Linux x64/arm64.
  - Note: Private/loopback IP addresses are blocked by default (SSRF protection). Pass `--allow-private-network` or set `OBSCURA_ALLOW_PRIVATE_NETWORK=1` when testing localhost dev servers.

## Direct Runtime Verification & CLI Usage

```bash
# Preview managed binary resolution (no files written)
node antigravity-pack/plugins/obscura/scripts/install-runtime.mjs --dry-run

# Download, SHA-256 verify, and install Obscura v0.2.8 into ~/.gemini/config/mcp-runtimes/obscura/v0.2.8/
node antigravity-pack/plugins/obscura/scripts/install-runtime.mjs

# Quick CLI examples (replace path with installed binary or add it to PATH)
~/.gemini/config/mcp-runtimes/obscura/v0.2.8/obscura --version
~/.gemini/config/mcp-runtimes/obscura/v0.2.8/obscura fetch https://example.com --eval "document.title"
~/.gemini/config/mcp-runtimes/obscura/v0.2.8/obscura serve --port 9222
```

## Licensing

Upstream `h4ckf0r0day/obscura` is licensed under the **Apache License 2.0** (`LICENSE`). Packaged as a standalone companion plugin separate from REA's MIT core.
