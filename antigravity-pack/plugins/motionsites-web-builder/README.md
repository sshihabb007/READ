# MotionSites Web Builder — Antigravity Plugin (`v2.0.0`)

Packaged from **[Motionsites-AI/claude-skill](https://github.com/Motionsites-AI/claude-skill)** (`v2.0.0`, pinned commit `a57e6d24`): build award-level, cinematic landing pages, hero sections, and precision prompts for Lovable, Bolt, v0, Cursor, Manus, Kimi, or Google AI Studio — starting from finished studio references and real media, then verifying with a screenshot-and-fix QA loop.

## What's Inside
- **Skill Playbook (`skills/motionsites-web-builder/SKILL.md`):** 6-step workflow (Read brief → Pick ONE reference design → Make it yours → Build → Look once, fix what matters → Deliver).
- **13 Reference & Technique Guides (55+ Working Recipes, MIT):**
  - `references/craft.md` — Type scale, tracking, spacing, color, motion timing, and copy rules with exact numbers.
  - `references/review.md` — Blocking QA checks + 10-criterion jury rubric (aim for ≥ 8 average, no score under 7).
  - `references/spec-template.md`, `references/builders.md`, `references/assets.md` — Prompt specs for Lovable, Bolt, v0, Cursor, Manus, AI Studio, and Kimi.
  - `references/techniques/` — `INDEX.md`, `3d-and-webgl.md`, `depth-and-interaction.md`, `layout-and-ui.md`, `scroll.md`, `surfaces-and-buttons.md`, `type-and-text-motion.md`, and `video-and-media.md`.
- **Look-and-Fix QA Script (`skills/motionsites-web-builder/scripts/shoot.py`, MIT):** Captures `desktop.png` (`1440x900`), `desktop-early.png` (`0.35s` first-paint flash check), and `mobile.png` (`390x844`) plus a JSON QA report (console errors, failed requests, horizontal overflow, broken images/videos, loaded fonts). Supports Playwright (preferred) and falls back to headless Chrome on Windows/macOS/Linux.
- **Local Upstream Reference Designs & Media Shelf (Hydrated on Install):** When you run `npm run setup:antigravity-pack` (or `node antigravity-pack/plugins/motionsites-web-builder/scripts/install-runtime.mjs`), the SHA-256-verified installer fetches your personal copy of the **16 free reference designs** (`examples/`) and **76 hero background videos + 7 numbered visual contact sheets** (`media/`) directly from the official `Motionsites-AI/claude-skill` GitHub archive into `~/.gemini/config/mcp-runtimes/motionsites-web-builder/v2.0.0/` and hydrates `~/.gemini/config/plugins/motionsites-web-builder/skills/motionsites-web-builder/`.

## Optional Upgrades
- **Full QA metrics in `shoot.py`:** `pip install playwright && python -m playwright install chromium` (or use Antigravity's pre-wired `playwright-qa` / `chrome-devtools-plugin` MCP servers).
- **MotionSites Unlimited MCP:** If you connect the official MotionSites MCP server, the skill automatically uses `find_designs`, `get_prompt`, and `find_backgrounds` against the full 500+ library.

## License
Preserves upstream [LICENSE](./LICENSE) verbatim:
1. **MIT License:** `SKILL.md`, `references/**`, `scripts/shoot.py`, and the Antigravity plugin packaging/hydrator scripts.
2. **© MotionSites (Clause 2):** `examples/` and `media/` are **not** redistributed in this Git repository; they are fetched directly from upstream onto your machine during setup for building personal and client websites with this skill.
