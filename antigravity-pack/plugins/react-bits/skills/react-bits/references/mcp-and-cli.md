# React Bits — MCP Server & CLI Reference

## 1. Pre-Wired `shadcn` MCP Server in Antigravity
Installing the REA Antigravity Companion Pack automatically pre-installs `shadcn` into `~/.gemini/config/mcp-runtimes` and wires the local stdio MCP server in `~/.gemini/config/plugins/react-bits/mcp_config.json`:

```json
{
  "mcpServers": {
    "shadcn": {
      "command": "<node>",
      "args": ["<mcp-runtimes>/node_modules/shadcn/dist/index.js", "mcp"]
    }
  }
}
```

### Tools Exposed by `shadcn mcp` (7 Tools)
1. `get_project_registries` — Reads configured registries from the workspace's `components.json`.
2. `list_items_in_registries` — Lists items from configured registries (pass `registries: ["@react-bits"]`).
3. `search_items_in_registries` — Fuzzy searches registry names and descriptions.
4. `view_items_in_registries` — Inspects specific items (`["@react-bits/SplitText-TS-TW"]`).
5. `get_item_examples_from_registries` — Fetches usage examples/demos where published.
6. `get_add_command_for_items` — Emits the exact `shadcn` CLI add command.
7. `get_audit_checklist` — Returns a post-install verification checklist.

> **Important:** `shadcn mcp` reads `components.json` in the active workspace directory. If a project does not yet have `"@react-bits"` configured in `components.json`, either run `node ~/.gemini/config/plugins/react-bits/scripts/react_bits.mjs setup-registry --dir <project>` or use the bundled offline `react_bits.mjs` CLI (which works in every workspace without requiring `components.json`).

## 2. Adding `@react-bits` to `components.json`
Add the official registry template to `components.json`:

```json
{
  "registries": {
    "@react-bits": "https://reactbits.dev/r/{name}.json"
  }
}
```

Or run the safe additive helper (always creates `components.json.react-bits.bak` before editing):

```bash
node ~/.gemini/config/plugins/react-bits/scripts/react_bits.mjs setup-registry --dir . --dry-run
node ~/.gemini/config/plugins/react-bits/scripts/react_bits.mjs setup-registry --dir .
```

## 3. Component Naming & 4 Flavor Variants
- **Component docs URLs** use kebab-case (e.g., `https://reactbits.dev/text-animations/split-text`).
- **CLI & registry identifiers** use PascalCase plus a flavor suffix: `<Component>-<LANG>-<STYLE>`:
  - `TS-TW` — TypeScript + Tailwind CSS
  - `TS-CSS` — TypeScript + plain CSS stylesheet
  - `JS-TW` — JavaScript + Tailwind CSS
  - `JS-CSS` — JavaScript + plain CSS stylesheet
- **Sound Lab identifiers** use PascalCase plus language suffix: `<SoundName>-TS` or `<SoundName>-JS` (e.g. `SoundEngine-TS`, `SoundPebble-TS`).

## 4. CLI Matrix Across Package Managers

| Package Manager | `shadcn` (`@react-bits` configured) | `shadcn` (Direct URL — no registry config) | `jsrepo` |
| :--- | :--- | :--- | :--- |
| **npm** | `npx shadcn@latest add @react-bits/<Name>-<Variant>` | `npx shadcn@latest add https://reactbits.dev/r/<Name>-<Variant>.json` | `npx jsrepo@latest add https://reactbits.dev/r/<Name>-<Variant>` |
| **pnpm** | `pnpm dlx shadcn@latest add @react-bits/<Name>-<Variant>` | `pnpm dlx shadcn@latest add https://reactbits.dev/r/<Name>-<Variant>.json` | `pnpm dlx jsrepo@latest add https://reactbits.dev/r/<Name>-<Variant>` |
| **yarn** | `yarn dlx shadcn@latest add @react-bits/<Name>-<Variant>` | `yarn dlx shadcn@latest add https://reactbits.dev/r/<Name>-<Variant>.json` | `yarn dlx jsrepo@latest add https://reactbits.dev/r/<Name>-<Variant>` |
| **bun** | `bunx --bun shadcn@latest add @react-bits/<Name>-<Variant>` | `bunx --bun shadcn@latest add https://reactbits.dev/r/<Name>-<Variant>.json` | `bunx --bun jsrepo@latest add https://reactbits.dev/r/<Name>-<Variant>` |

## 5. Common Integration Gotchas
- **Next.js App Router:** Add `'use client';` to components using React hooks, GSAP/Motion timelines, ResizeObserver, Canvas, or WebGL (`three`/`ogl`), and guard `window`/`document` accesses inside `useEffect`.
- **Plain CSS Variants (`*-CSS`):** The registry emits `<Component>.css` as `registry:file` targeted alongside the component so relative `./<Component>.css` imports resolve automatically. Verify the CSS file landed next to `<Component>.tsx`/`.jsx`.
- **Tailwind CSS v4:** React Bits upstream targets Tailwind v4 (`tailwindcss@^4`). If installing into a Tailwind v3 project, inspect any v4-only utility classes (e.g., `bg-linear-to-*` vs `bg-gradient-to-*`, arbitrary `@keyframes` utilities) and adapt them cleanly.
- **TypeScript DevDependencies:** Components using `three` or `matter-js` also need `@types/three` or `@types/matter-js` in `devDependencies`.
