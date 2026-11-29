# Unslop (`unslop`)

Packaged from **unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir))** ([`heydamir/unslop`](https://github.com/heydamir/unslop)) for the REA Enhanced Antigravity Pack.

- **Skill:** `unslop` — Audits vibecoded, AI-looking UI screens for slop tells (purple gradients, glows, emoji labels, shouty copy, uneven spacing, glossy blobs), sets a 5-line product-derived creative direction, and executes 9 ordered design-director redline passes (Spacing, Color, Icons, Copy, Type, Layout, Details, Visuals, Motion) across React, Next.js, Vue, Svelte, Tailwind, or plain HTML/CSS.
- **How It Works:** `skills/unslop/` (including `SKILL.md`, `references/*`, `references/refs/*.webp`, `agents/openai.yaml`, and `scripts/snapshot.mjs`, `scripts/story.mjs`, `scripts/story-path.mjs`) is packaged **unmodified** from upstream `heydamir/unslop`.
- **Optional Prerequisites (for live-site snapshots & story videos):**
  - **Live-site snapshotting (`scripts/snapshot.mjs`):** Node.js + Playwright (`npm install -D playwright && npx playwright install chromium`, or point `CHROME_PATH` at an existing Chrome/Chromium binary when `playwright`/`playwright-core` is resolvable from the working project).
  - **Story video rendering (`scripts/story.mjs`):** Playwright + `ffmpeg` available on `PATH`.
- **License & Attribution:**
  - Licensed under **Creative Commons Attribution 4.0 International (CC BY 4.0)** — see full upstream [`LICENSE`](./LICENSE) and [`CITATION.cff`](./CITATION.cff).
  - Credit: Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), [github.com/heydamir/unslop](https://github.com/heydamir/unslop), [heydamir.design/unslop](https://heydamir.design/unslop).
  - Packaged as a standalone companion plugin separate from REA's MIT core.
