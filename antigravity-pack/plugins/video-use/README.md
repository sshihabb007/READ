# Video Use — Antigravity Plugin (`browser-use/video-use` `v0.1.0`)

Packaged from **[browser-use/video-use](https://github.com/browser-use/video-use)** (`v0.1.0`, pinned commit `43cfc566`, MIT License): conversation-driven video editing powered by raw word-level transcripts, on-demand filmstrip/waveform timeline inspection, lossless per-segment FFmpeg rendering, PTS-shifted overlay animations (HyperFrames / Remotion / Manim), and mandatory self-eval QA.

## What's Inside
- **2 Collision-Free Skills:**
  - `video-use` (`skills/video-use/SKILL.md`) — Full conversational video-editing workflow with 12 non-negotiable production correctness rules (subtitles last, per-segment lossless `-c copy` concat, 30ms audio fades, `setpts=PTS-STARTPTS+T/TB` overlays, output-timeline `master.srt`, strategy confirmation before cutting, and self-eval cut boundary inspection).
  - `video-use-manim` (`skills/video-use-manim/SKILL.md`, disambiguated from `ecc-ops-business`'s on-demand `manim-video`) — 3Blue1Brown-style mathematical/technical animation pipeline with **14 Manim reference guides** (`animation-design-thinking`, `animations`, `camera-and-3d`, `decorations`, `equations`, `graphs-and-data`, `mobjects`, `paper-explainer`, `production-quality`, `rendering`, `scene-planning`, `troubleshooting`, `updaters-and-trackers`, `visual-design`).
- **6 Python Editing Helpers (`skills/video-use/helpers/`):**
  - `transcribe.py` / `transcribe_batch.py` — ElevenLabs Scribe verbatim word-level + diarized + audio-event transcription (cached per source).
  - `pack_transcripts.py` — Packs raw Scribe JSON into compact phrase-level `takes_packed.md`.
  - `timeline_view.py` — Filmstrip + waveform PNG drill-down at cut boundaries and decision points.
  - `grade.py` — FFmpeg filter-chain color grading presets and custom filters.
  - `render.py` — Per-segment extract → grade → 30ms fades → lossless concat → PTS-shifted overlays → `master.srt` burned last (`--preview` 720p mode included).
- **Isolated Python Runtime (`scripts/install-runtime.mjs`):** Provisions `requests`, `librosa`, `matplotlib`, `pillow`, and `numpy` into `~/.gemini/config/mcp-runtimes/video-use/v0.1.0/`.

## Setup Notes
- **ElevenLabs API Key (for Scribe transcription):** Export `ELEVENLABS_API_KEY` in your environment or place `ELEVENLABS_API_KEY=...` in `~/.gemini/config/plugins/video-use/skills/video-use/.env` (preserved automatically across pack reinstalls; never commit `.env`).
- **FFmpeg:** Requires `ffmpeg` and `ffprobe` on `PATH` (optional `yt-dlp` for URL ingestion).
- **Optional Manim installation:** `node antigravity-pack/plugins/video-use/scripts/install-runtime.mjs --with-manim` (or install lazily inside an animation slot).

## License
MIT License ([LICENSE](./LICENSE), Copyright © 2026 Browser Use).
