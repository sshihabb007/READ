# Reanimate — Animation Reverse-Engineering & Frame-by-Frame Cloner Plugin

Packages [NiazMorshed2007/reanimate](https://github.com/NiazMorshed2007/reanimate) (pinned commit `3f7a55a2986a`, MIT) as a standalone Google Antigravity plugin with cross-platform Windows/macOS/Linux runtime provisioning (`install-runtime.mjs`), deterministic virtual-clock capture, WebGL/WebGPU/Three.js GPU tracing, easing/spring curve fitting, and frame-by-frame visual diff sheets.

## What Is Included

- **1 Skill (`skills/reanimate/SKILL.md`)**:
  - End-to-end 6-step motion cloning workflow (Scope → Setup → Capture → Motion Spec → Build → Frame-by-Frame Verify & Iterate → Report) across three fidelity levels: `motion-faithful` (default), `pixel-faithful`, and `mixed`.
- **5 Technical Reference Guides (`skills/reanimate/references/`)**:
  - `capture.md` (live site, video/GIF, canvas/3D, Lottie/Rive capture recipes)
  - `analysis.md` (motion spec table templates and frame reading)
  - `implementation.md` (CSS, Framer Motion, GSAP, Three.js implementation patterns & reduced motion)
  - `webgl.md` (deterministic `--clock virtual`, `--gl` shader/uniform/scene-graph tracing, worker seeding)
  - `verify.md` (activity-curve timing error, pixel mismatch thresholds, and round-by-round fix playbook)
- **8 Bun/TypeScript Tool Scripts + 2 In-Page Tracers (`skills/reanimate/scripts/`)**:
  - `capture.ts`, `frames.ts`, `compare.ts`, `easing.ts`, `gl.ts`, `sheet.ts`, `lib.ts`, `setup.sh`, plus `inpage/clock.js` and `inpage/gl-hooks.js`.
  - Cross-platform enhancements for REA Antigravity Pack: `lib.ts` resolves `ffmpeg.exe` on Windows (and `REANIMATE_FFMPEG` / managed runtime fallback), and `capture.ts` uses `pathToFileURL` so Windows local HTML paths work identically to macOS/Linux.
- **Isolated Managed Bun Runtime (`~/.gemini/config/mcp-runtimes/reanimate/v1.0.0/`)**:
  - Provisioned automatically by `npm run setup:antigravity-pack` (or directly via `node antigravity-pack/plugins/reanimate/scripts/install-runtime.mjs`) and linked into `~/.gemini/config/plugins/reanimate/skills/reanimate/scripts/node_modules` so plugin reinstalls never wipe installed dependencies.

## Runtime Prerequisites & Usage

Requires [Bun](https://bun.sh) 1.1+.

```bash
# Preview managed runtime installation (no files written)
node antigravity-pack/plugins/reanimate/scripts/install-runtime.mjs --dry-run

# Provision Bun dependencies + Playwright Chromium into ~/.gemini/config/mcp-runtimes/reanimate/v1.0.0/
node antigravity-pack/plugins/reanimate/scripts/install-runtime.mjs

# Run any helper script directly with Bun
bun ~/.gemini/config/plugins/reanimate/skills/reanimate/scripts/capture.ts --help
bun ~/.gemini/config/plugins/reanimate/skills/reanimate/scripts/compare.ts --help
bun ~/.gemini/config/plugins/reanimate/skills/reanimate/scripts/easing.ts --help
bun ~/.gemini/config/plugins/reanimate/skills/reanimate/scripts/gl.ts --help
```

## Licensing

Upstream `NiazMorshed2007/reanimate` is licensed under the **MIT License** (`LICENSE`). Packaged as a standalone companion plugin separate from REA's MIT core.
