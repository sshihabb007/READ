# Conductor OSS (Antigravity Companion Plugin)

Official **Conductor OSS** durable workflow and AI agent orchestration plugin packaged from:
- [`conductor-oss/conductor`](https://github.com/conductor-oss/conductor) (`v3.34.10`, Apache-2.0) — Open-source durable workflow & AI agent execution engine (created at Netflix).
- [`conductor-oss/conductor-skills`](https://github.com/conductor-oss/conductor-skills) (`v1.8.0`, Apache-2.0) — Official `conductor` skill, 17 deep reference guides, workflow/agent examples across Python/TypeScript/Java/C#, and zero-dependency `scripts/conductor_api.py`.
- [`conductor-oss/conductor-cli`](https://github.com/conductor-oss/conductor-cli) (`v0.1.9`, Apache-2.0) — Prebuilt standalone native Go CLI binary, SHA-256 verified and installed to `~/.gemini/config/mcp-runtimes/conductor-oss/v0.1.9/conductor(.exe)`.

Packaged under the plugin directory `conductor-oss` so it coexists cleanly alongside [`gemini-conductor`](../gemini-conductor/README.md) (Spec-Driven Development).

## Quick Start

```bash
# Preview standalone conductor-cli v0.1.9 install (no files written)
node antigravity-pack/plugins/conductor-oss/scripts/install-runtime.mjs --dry-run

# Verify the pre-installed CLI
~/.gemini/config/mcp-runtimes/conductor-oss/v0.1.9/conductor --version

# Start a local Conductor OSS server (requires Java 25+ or Docker)
#   conductor server start
#   # or: docker run -p 8080:8080 conductoross/conductor:latest
```

## Verification

```bash
node antigravity-pack/plugins/conductor-oss/tests/test_conductor_oss_bundle.mjs
```
