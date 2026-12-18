# Flow MCP — Antigravity Plugin (`GTAI-1/flow-mcp`)

Packaged from **[GTAI-1/flow-mcp](https://github.com/GTAI-1/flow-mcp)** (`v0.1.0`, pinned commit `d8bace39`, ISC License): local stdio MCP server (**23 tools**) and localhost **Flow Studio** control panel (`http://127.0.0.1:8787`) that drives Google Flow (`flow.google.com`) through a dedicated Chrome profile using your Google account's Flow credits.

## What's Inside
- **SHA-256-Verified Runtime (`scripts/install-runtime.mjs`):** Downloads pinned `GTAI-1/flow-mcp` archive, verifies SHA-256, installs locked npm deps, and compiles TypeScript into `~/.gemini/config/mcp-runtimes/flow-mcp/v0.1.0/dist/{index,login,studio}.js`.
- **Pre-Wired Local Stdio MCP (`mcp_config.template.json`):** Wires `flow-mcp` automatically via `node <mcp-runtimes>/flow-mcp/v0.1.0/dist/index.js` (does NOT launch Chrome on Antigravity startup; Chrome launches lazily only when Flow tools or `login.js` are invoked).
- **Antigravity Skill (`skills/flow-mcp/SKILL.md`):** Encodes `flow_status`-first workflow, credit estimation before queuing, `flow_wait` task polling without double-charging, Nano Banana 0-credit keyframes, Kokoro local narration, transcript-before-captions confirmation, and FFmpeg assembly.

## One-Time Google Sign-In
Before running Flow generation tools, sign in once manually in the dedicated Chrome profile (`~/.flow-mcp/chrome-profile`):

```bash
node ~/.gemini/config/mcp-runtimes/flow-mcp/v0.1.0/dist/login.js
```

Sign in to Google by hand, open or create a Flow project, and keep that Chrome window open while generating. To open the local web control panel standalone:

```bash
node ~/.gemini/config/mcp-runtimes/flow-mcp/v0.1.0/dist/studio.js
```

## Optional Local Tools
- **FFmpeg** (`winget install Gyan.FFmpeg` / `brew install ffmpeg`): required for `flow_assemble`, `flow_narrate`, and `flow_captions`.
- **whisper.cpp** (`whisper-cli` on `PATH`): required for `flow_transcribe` and `flow_captions`.
- **Kokoro TTS:** Downloads its local voice engine & model (~500 MB) into `~/.flow-mcp` automatically on the first `flow_narrate` call.

## License
ISC License ([LICENSE](./LICENSE), Copyright © 2026 GTAI-1).
