# Headroom — LLM Context Compression & Retrieval Plugin

Packages [Headroom](https://github.com/headroomlabs-ai/headroom) (`headroom-ai` `v0.45.0`, **Apache-2.0**) as a standalone Google Antigravity plugin with an isolated Python virtual-environment MCP runtime (`headroom mcp serve`) and the official `headroom` skill.

## What Is Included

- **MCP Server (`headroom`)**: Runs `headroom mcp serve` with `HEADROOM_OFFLINE=1` from an isolated virtual environment under `~/.gemini/config/mcp-runtimes/headroom/v0.45.0/` (requires Python 3.11+, uses prebuilt `cp310-abi3` PyPI wheels with verified SHA-256 digests — zero Rust toolchain needed).
  - `headroom_compress` — Compress large logs, JSON, search results, or tool outputs while retaining errors, stack traces, and outliers (caches originals locally for 1 hour).
  - `headroom_retrieve` — Retrieve original uncompressed content by hash, optionally filtered by `query`.
  - `headroom_stats` — View session compression and token-savings telemetry.
- **Skill (`headroom`)**: Official `skills/headroom/SKILL.md` for integrating `headroom-ai` into Python/TypeScript LLM apps plus `references/mcp.mdx` for on-demand MCP usage.
- **Runtime Installer (`scripts/install-runtime.mjs`)**: Downloads the platform-matched `headroom-ai==0.45.0` `cp310-abi3` wheel from PyPI, verifies its SHA-256 digest before installation, and installs it with the `[mcp]` dependencies into the isolated runtime venv.

## Licensing

Licensed under **Apache License 2.0** (preserving upstream `LICENSE` and `NOTICE`), packaged as a standalone companion plugin separate from REA's MIT core.
