# Video Editing Skill — Antigravity Plugin (`v1.0.0`)

Packaged from **[social-media-skills/video-editing-skill](https://github.com/social-media-skills/video-editing-skill)** (`v1.0.0`, pinned commit `f94d0517`, MIT License): edit talking-head videos (YouTube, courses, product demos, video podcasts, vlogs) with word-level transcription, silence/filler/retake cutting, plan-before-render approval, jump-cut punch-ins, audio leveling, SRT captions, YouTube chapters, optional burned-in Poppins captions or 9:16 vertical cropping, cut-review sheets (`cuts.jpg`), and optional WoopSocial publishing.

## What's Inside
- **Skill Playbook:** `skills/video-editing-skill/SKILL.md` + `references/editing-rules.md` & `references/woopsocial.md`.
- **4 Python Scripts:** `check_setup.py`, `transcribe.py`, `edit_video.py`, `upload_parts.py`.
- **Open-Licensed Caption Fonts:** `Poppins-Bold.ttf` & `Poppins-ExtraBold.ttf` (`OFL-Poppins.txt`, SIL OFL 1.1).
- **Isolated Python Venv (`scripts/install-runtime.mjs`):** Automatically provisions `pillow` into `~/.gemini/config/mcp-runtimes/video-editing-skill/v1.0.0/`.

## Optional Local Transcription (`faster-whisper`)
By default, transcription works with an existing `.srt`/`.vtt` (`--from`), `GROQ_API_KEY`, or `OPENAI_API_KEY`. To install free offline local `faster-whisper` into the isolated venv:

```bash
node antigravity-pack/plugins/video-editing-skill/scripts/install-runtime.mjs --with-whisper
```

## Requirements
- `ffmpeg` and `ffprobe` on `PATH` (`winget install ffmpeg` on Windows, `brew install ffmpeg` on macOS, `apt install ffmpeg` on Linux).

## License
MIT License (`LICENSE`), plus SIL Open Font License 1.1 (`fonts/OFL-Poppins.txt`) for the bundled Poppins font files.
