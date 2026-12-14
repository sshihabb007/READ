---
name: react-bits
description: Browse, select, and install animated React & Next.js components, WebGL/shader backgrounds, micro-interactions, and Sound Lab UI audio from DavidHDev/react-bits (223 components across 4 JS/TS + CSS/Tailwind flavors + 201 Sound Lab presets) via the pre-wired shadcn MCP server or official shadcn/jsrepo CLIs. Use when adding expressive React animations, text effects, shader backgrounds, interactive cards/menus, or micro-interactions to a React or Next.js application.
---

# React Bits (`DavidHDev/react-bits`)

React Bits provides **223 animated React/Next.js components** across five semantic categories — **Text Animations (33)**, **Animations (39)**, **Components (48)**, **Micro (35)**, and **Backgrounds (68)** — plus **201 Sound Lab items** (`SoundEngine` + 200 procedural interface/video sounds). Every component installs cleanly as source code into the user's project in one of four flavors: **`TS-TW`**, **`TS-CSS`**, **`JS-TW`**, or **`JS-CSS`**.

> **License boundary (`MIT + Commons Clause v1.0`):** React Bits components, tools, and sounds are free to use in personal and commercial applications, websites, and products (including paid ones), **provided you do not sell, sublicense, or redistribute the components, tools, or sounds themselves** (alone, in a bundle, or as a port). Always install components directly from the official registry (`https://reactbits.dev/r/{name}.json`) into the target application rather than copying them into reusable component packs.

## Workflow (Always Follow This Order)

### 1. Detect the Target Project Stack First
Before choosing a flavor or running any install command, inspect the user's project directory so you match their exact language (`TS` vs `JS`), styling (`TW` vs `CSS`), package manager (`npm`/`pnpm`/`yarn`/`bun`), and `components.json` registry status:

```bash
node ~/.gemini/config/plugins/react-bits/scripts/react_bits.mjs detect --dir <project-dir> --json
```

### 2. Search & Shortlist Candidates (MCP or Offline CLI)
- **If `components.json` has `@react-bits` configured:** Use the pre-wired **`shadcn` MCP server** tools directly (`list_items_in_registries`, `search_items_in_registries`, `view_items_in_registries`, `get_add_command_for_items`, `get_audit_checklist`) targeting `registries: ["@react-bits"]`.
- **Works in ANY project (even without `components.json`):** Use the bundled zero-dependency offline metadata CLI:

```bash
# Search components by mood, visual effect, or category
node ~/.gemini/config/plugins/react-bits/scripts/react_bits.mjs search "aurora background" --category Backgrounds
node ~/.gemini/config/plugins/react-bits/scripts/react_bits.mjs search "scroll reveal" --category TextAnimations
node ~/.gemini/config/plugins/react-bits/scripts/react_bits.mjs search "click" --include-sounds

# Filter by existing animation dependency (avoid adding Three.js when GSAP/Motion is already installed)
node ~/.gemini/config/plugins/react-bits/scripts/react_bits.mjs search "" --dep gsap --limit 25

# Inspect exact description, docs URL, peer deps, and live registry file list
node ~/.gemini/config/plugins/react-bits/scripts/react_bits.mjs info SplitText --variant TS-TW --live
```

### 3. Apply Motion Restraint & Performance Discipline
Before installing, consult `references/motion-and-performance.md` and follow React Bits' own design principles:
1. **Two or three signature effects per page max.** Heavy animations compete for user attention and GPU frames.
2. **Match existing dependencies first.** Prefer CSS / `motion` / `gsap` components if the app doesn't already bundle `three` or `ogl`, unless a WebGL hero shader is specifically requested.
3. **Plan mobile & `prefers-reduced-motion` fallbacks.** Swap GPU-heavy WebGL backgrounds (`Ballpit`, `LiquidChrome`, `FluidGlass`, `Aurora`, `Dither`) for lighter CSS gradients or static backdrops on narrow viewports or when `prefers-reduced-motion: reduce` is active.
4. **Keep text readable.** Ensure contrast meets WCAG AA over animated backgrounds (add subtle scrims/vignettes behind foreground copy).

### 4. Register `@react-bits` (Optional, Additive) & Install Cleanly
To enable `@react-bits/<Component>-<VARIANT>` shorthand and the `shadcn` MCP server inside a project with `components.json`:

```bash
# Preview first, then additively update components.json (creates components.json.react-bits.bak)
node ~/.gemini/config/plugins/react-bits/scripts/react_bits.mjs setup-registry --dir <project-dir> --dry-run
node ~/.gemini/config/plugins/react-bits/scripts/react_bits.mjs setup-registry --dir <project-dir>
```

Generate and run the exact official CLI install command matching the detected project flavor and package manager:

```bash
node ~/.gemini/config/plugins/react-bits/scripts/react_bits.mjs install-cmd SplitText --dir <project-dir>
```

Typical commands:
- **With `@react-bits` in `components.json`:** `npx shadcn@latest add @react-bits/SplitText-TS-TW`
- **Direct URL (no `components.json` registry edit needed):** `npx shadcn@latest add https://reactbits.dev/r/SplitText-TS-TW.json`
- **Via `jsrepo`:** `npx jsrepo@latest add https://reactbits.dev/r/SplitText-TS-TW`
- **Sound Lab preset:** Install `SoundEngine-TS` (or `-JS`) plus the desired sound (e.g., `npx shadcn@latest add https://reactbits.dev/r/SoundPebble-TS.json`).

### 5. Verify Wiring, Styles & Accessibility
After installation:
1. Confirm required runtime packages (`gsap`, `@gsap/react`, `motion`, `three`, `ogl`, `matter-js`, etc.) and TypeScript types (`@types/three`, `@types/matter-js`) were installed.
2. For `*-CSS` variants, verify the sibling `./<Component>.css` stylesheet was placed beside the component file and imported cleanly.
3. For Next.js App Router (`rsc: true`), ensure interactive/animated components (and wrappers calling browser/WebGL APIs) have `'use client'` at the top of the file.
4. If using `shadcn` MCP, run `get_audit_checklist` and verify the rendered page builds cleanly (`npm run build` / typecheck) and respects `prefers-reduced-motion`.

## Free Companion Tools & Official Ports
- **5 Free Browser Tools (`https://reactbits.dev/tools`):** Background Studio, Center Stage (3D device mockups/launch demos), Shape Magic (3D logo marks), Texture Lab (160 photo/video styles), and Sound Lab (200 UI/video sounds).
- **Non-React projects:** Direct users to the official ports — **Vue Bits** (`https://vue-bits.dev/`), **Svelte Bits** (`https://sveltebits.xyz/`), and **Solid Bits** (`https://solid-bits.dev/`).

## Reference Guides
- `references/mcp-and-cli.md` — `shadcn` MCP setup, `components.json` registry wiring, `shadcn` vs `jsrepo`, package manager flags, and Next.js / Tailwind v4 notes.
- `references/motion-and-performance.md` — Category cheat sheet, dependency/bundle-weight tiers, GPU & mobile fallback patterns, and WCAG/reduced-motion guardrails.
