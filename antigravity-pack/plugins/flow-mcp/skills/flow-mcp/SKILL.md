---
name: flow-mcp
description: Drive Google Flow (flow.google.com) locally via the pre-wired flow-mcp stdio MCP server (23 tools) and localhost Flow Studio panel using your own Google AI Flow credits instead of pay-per-use APIs. Generate Omni 1.2 Flash / Veo 3.1 video clips and free 2K Nano Banana stills, manage consistent characters and chained shots, browse 39 film-technique presets, record local Kokoro or Gemini narration, transcribe/burn captions, and assemble multi-scene MP4s with FFmpeg. Use whenever the user asks to generate Google Flow videos/images, chain shots, narrate, caption, or assemble clips with flow-mcp.
---

# Flow MCP (`GTAI-1/flow-mcp`)

`flow-mcp` drives **Google Flow** (`flow.google.com`) through a dedicated local Chrome profile over CDP (`127.0.0.1:9333`), plus an authenticated localhost **Flow Studio** control panel (`http://127.0.0.1:8787`), local **Kokoro** TTS narration, **whisper.cpp** captioning, and **FFmpeg** video assembly. All outputs land under `~/flow-mcp-out/<project>/`.

## Mandatory Operating Rules

1. **Always call `flow_status` first.** Check whether the dedicated Flow Chrome window is signed in, a Flow project is open, which plan is active, and how many credits remain. If `flow_status` returns a hint (e.g. not signed in or no project open), relay it to the user and stop before queuing work.
2. **One-time manual sign-in (never automate passwords or bypass challenges):** If the user hasn't signed in yet, instruct them to run:
   ```bash
   node ~/.gemini/config/mcp-runtimes/flow-mcp/v0.1.0/dist/login.js
   ```
   Sign in to Google by hand in that dedicated Chrome window, open or create a Flow project, and leave the window open (display must stay awake while generating).
3. **Quote credits before spending them:** Tell the user the expected credit total **before** calling `flow_generate` on anything that costs credits. Respect `max_credits` (default 25) and ask before raising it.
   - **Nano Banana (images):** `0` credits at 2K — use freely to create keyframes, character portraits, and product stills before paying for video.
   - **Omni 1.2 Flash (default video, 3–15s):** 720p is 3 credits/s up to 10s, then 6 credits/s past 10s (360p drafts cost 1/3 as much).
   - **Veo 3.1 - Lite:** 10 credits, fixed 8s.
4. **Handle long-running calls safely (never pay twice!):**
   - No MCP tool blocks past ~45s. If a reply contains `still_working: true` and a `task_id`, **do NOT repeat the call** — pass `task_id` to `flow_wait` until `finished: true`.
   - If a clip generated in Flow but no local file arrived, call `flow_download` (free) — never re-generate and spend credits twice.
   - If an image batch reports failed scenes, call `flow_retry` with its job ID so only failed scenes re-run.
5. **Confirm transcripts before burning captions:** Always call `flow_transcribe` first, show the user the transcript, flag misheard names or joined words, wait for confirmation/corrections, and only then call `flow_captions` once with the agreed `text`.

## 23 Pre-Wired MCP Tools

- **Session & Queue:** `flow_status`, `flow_new_project`, `flow_wait`, `flow_cancel`, `flow_retry`, `flow_assets`, `flow_download`, `flow_trash`
- **Generation & Continuity:** `flow_generate` (batch all scenes in one call for clean numbering & chaining), `flow_edit`, `flow_extend`, `flow_continue` (Flow agent mode when locking both start frame and character/product reference), `flow_agent_images`, `flow_techniques` (39 camera/shot/transition presets)
- **Characters & Presenter:** `flow_character`, `flow_character_edit`, `flow_characters`, `flow_presenter`
- **Audio, Captions & Assembly:** `flow_voices`, `flow_narrate` (free local Kokoro 28 voices by default, or optional Gemini TTS via `GEMINI_API_KEY` — never paste keys into chat), `flow_transcribe`, `flow_captions` (local `whisper.cpp` + Chrome + FFmpeg), `flow_assemble` (local FFmpeg clip join + music + timed `voice_lines`)

## Prompt Craft (From Built-In Playbook)
- Order every scene prompt as: **subject & action → shot size & camera move → location → visual style → lighting → sound/dialogue**.
- One continuous shot and one explicit camera move per scene; repeat full character/product visual descriptions in every scene (Flow has no memory across scenes).
- Put spoken lines directly inside a second-by-second timeline tied to physical actions, and specify `aspect_ratio` on every scene for `9:16` vertical videos.

## Local Control Panel & Optional Dependencies
- **Flow Studio UI:** Opens automatically on `http://127.0.0.1:8787` while the MCP server runs, or launch standalone via `node ~/.gemini/config/mcp-runtimes/flow-mcp/v0.1.0/dist/studio.js`.
- **Optional local tools:** `ffmpeg` (`winget install Gyan.FFmpeg` / `brew install ffmpeg`) for `flow_assemble`, `flow_narrate`, and `flow_captions`; `whisper-cli` (`whisper.cpp`) on `PATH` for `flow_transcribe` and `flow_captions`.
- **Important notice:** `flow-mcp` automates Google Flow's web UI at human pace (25–70s between generations) without bypassing any anti-bot challenge; use on your own Google account at your own discretion.
