# Earshot — Procedural SFX & Acoustic Audio Reasoning Plugin

Packages [Leonxlnx/earshot](https://github.com/Leonxlnx/earshot) (`v1.0.0`) as a standalone Google Antigravity plugin with an isolated Python virtual-environment MCP runtime (`earshot mcp`, 20 tools), two agent skills (`earshot` and `real-sound`), and two sound-generation commands (`commands/make.md` and `commands/make-set.md`).

## What Is Included

- **MCP Server (`earshot`)**: Runs `earshot mcp` (with `EARSHOT_THREADS=3`) from an isolated virtual environment under `~/.gemini/config/mcp-runtimes/earshot/v1.0.0/` (requires Python 3.10–3.13; zero global Python pollution).
- **Skill (`earshot`)**: Complete workflow in `skills/earshot/SKILL.md` for synthesizing single sounds (`make`), cohesive sound families (`make_set` for `ui`, `game`, `arcade`, `film`), recipe building (`build`), film sound banks (`sfx` / `kit`), and audio listening/critique.
- **Skill (`real-sound`)**: End-to-end launch-film & motion-video soundtrack production kit in `skills/real-sound/` (cue lists, licensing/credits audit scripts, deterministic Python mixer/mastering/QA scripts, 5-lens critic prompt templates, and video muxing).
- **Commands (`commands/make.md`, `commands/make-set.md`)**: Ready-made prompts for single-sound and sound-set generation.
- **Runtime Installer (`scripts/install-runtime.mjs`)**: Downloads the pinned `Leonxlnx/earshot` GitHub source archive (`7a7f7c5c70d4a763a1eca4b3666af7c77e313f97`), verifies its SHA-256 digest before extraction, and installs `earshot[mcp]` into the isolated runtime venv. (Note: `earshot` on PyPI is an unrelated package; the installer only installs from the SHA-256-verified GitHub archive.)

## Base vs. Optional Listening Models

By default, `npm run setup:antigravity-pack` installs `earshot[mcp]` (~350 MB, CPU-only, zero ML model download), which enables all 922 procedural & learned catalogue designs, sound sets, recipes, the 252-sound film bank, kits, packs, and the 20-tool MCP server.

If you also want Earshot's local CLAP + AudioSet listening/critique models (`describe`, `match`, `rank`, `compare`, `ab`, `realness`, `timeline`, `critique`, `profile`, `make --listen`, `build` ears — adds CPU PyTorch + Transformers + Librosa + Matplotlib/Pillow and downloads ~1.1 GB / ~2.2 GB on disk on first listening call):

```bash
node antigravity-pack/plugins/earshot/scripts/install-runtime.mjs --with-listen
```

## Notes for Windows & `real-sound`

- For `real-sound` Python helper scripts (`mix.py`, `master.py`, `qa.py`, `audit.py`, `credits.py`), pass the managed venv Python as `{{PY}}`:
  - Windows: `~/.gemini/config/mcp-runtimes/earshot/v1.0.0/Scripts/python.exe`
  - macOS / Linux: `~/.gemini/config/mcp-runtimes/earshot/v1.0.0/bin/python`
- `.wav` and `.flac` work out of the box with no external binaries. Exporting `.ogg`, `.mp3`, `.m4a`, or `.webm` (or reading audio from video files) requires `ffmpeg` on `PATH`.

## Licensing

Upstream `Leonxlnx/earshot` is licensed under the **MIT License** (`LICENSE`). Packaged as a standalone companion plugin separate from REA's MIT core.
