# Claude-Mem — Antigravity Companion Plugin

Bundles 13 curated persistent-memory and structural-exploration skills from [`thedotmack/claude-mem`](https://github.com/thedotmack/claude-mem) (`v17.1.1`, **Apache-2.0**, preserving upstream `LICENSE` and `NOTICE`), paired with an additive Antigravity runtime setup helper.

## Curated Skills (13)

- **Core Memory & Recall:** `mem-search`, `how-it-works`, `request-progress`, `owner-goals`, `knowledge-agent`
- **Reports & Handoffs:** `timeline-report`, `weekly-digests`, `handoff`, `standup`
- **Operations & Code Exploration:** `backup-setup`, `cloud-sync`, `mode-creator`, `smart-explore`

## Activate Live Antigravity Hooks, Worker & MCP

The live `claude-mem` background worker (`http://localhost:37777`), SQLite/Chroma store, MCP server, and Antigravity lifecycle hooks (`~/.gemini/config/hooks.json`) require Bun (`>=1.1.31`) and are activated explicitly via the upstream installer:

```bash
# Preview planned backup & install command without modifying files
node antigravity-pack/plugins/claude-mem/scripts/setup-runtime.mjs --dry-run

# Back up Antigravity MCP/hooks configs and run official claude-mem Antigravity install
node antigravity-pack/plugins/claude-mem/scripts/setup-runtime.mjs

# Check worker & hook health afterward
npx -y claude-mem@17.1.1 doctor
npx -y claude-mem@17.1.1 antigravity-cli status
```

After setup, open `http://localhost:37777` to select your LLM observer provider (`claude`, `codex`, `gemini`, `openrouter`, or `host`) and restart Antigravity to load the new hooks and MCP server.
