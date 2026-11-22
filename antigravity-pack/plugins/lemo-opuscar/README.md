# Lemo-Opuscar (`lemo-opuscar`)

Packaged from **Lemo-Opuscar by Lemomo (LemoLab)** ([`lemomo-ai/lemo-opuscar`](https://github.com/lemomo-ai/lemo-opuscar), `v2.0.0`) for the REA Enhanced Antigravity Pack.

- **Skill:** `lemo-opuscar` — Direct and produce short films made entirely in code across **99 film styles** in 15 categories (Edit & Documentary, Painting & Illustration, Sketch & Board, Traditional Crafts, Print & Printmaking, Graphic & Type, Line Diagrams, Cartoons, Games, Film & Tape, Screens & Interfaces, Light & Lines, 3D & Miniature, Instruments & Evidence, Data & Maps), or customize/create your own reusable styles in `~/lemo-my-styles/`.
- **How It Works:** `skills/lemo-opuscar/SKILL.md` and `skills/lemo-opuscar/scripts/setup.sh` are packaged **unmodified** from upstream `plugin/skills/lemo-opuscar/`. On first invocation, `setup.sh` creates a lightweight sparse clone of `lemomo-ai/lemo-opuscar` in `~/lemo-opuscar` (fetching guides, `core/` rendering/audio tools, and all 99 `STYLE.md` specs while skipping heavy demo media until requested via `setup.sh demo <slug>`).
- **System Prerequisites:** Node.js 20+, FFmpeg 7+, Python 3.11+ (or `uv`), and a POSIX `sh` shell (on Windows, Git Bash `sh.exe` is bundled with Git for Windows).
- **License & Attribution:**
  - Code (`scripts/setup.sh`, `core/`, `tools/`): **MIT License** ([`LICENSES/MIT.txt`](./LICENSES/MIT.txt)).
  - Docs (`SKILL.md`, guides, `STYLE.md`, `DEMO.md`): **Creative Commons Attribution-NonCommercial 4.0 International** ([CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/), [`LICENSES/CC-BY-NC-4.0.txt`](./LICENSES/CC-BY-NC-4.0.txt)), with Lemomo's additional irrevocable permission allowing commercial and client films made with the library (see full upstream [`LICENSE`](./LICENSE)).
  - Packaged as a standalone companion plugin separate from REA's MIT core.
