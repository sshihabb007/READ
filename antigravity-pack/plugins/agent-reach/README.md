# Agent Reach Companion Plugin

Packages [`Panniantong/agent-reach`](https://github.com/Panniantong/agent-reach) (**v1.6.3**, MIT): a read-only JSON CLI giving AI agents structured access to **14 channels** (default: GitHub, YouTube, Bilibili, V2EX, Web; optional: Reddit, Xiaohongshu, Xueqiu, LinkedIn, Boss Zhipin, Xiaoyuzhou; experimental: Twitter/X, Facebook, Instagram).

## Security & Runtime Provenance

- Installed into an isolated Python venv at `~/.gemini/config/mcp-runtimes/agent-reach/v1.6.3/` directly from the SHA-256-verified GitHub release archive (`v1.6.3/agent-reach.zip`).
- **Never installed from PyPI** (the unrelated PyPI package named `agent-reach` is explicitly avoided per upstream security guidance).
- Strictly read-only: never posts, comments, likes, messages, or asks for user passwords.

## Quick Commands

```bash
# Preview isolated runtime install
node scripts/install-runtime.mjs --dry-run

# Inspect channel readiness locally (no network calls)
~/.gemini/config/mcp-runtimes/agent-reach/v1.6.3/Scripts/agent-reach.exe doctor --text

# List all channels, actions, and parameters
~/.gemini/config/mcp-runtimes/agent-reach/v1.6.3/Scripts/agent-reach.exe channels
```
