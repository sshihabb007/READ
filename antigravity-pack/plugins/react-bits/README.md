# React Bits — Antigravity Plugin (`DavidHDev/react-bits`)

Official Antigravity integration for **[React Bits](https://reactbits.dev)** (`https://github.com/DavidHDev/react-bits`, pinned commit `c58b18c2`): **223 animated React/Next.js components** across 5 categories (`TextAnimations`, `Animations`, `Components`, `Micro`, `Backgrounds`) in 4 flavors (`TS-TW`, `TS-CSS`, `JS-TW`, `JS-CSS`), plus **201 Sound Lab items**.

## What This Plugin Provides
1. **Pre-wired Local `shadcn` stdio MCP Server (7 tools):** Uses `shadcn` pre-installed in `~/.gemini/config/mcp-runtimes` (`node <mcp-runtimes>/node_modules/shadcn/dist/index.js mcp`) — matching React Bits' official Antigravity MCP docs (`src/docs/McpServer.jsx`) with zero cold `npx` download delay.
2. **Offline-Searchable Metadata CLI (`scripts/react_bits.mjs`):** Zero-dependency Node.js helper + factual metadata catalog (`data/catalog.json`) that searches all 223 components and 201 Sound Lab presets even in projects without `components.json`, detects project TS/JS + Tailwind/CSS flavor & package manager, and additively registers `@react-bits` in `components.json` with a backup.
3. **Antigravity Skill (`skills/react-bits/SKILL.md`):** Guides component selection, motion restraint (2–3 effects/page), dependency-tier selection, mobile/`prefers-reduced-motion` fallbacks, and clean `shadcn`/`jsrepo` installation.

## Quick Commands

```bash
# Detect project language (TS/JS), styling (TW/CSS), package manager, and components.json state
node ~/.gemini/config/plugins/react-bits/scripts/react_bits.mjs detect --dir .

# Search components offline by keyword, category, or dependency
node ~/.gemini/config/plugins/react-bits/scripts/react_bits.mjs search "aurora" --category Backgrounds
node ~/.gemini/config/plugins/react-bits/scripts/react_bits.mjs search "button" --category Micro
node ~/.gemini/config/plugins/react-bits/scripts/react_bits.mjs info SplitText --variant TS-TW --live

# Additively add "@react-bits": "https://reactbits.dev/r/{name}.json" to components.json (with .bak backup)
node ~/.gemini/config/plugins/react-bits/scripts/react_bits.mjs setup-registry --dir . --dry-run
node ~/.gemini/config/plugins/react-bits/scripts/react_bits.mjs setup-registry --dir .

# Generate the exact official install command for the current project
node ~/.gemini/config/plugins/react-bits/scripts/react_bits.mjs install-cmd SplitText --dir .
```

## License Compliance
This plugin wrapper is **MIT**-licensed and **does NOT bundle or redistribute any React Bits component source code, tools, or Sound Lab audio/code**. Components and sounds are always installed directly from the official upstream registry (`https://reactbits.dev/r/{name}.json`), governed by David Haz's **[MIT + Commons Clause License Condition v1.0](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md)** (free for personal & commercial applications/websites/products; no reselling or redistributing the components, tools, or sounds themselves).
