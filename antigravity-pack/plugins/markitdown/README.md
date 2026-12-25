# MarkItDown — Document & URI to Markdown Plugin

Packages [Microsoft MarkItDown](https://github.com/microsoft/markitdown) (`v0.1.10`, **MIT**) and the official `markitdown-mcp` server (`v0.0.1a9`) as a standalone Google Antigravity plugin with an isolated Python virtual-environment runtime.

## What Is Included

- **MCP Server (`markitdown`)**: Runs `markitdown-mcp` over STDIO with `MARKITDOWN_ENABLE_PLUGINS=false` from `~/.gemini/config/mcp-runtimes/markitdown/v0.1.10/` (requires Python 3.10–3.14; SHA-256-verified PyPI wheels).
  - `convert_to_markdown(uri)` — Converts `http:`, `https:`, `file:`, and `data:` URIs to clean Markdown (PDF, PowerPoint, Word, Excel, HTML, CSV, JSON, XML, ZIP, EPUB, audio metadata, YouTube URLs).
- **Skill (`markitdown`)**: Playbook in `skills/markitdown/SKILL.md` covering MCP usage, CLI/Python API, selective extras, when to choose `markitdown` vs `anydoc`, and security guidance.
- **Runtime Installer (`scripts/install-runtime.mjs`)**: Downloads the pinned `markitdown==0.1.10` and `markitdown-mcp==0.0.1a9` wheels from PyPI, verifies both SHA-256 digests, and installs `markitdown[all]` + `markitdown-mcp` into an isolated venv.

## Licensing

Licensed under the **MIT License** (Copyright Microsoft Corporation; see `LICENSE`), packaged as a standalone companion plugin separate from REA's MIT core.
