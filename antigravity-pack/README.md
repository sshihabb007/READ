# REA Enhanced — Antigravity Companion Pack

This `enhanced007` branch pairs **REA (`rea-agents` v7.1.0)** with a curated, zero-collision ecosystem of **70 Google Antigravity Plugins**, **536 Skills** (**240 active by default** + **296 on-demand**), **283 Specialist Subagents** (**48 active by default** + **235 on-demand**), **17 MCP Servers**, and **14 pre-installed local CLI/venv/Bun runtimes** — covering reverse engineering, security auditing, on-demand LSP semantic code navigation & refactoring, persistent cross-session memory, reversible LLM context compression, GitHub Spec Kit & Conductor spec-driven development, durable workflow & AI agent orchestration, evidence-backed reliability runtime & recursive agent harnessing, official Anthropic skill/MCP/frontend/playground/math toolkits, Gemini 3 multimodal research, GUI-to-CLI generation, academic writing & prose humanization, safe Windows 10/11 storage cleanup, VoltAgent's 172 on-demand specialist subagents across 10 engineering/infra/AI/product/research categories, clean-room architecture, full-stack TDD, award-grade UI craft & cinematic landing pages (`awwwards` + `motionsites-web-builder`), Mobbin production app references, React Bits animated components & shadcn MCP, searchable design-system intelligence, frame-by-frame web/WebGL animation cloning, comprehensive SEO & GEO-first AI search optimization, lightweight Rust headless browser automation, E2E browser QA, document & URI-to-Markdown conversion (`anydoc` + `markitdown`), procedural sound-effects & audio design, and conversational/programmatic/agentic video editing & Google Flow production (`flow-mcp`, `video-use`, `video-editing-skill`, `hyperframes`, `remotion-suite`, `openmontage-studio`).

---

## Ecosystem at a Glance

| Layer | Count | Active by Default | Details |
| :--- | :---: | :---: | :--- |
| **REA Core (`rea-agents` v7.1.0)** | 1 | Yes | `rea` MCP server (**289 MCP tools**, **231 CLI commands**, **6 prompts**, skill **v64**) + Antigravity/Gemini CLI/Claude Code/shared skill installer |
| **Bundled Modular Plugins** | **70** | **55** (`15` on-demand) | Zero-collision packages in `antigravity-pack/plugins/` deployed to `~/.gemini/config/plugins/` |
| **Agent Skills** | **536** | **240** (+296 on-demand) | Progressive-disclosure `SKILL.md` playbooks (loaded on demand when triggered) |
| **Specialist Subagents** | **283** | **48** (+235 on-demand) | Dedicated role agents across security, architecture, code review, verification/impact auditing, comprehensive SEO & GEO audits, DB, QA, a11y, C#, PHP, Bengali, polyglot/AI/ops/Anthropic extras, and 10 on-demand VoltAgent specialist packs (172 subagents) |
| **MCP Servers** | **17** | **14** (+3 on-demand / opt-in) | `rea`, `craft-anything` (320 Rust tools), `spec-kit` (7 Python SDD tools), `headroom` (3 Python context-compression/retrieval tools), `markitdown` (Python `convert_to_markdown` URI/doc MCP), `mobbin` (HTTP OAuth — 600k+ UI screens), `shadcn` (7 Node.js React Bits & registry tools), `obscura` (Rust+V8 headless browser), `playwright`, `chrome-devtools`, `ffmpeg-skill` (42 Python tools), `earshot` (20 Python SFX/audio tools), `flow-mcp` (23 Node.js Google Flow / Kokoro / Studio tools), `higgsfield-mcp` (HTTP), plus on-demand `serena` (LSP semantic coding — disabled by default to prevent auto-startup) and opt-in `claude-mem` (21 tools + 5 lifecycle hooks) & `gemini-mcp` (34 Gemini 3 multimodal/research tools) |
| **Local CLI / Venv / Bun Runtimes** | **14** | Yes | Pre-installed in `~/.gemini/config/mcp-runtimes` / per-user app data: `skills` (`v1.9.1`), `@firecrawl/anydoc` (`v0.2.5`), `markitdown` (`v0.1.10` / `markitdown-mcp v0.0.1a9` Python venv), `shadcn` (`v4.24.1`), `@rlabs-inc/gemini-mcp` (`v0.8.1`), `flow-mcp` (`v0.1.0` Node/TS runtime), `spec-kit` (`specify-cli v1.5.0` Python venv), `gravitas` (`v4.0.0` venv), `conductor-oss` (`v0.1.9` native Go CLI), `geo-seo` (`v1.0.0` Python venv), `claude-seo` (`v2.7.1` managed Python venv), `video-editing-skill` (`v1.0.0` Pillow venv), `video-use` (`v0.1.0` Python venv), and `reanimate` (`v1.0.0` Bun/Playwright runtime) |

---

## Quick Install & Setup (Windows / macOS / Linux)

```bash
# 1. Preview planned global Antigravity plugin & MCP runtime actions (no files written)
npm run setup:antigravity-pack -- --dry-run

# 2. Install all 70 plugins & local/remote MCP/CLI/Bun runtimes into ~/.gemini/config/
npm run setup:antigravity-pack

# 3. Optional: Activate live Claude-Mem daemon, 5 Antigravity lifecycle hooks & MCP
#    (backs up existing Antigravity configs first; provisions Bun & uv if missing)
node antigravity-pack/plugins/claude-mem/scripts/setup-runtime.mjs --dry-run
node antigravity-pack/plugins/claude-mem/scripts/setup-runtime.mjs

# 4. Optional: Activate Gemini MCP (requires GEMINI_API_KEY in OS env; presets: minimal|text|image|research|media|full)
node antigravity-pack/plugins/gemini-mcp/scripts/setup-mcp.mjs --dry-run --preset research
node antigravity-pack/plugins/gemini-mcp/scripts/setup-mcp.mjs --enable --preset full

# 5. Optional: Activate GRAVITAS Native enforcement hooks (PreToolUse/PostToolUse/Stop + always-on invariants)
node antigravity-pack/plugins/gravitas/scripts/setup-hooks.mjs --dry-run
node antigravity-pack/plugins/gravitas/scripts/setup-hooks.mjs --enable

# 6. Optional: Provision local Google Research Harness² Python 3.12 demo workspace
node antigravity-pack/plugins/harness2/skills/harness2/scripts/setup-harness2.mjs --dry-run
node antigravity-pack/plugins/harness2/skills/harness2/scripts/setup-harness2.mjs

# 7. Build REA & register REA MCP + skill with Antigravity (and detected clients)
npm run build:cached
node scripts/rea.mjs setup --client antigravity --skill-client antigravity --skill
```

> **Restart Antigravity** after running steps 2, 3, or 5 so the Language Server reloads newly deployed plugins, MCP servers, and lifecycle hooks.
>
> **Claude-Mem provider setup:** After step 3, start the worker and choose an observer LLM provider (`gemini`, `openrouter`, `claude`, `codex`, or `host`) via `npx claude-mem install --setup browser` (or `npx claude-mem start` and visit the local web UI shown in `npx claude-mem doctor`).

### Recommended Antigravity Marketplace Companions
Install these two plugins from the Antigravity Plugins Manager UI to complete the workflow:
- **Superpowers** (`antigravity-plugins-partners/plugin/superpowers`) — `brainstorming` → `writing-plans` → `using-git-worktrees` → `subagent-driven-development` → `test-driven-development` → `systematic-debugging` → `verification-before-completion`
- **Context7** (`antigravity-plugins-partners/plugin/context7`) — Live, version-accurate SDK/framework documentation lookup

### Turning On-Demand Plugins On or Off
Fifteen specialized plugins (`ecc-languages`, `ecc-agentic-ai`, `ecc-ops-business`, `anthropic-official-extras`, `serena`, and all 10 `voltagent-*` subagent packs) ship with `"disabled": true` in `plugin.json` — keeping context lean and preventing Serena's background LSP server from auto-starting until you explicitly need it. Toggle any of them on from Antigravity's **Plugins Manager**, via `agy plugin enable <name>` (e.g., `agy plugin enable voltagent-infra` or `agy plugin enable serena`), or by declaring overrides in `~/.gemini/config/config.json` (which persist across reinstalls):

```json
{
  "plugins": {
    "ecc-languages": { "enabled": true },
    "ecc-agentic-ai": { "enabled": false },
    "ecc-ops-business": { "enabled": false },
    "anthropic-official-extras": { "enabled": false },
    "serena": { "enabled": false }
  }
}
```

---

## Bundled Modular Plugins (`antigravity-pack/plugins/`)

| Plugin | Ver | Skills | Subagents | MCP / Runtime | State | License | Purpose |
| :--- | :---: | :---: | :---: | :--- | :---: | :---: | :--- |
| **`rea-security-forensics`** | `1.0.0` | 13 | 1 | — | Active | MIT | Master `rea-end-to-end-pipeline` playbook + 12 Trail of Bits binary/APK/crypto/variant/YARA/static-analysis skills + `rea-security-auditor` |
| **`craft-anything`** | `0.6.1` | 1 | 0 | `craft-anything` (stdio Rust) | Active | MIT / Apache-2.0 | Pure-Rust clean-room & deep reverse-engineering engine (`github.com/storytold/craft-anything`, 320 tools): PE/ELF/Mach-O disassembler & decompiler, .NET/DEX/Wasm/firmware/PCAP/SQLite decoders, durable investigation memory |
| **`architecture-studio`** | `1.0.0` | 4 | 1 | — | Active | MIT | 5-phase EventStorming `system-design`, `interactive-architecture-diagram`, `layered-architecture-diagram`, `documentation-and-adrs` + `system-architect` |
| **`engineering-craft`** | `1.0.0` | 20 | 3 | — | Active | MIT | Curated Addy Osmani & Vercel Labs SDLC, API design, incremental dev, UI craft, React/Next & Core Web Vitals skills + 3 review/QA/perf subagents |
| **`ecc-core`** | `2.2.3` | 32 | 15 | — | Active | MIT | Active core from [`affaan-m/ecc`](https://github.com/affaan-m/ecc): 15 zero-overlap specialist subagents + Database, Backend, C#/.NET, PHP/Laravel, Python, Windows E2E, DevOps, OWASP 2025, Bengali NLP & Eval skills |
| **`ecc-languages`** | `2.2.3` | 80 | 26 | — | On-demand | MIT | Polyglot expansion from `affaan-m/ecc`: Go, Rust, C++, Java/Spring/Quarkus, Kotlin, Swift/Apple, Flutter/Dart, Vue/Nuxt/Angular, Rails, Perl, F#, Godot & UI motion |
| **`ecc-agentic-ai`** | `2.2.3` | 118 | 24 | — | On-demand | MIT | Agentic & AI expansion from `affaan-m/ecc`: autonomous loops, multi-model councils, GAN/eval harnesses, PyTorch/MLE, scientific DBs, OSINT & deep research |
| **`ecc-ops-business`** | `2.2.3` | 86 | 7 | — | On-demand | MIT | Ops & domain expansion from `affaan-m/ecc`: Cisco/VLAN/WireGuard, ClickHouse, DeFi/EVM security, HIPAA, supply chain, SEO, content, social & investor ops |
| **`claude-code-setup`** | `1.0.1` | 1 | 0 | — | Active | Apache-2.0 | Official Anthropic `claude-automation-recommender` (`anthropics/claude-plugins-official`): read-only codebase analyzer recommending tailored hooks, subagents, skills, plugins, and MCP servers |
| **`frontend-design`** | `1.1.1` | 1 | 0 | — | Active | Apache-2.0 | Official Anthropic `frontend-design` (`anthropics/claude-plugins-official`): distinctive, production-grade web UI craft avoiding generic AI templates |
| **`skill-creator`** | `1.0.0` | 1 | 0 | Python eval/packaging helpers | Active | Apache-2.0 | Official Anthropic `skill-creator` (`anthropics/claude-plugins-official`): skill authoring, eval benchmarking, interactive HTML eval viewer, description optimization, and packaging |
| **`playground`** | `1.0.0` | 1 | 0 | — | Active | Apache-2.0 | Official Anthropic `playground` (`anthropics/claude-plugins-official`): self-contained single-file interactive HTML explorers (`code-map`, `concept-map`, `data-explorer`, `design-playground`, `diff-review`, `document-critique`) |
| **`mcp-server-dev`** | `1.0.0` | 3 | 0 | — | Active | Apache-2.0 | Official Anthropic MCP dev suite (`anthropics/claude-plugins-official`): `build-mcp-server`, `build-mcp-app`, and `build-mcpb` + 17 reference guides |
| **`claude-md-management`** | `1.0.0` | 1 | 0 | — | Active | Apache-2.0 | Official Anthropic `claude-md-improver` (`anthropics/claude-plugins-official`): audits and refines repository `CLAUDE.md` / `AGENTS.md` instruction files |
| **`anthropic-official-extras`** | `1.0.0` | 11 | 6 | — | On-demand | Apache-2.0 | On-demand Apache-2.0 official Anthropic extras (`anthropics/claude-plugins-official`): `plugin-dev` (7 authoring skills + 3 agents), `project-artifact`, `math-olympiad`, and `math-proof` (`siege`/`solo` + 3 proof agents) |
| **`claude-mem`** | `17.1.1` | 13 | 0 | `claude-mem` (opt-in via `setup-runtime.mjs`) | Active | Apache-2.0 | Persistent cross-session memory (`github.com/thedotmack/claude-mem`): 13 curated skills + live Bun/SQLite/Chroma worker, 21 MCP tools, and 5 Antigravity lifecycle hooks |
| **`headroom`** | `0.45.0` | 1 | 0 | `headroom` (stdio Python) | Active | Apache-2.0 | Reversible LLM context optimization & CCR retrieval (`github.com/headroomlabs-ai/headroom`, `headroom-ai`): offline local stdio MCP (`headroom_compress`, `headroom_retrieve`, `headroom_stats`) plus proxy/SDK/CLI playbook |
| **`harness2`** | `0.1.0` | 1 | 0 | `setup-harness2.mjs` (`uv` helper) | Active | Apache-2.0 | Google Research recursive agent harnessing (`github.com/google-research/harness2`, arXiv:2610.14224): 8-component contrastive Propose–Probe–Compose optimization + JobBench/LAB/WorkBuddy-Bench guides |
| **`gravitas`** | `4.0.0` | 2 | 3 | `gravitas` CLI venv + opt-in hooks | Active | MIT | Evidence-backed agent reliability runtime (`github.com/udaysharmadev/Gravitas`): 6 invariants, task contracts, `gravitas` + `gravitas-highstakes` skills, `impact-auditor`/`investigator`/`verifier` subagents, and opt-in Native hooks (`setup-hooks.mjs`) |
| **`spec-kit`** | `1.5.0` | 10 | 0 | `spec-kit` (`specify mcp` stdio Python + CLI venv) | Active | MIT | Official GitHub Spec-Driven Development (`github.com/github/spec-kit`, `specify-cli v1.5.0`): `spec-kit` guide + 9 native `speckit-*` workflow skills (`constitution`, `specify`, `clarify`, `plan`, `tasks`, `analyze`, `checklist`, `implement`, `converge`), SHA-256-verified isolated Python venv, and 7-tool stdio MCP server |
| **`gemini-conductor`** | `0.3.0` | 6 | 0 | Antigravity modal rule + `resume.py` | Active | Apache-2.0 | Spec-Driven Development (`github.com/gemini-cli-extensions/conductor`): `conductor-setup`, `conductor-new-track`, `conductor-implement`, `conductor-status`, `conductor-review`, `conductor-revert` + `rules/conductor_antigravity.md` |
| **`conductor-oss`** | `1.8.0` | 1 | 0 | `conductor` Go CLI (`v0.1.9`) + `conductor_api.py` | Active | Apache-2.0 | Durable workflow & AI agent orchestration (`github.com/conductor-oss/conductor` `v3.34.10` + `conductor-skills` + `conductor-cli`): `conductor` skill, 17 references, Python/TS/Java/C# agent & workflow examples, 40-rule optimizer, and standalone SHA-256-verified CLI |
| **`cli-anything`** | `0.4.0` | 2 | 0 | `cli-anything-hub` (optional `pip`) | Active | Apache-2.0 | HKUDS CLI-Anything (`github.com/HKUDS/CLI-Anything`, arXiv:2606.03854): `cli-anything` GUI-to-CLI harness builder (`HARNESS.md`, 5 commands, 8 guides, 3 Python scripts) + `cli-hub-meta-skill` |
| **`serena`** | `2.1.0` | 1 | 0 | `serena` (stdio Python LSP — on-demand) | On-demand | **GPL-3.0 / MIT** | Oraios Serena (`github.com/oraios/serena`): LSP-powered semantic symbol overview/search, cross-file reference tracing, atomic `replace_symbol_body` / `rename_symbol` refactoring, and project memories using `--context=antigravity` (disabled by default to avoid auto-startup; enable when needed) |
| **`gemini-mcp`** | `0.8.1` | 1 | 0 | `gemini-mcp` (opt-in via `setup-mcp.mjs`) | Active | MIT | RLabs Gemini 3 multimodal & research MCP (`github.com/rlabs-inc/gemini-mcp`, 34 tools / 18 groups): Deep Research, 4K Nano Banana Pro image gen/edit, Veo video, 30-voice TTS, YouTube/PDF/URL analysis, Google Search, Python exec, context caching |
| **`vercel-skills`** | `1.9.1` | 1 | 0 | `skills` CLI (in `mcp-runtimes`) | Active | MIT | Official open agent skills CLI & `find-skills` discovery workflow (`github.com/vercel-labs/skills`, `skills.sh`) with native Antigravity targeting (`-a antigravity`) |
| **`anydoc`** | `0.2.5` | 1 | 0 | `@firecrawl/anydoc` CLI (in `mcp-runtimes`) | Active | MIT | Fast Rust document-to-Markdown converter (`github.com/firecrawl/anydoc`): `convert-documents-to-markdown` for Word, PowerPoint, Excel, OpenDocument, RTF, EPUB, CSV, and PDF |
| **`markitdown`** | `0.1.10` | 1 | 0 | `markitdown-mcp` (stdio Python venv) | Active | MIT | Microsoft MarkItDown (`github.com/microsoft/markitdown`, `v0.1.10` + `markitdown-mcp v0.0.1a9`): `convert_to_markdown(uri)` for PDF, Office, HTML, CSV, JSON, XML, ZIP, EPUB, audio metadata, YouTube URLs, and `http`/`https`/`file`/`data` URIs |
| **`academic-writing-skills`** | `2.1.0` | 2 | 0 | 19 Python audit scripts | Active | MIT | Evidence-safe academic manuscript drafting & peer-review suite (`github.com/WenyuChiou/academic-writing-skills`): `academic-writing-skills` + `paper-review`, 30 section/domain overlays, and citation/prose/consistency auditors |
| **`humanize-writing`** | `2.0.0` | 1 | 0 | — | Active | MIT | Editorial AI-tell detector & natural prose rewriter (`github.com/jpeggdev/humanize-writing`): based on Wikipedia's "Signs of AI writing" guide with bundled `ai-tells.md` reference |
| **`humanize-writing-skill`** | `1.0.0` | 1 | 0 | — | Active | MIT | 3-pass writing humanizer & voice calibrator (`github.com/lguz/humanize-writing-skill`, disambiguated skill name): catches vocabulary, structure, and tone tells using bundled AI patterns dictionary and voice profiles |
| **`humanizer`** | `4.0.0` | 1 | 0 | — | Active | MIT | Self-contained AI-prose de-staging skill (`github.com/blader/humanizer`): removes staged openers, not-X-but-Y contrasts, forced triads, one-line closers, inflated claims, and stock AI vocabulary without altering meaning |
| **`windows-safe-cleanup`** | `1.0.0` | 1 | 0 | Zero-dep PowerShell 5.1+ audit/cleanup scripts | Active | MIT | Audit-first Windows 10/11 storage auditor & allowlist-only optional-cache cleaner: multi-drive read-only forensic audit, `DryRun`-default cleanup across `G1`–`G6` + optional `G7`–`G9`, Zero-Touch `C:\Windows`/Registry guard, NTFS ReparsePoint/junction safety, hardlink-aware `uv`/`pnpm` pruning, `_MEI*`/PFRO/2h Temp guards, and before/after integrity checks |
| **`replica-suite`** | `1.0.0` | 11 | 0 | — | Active | MIT | Clean-room app-cloning lifecycle (`replica-recon` → `architect` → `design` → `build` → `backend` → `test` → `diff` → `entrepreneur` → `brand` → `launch` → `deploy`) + 6 stdlib Python tools |
| **`unslop`** | `1.0.0` | 1 | 0 | Playwright snapshot helper | Active | **CC-BY-4.0** | Anti-AI-slop UI design-director redline skill (`github.com/heydamir/unslop`): 9 ordered craft passes, live-site snapshotting, and optional before/after story videos |
| **`awwwards`** | `1.9.0` | 1 | 0 | — | Active | MIT | Jury-standard web design & real-browser audit (`github.com/SandroHub013/awwwards-skill`): Design 40 / Usability 30 / Creativity 20 / Content 10 rubric, 8-phase build method, 19 guides, GSAP/Lenis & WebGL templates |
| **`motionsites-web-builder`** | `2.0.0` | 1 | 0 | `shoot.py` QA script + SHA-256 local asset cache | Active | **MIT / © MotionSites** | Cinematic landing page & hero builder (`github.com/Motionsites-AI/claude-skill`): 13 MIT guides with 55+ recipes (3D/WebGL, liquid glass, scroll stories, kinetic type), look-and-fix QA rubric + `shoot.py`, and SHA-256-verified local hydration of 16 free designs & 76 hero videos/contact sheets |
| **`mobbin`** | `1.5.0` | 4 | 0 | `mobbin` (Streamable HTTP OAuth) | Active | MIT | Official Mobbin UI/UX design references (`github.com/mobbin/skills` + `mobbin-mcp-server`, 600,000+ real app screens): `best-practices`, `search`, `redesign-screen` (with HTML boards & `embed-images.py`), and `plain-writing` |
| **`ui-ux-pro-max`** | `2.15.0` | 1 | 0 | Zero-dep Python 3 CLI (`search.py`) | Active | MIT | Searchable UI/UX design intelligence (`github.com/nextlevelbuilder/ui-ux-pro-max-skill`): 80 styles, 194 palettes & reasoning rules, 74 font pairings, 141 UX guidelines, 105 icons, 20 GSAP presets, 25 charts, W3C DTCG/CSS tokens, HTML previews, and 23 stacks |
| **`reanimate`** | `1.0.0` | 1 | 0 | `reanimate` Bun/Playwright runtime | Active | MIT | Frame-by-frame animation reverse-engineering & cloner (`github.com/NiazMorshed2007/reanimate`): deterministic `--clock virtual` capture, WebGL/WebGPU/Three.js `--gl` shader & scene-graph tracing, easing/spring curve fitting, and iterative visual diff sheets |
| **`react-bits`** | `1.0.0` | 1 | 0 | `shadcn` (stdio Node.js MCP, 7 tools) + `react_bits.mjs` CLI | Active | **MIT / Upstream MIT+CC** | Official React Bits Antigravity integration (`github.com/DavidHDev/react-bits`, 223 animated React/Next.js components across 5 categories & 4 JS/TS+CSS/TW flavors + 201 Sound Lab presets): pre-wired local `shadcn` MCP, offline metadata catalog & flavor detector, and safe additive `@react-bits` `components.json` setup (zero upstream source redistributed) |
| **`geo-seo`** | `1.0.0` | 17 | 5 | `geo-seo` Python venv | Active | MIT | GEO-first AI search & SEO optimization suite (`github.com/zubair-trabzada/geo-seo-claude` + `geo-seo-master`): 17 skills (`geo`, `geo-seo-master` 2026 Web+AI/Gemini Gem master playbook, audit, citability, AI crawlers, `llms.txt`, brand mentions, platforms, JSON-LD schema, technical, content, reports/PDF, CRM prospect/proposal/compare), 5 parallel audit subagents, and Python utilities |
| **`claude-seo`** | `2.7.1` | 29 | 20 | `claude-seo` managed Python venv + 72 scripts | Active | MIT | Full-spectrum SEO audit & growth engine (`github.com/AgriciDaniel/claude-seo`): `claude-seo` hub + 28 `seo-*` skills (technical, E-E-A-T, schema, sitemaps, CWV/INP, local/Maps, backlinks, GEO, agentic browsing, ecommerce, hreflang, SXO, clustering, drift, Google/GSC/GA4), 20 specialist subagents, and 11 optional extensions |
| **`obscura`** | `0.2.8` | 1 | 0 | `obscura` (stdio Rust+V8 browser) | Active | Apache-2.0 | Pure-Rust + V8 headless browser engine (`github.com/h4ckf0r0day/obscura`): native CSS/SVG/Canvas rendering, screenshots, PDF export, parallel `scrape`, Puppeteer/Playwright CDP server, and built-in stdio/HTTP MCP server without Chromium |
| **`playwright-qa`** | `1.0.0` | 1 | 0 | `playwright` (`@playwright/mcp`) | Active | MIT | Automated Chrome E2E testing, accessibility tree snapshots, and Playwright trace / HAR capture for REA |
| **`chrome-devtools-plugin`** | `0.21.0` | 1 | 0 | `chrome-devtools` (`chrome-devtools-mcp`) | Active | MIT | Live Chrome DevTools Core Web Vitals (LCP/INP/CLS), CPU/memory flamecharts, and runtime network payload inspection |
| **`remotion-suite`** | `4.0.545` | 13 | 0 | — | Active | MIT | Official `@remotion/skills`: `remotion-best-practices` router plus `create`, `markup`, `interactivity`, `studio`, `render`, `maps`, `captions`, `multimedia`, `saas`, `docs`, `license`, and `upgrade` |
| **`hyperframes`** | `0.9.104` | 9 | 0 | — | Active | Apache-2.0 | Official **HyperFrames by HeyGen**: HTML/CSS/GSAP deterministic motion graphics (`hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `remotion-to-hyperframes`, `reverse-any-video`, `style-sampling`, `slideshow`, `figma`) |
| **`ghost-editor`** | `0.3.0` | 1 | 0 | — | Active | MIT | Talking-head raw footage to finished `1080x1920` reels (`github.com/kurbaitaev/ghost-editor`): take selection, pause removal, face tracking, 19 named visual style recipes, approval sheets, and render QA |
| **`video-editing-skill`** | `1.0.0` | 1 | 0 | `video-editing-skill` Pillow Python venv (`--with-whisper` opt-in) | Active | **MIT / OFL-1.1** | Free talking-head editor (`github.com/social-media-skills/video-editing-skill`): silence/filler/retake cutting with plan-before-render approval, jump-cut punch-ins, audio leveling, SRT captions, YouTube chapters, OFL Poppins burned captions, vertical crops & cut-review sheets |
| **`video-use`** | `0.1.0` | 2 | 0 | `video-use` Python venv (`requests`/`librosa`/`matplotlib`/`pillow`/`numpy`) | Active | MIT | Conversation-driven video editor by Browser Use (`github.com/browser-use/video-use`): `video-use` (Scribe transcripts, packed takes, filmstrip/waveform `timeline_view.py`, per-segment grading & lossless concat with PTS-shifted overlays & subtitles last) + disambiguated `video-use-manim` (14 Manim reference guides) |
| **`ffmpeg-skill`** | `4.3.6` | 1 | 0 | `ffmpeg-skill` (stdio Python) | Active | MIT | Local FFmpeg video/audio editor (`github.com/kajisho5/ffmpeg-skill`, 42 zero-dependency stdlib Python tools): loudness, silence removal, captions, HDR-to-SDR, platform checks |
| **`earshot`** | `1.0.0` | 2 | 0 | `earshot` (stdio Python SFX/Audio) | Active | MIT | Procedural SFX synthesis & audio reasoning (`github.com/Leonxlnx/earshot`, 20 MCP tools): 922 catalogue designs, 99 recipe cookbook, 252-sound film bank, `earshot` + `real-sound` launch-film soundtrack toolkit, and optional CLAP/AudioSet listening models |
| **`whisper-captions`** | `1.0.0` | 1 | 0 | — | Active | MIT | Local Whisper / `faster-whisper` / WhisperX auto-captions with bundled Python exporter for `.srt`, `.vtt`, Remotion `.captions.json`, and viral 9:16 `.ass` karaoke/pop subtitles |
| **`yt-dlp-media`** | `1.0.0` | 1 | 0 | — | Active | MIT | Zero-API-key `yt-dlp` video, audio, subtitle, metadata, and time-range clip downloader (`--download-sections`, edit-ready H.264/MP4) with safe shell-free Python helper |
| **`higgsfield-studio`** | `0.14.0` | 10 | 0 | `higgsfield-mcp` (Streamable HTTP) | Active | MIT | `editorial-motion-graphics` (Vox/documentary cutouts) + official Higgsfield Streamable HTTP MCP + all 9 official `higgsfield-ai/skills` (`faceless-video`, `generate`, `soul-id`, `product-photoshoot`, `brandkit`, `marketplace-cards`, `websites`, `youtube-thumbnail`, `video-explainer`) |
| **`flow-mcp`** | `0.1.0` | 1 | 0 | `flow-mcp` (stdio Node.js MCP, 23 tools + Studio UI) | Active | **ISC** | Local Google Flow MCP & Studio (`github.com/GTAI-1/flow-mcp`): drives Flow via a dedicated Chrome profile using your Google Flow credits (Omni 1.2 Flash / Veo 3.1 / free Nano Banana 2K stills, character continuity, 39 techniques, local Kokoro / Gemini narration, whisper.cpp captions & FFmpeg assembly) |
| **`claude-shorts`** | `1.0.0` | 1 | 0 | — | Active | MIT | Interactive 10-step longform-to-shortform pipeline (`github.com/AgriciDaniel/claude-shorts`): faster-whisper transcription, 5-dimension viral scoring, audio-aware boundary snapping, Remotion captions, and export |
| **`openmontage-studio`** | `1.0.0` | 2 | 0 | — | Active | **AGPL-3.0** | Agentic video production studio (`github.com/OpenMontageInc/OpenMontage`): `openmontage` (12 YAML pipelines, 150+ Layer-2 skills, 100+ tools, Backlot storyboard) + `openmontage-reference-analyst` |
| **`lemo-opuscar`** | `2.0.0` | 1 | 0 | — | Active | **MIT / CC-BY-NC-4.0** | 99 code-rendered film styles (`github.com/lemomo-ai/lemo-opuscar`): sparse-clones `~/lemo-opuscar` to direct, draw (canvas/WebGL), score, narrate, and mix short films entirely in code or author custom styles (`~/lemo-my-styles/`) |
| **`voltagent-core-dev`** | `1.0.4` | 0 | 13 | — | On-demand | MIT | VoltAgent Core Dev subagents (`github.com/VoltAgent/awesome-claude-code-subagents`): backend, frontend, fullstack, mobile, API design, GraphQL, WebSockets, microservices, Electron & UI |
| **`voltagent-lang`** | `1.0.4` | 0 | 30 | — | On-demand | MIT | VoltAgent Language Specialists (`VoltAgent/awesome-claude-code-subagents`): TypeScript, Python, Go, Rust, Java, C#, C++, Swift, Kotlin, Flutter, React, Next.js, Vue, Angular, Django, Laravel, Rails, Spring, SQL & PowerShell |
| **`voltagent-infra`** | `1.0.2` | 0 | 17 | — | On-demand | MIT | VoltAgent Infrastructure & Cloud (`VoltAgent/awesome-claude-code-subagents`): Kubernetes, Terraform, Docker, AWS, Azure, GCP, SRE, incident response, networking & DB ops |
| **`voltagent-qa-sec`** | `1.1.5` | 0 | 20 | — | On-demand | MIT | VoltAgent Quality & Security (`VoltAgent/awesome-claude-code-subagents`): `voltagent-code-reviewer` (disambiguated), security auditor, pentester, QA, test automator, chaos, perf, a11y & compliance |
| **`voltagent-data-ai`** | `1.0.2` | 0 | 13 | — | On-demand | MIT | VoltAgent Data & AI (`VoltAgent/awesome-claude-code-subagents`): AI engineer, LLM architect, ML/MLOps, NLP, prompt engineering, data pipelines, data science & PostgreSQL |
| **`voltagent-dev-exp`** | `1.0.4` | 0 | 17 | — | On-demand | MIT | VoltAgent Developer Experience (`VoltAgent/awesome-claude-code-subagents`): CLI/MCP dev, build/deps, git workflow, legacy modernizer, refactoring, docs & DX optimization |
| **`voltagent-domains`** | `1.0.6` | 0 | 18 | — | On-demand | MIT | VoltAgent Specialized Domains (`VoltAgent/awesome-claude-code-subagents`): blockchain, fintech, payments, embedded, IoT, game dev, quant, risk, API docs & `voltagent-seo-specialist` (disambiguated) |
| **`voltagent-biz`** | `1.0.8` | 0 | 21 | — | On-demand | MIT | VoltAgent Business & Product (`VoltAgent/awesome-claude-code-subagents`): product/project management, business analysis, UX research, scrum, technical writing, legal & customer ops |
| **`voltagent-meta`** | `1.0.5` | 0 | 12 | — | On-demand | MIT | VoltAgent Meta-Orchestration (`VoltAgent/awesome-claude-code-subagents`): multi-agent coordinator, workflow orchestrator, context manager, error coordinator, knowledge synthesizer & governance |
| **`voltagent-research`** | `1.0.5` | 0 | 11 | — | On-demand | MIT | VoltAgent Research & Analysis (`VoltAgent/awesome-claude-code-subagents`): research analyst, market/competitive research, trend forecasting, search synthesis & scientific literature |

---

## Where & How to Use Every Capability Properly

Antigravity uses **progressive disclosure**: active skills are discovered automatically when your prompt matches their domain, or you can name any skill, subagent, or MCP server explicitly (e.g., *"Use the `awwwards` skill to audit..."*, *"Delegate to `database-reviewer`..."*, *"Search past sessions with `mem-search`..."*).

### 1. Reverse Engineering, Forensics & Security Auditing

| Tool / Plugin | Where to Use | How to Use Properly |
| :--- | :--- | :--- |
| **REA Core (`rea` MCP, 275 tools + `reverse-engineer-anything` skill)** | Analyzing shipped binaries (PE/ELF/Mach-O), .NET/IL2CPP, Android APKs/DEX/JNI, Electron/JS bundles, Wasm, firmware/UEFI, PCAPs, EVTX logs, SQLite, HAR/Playwright traces | Always start with `binary_session` or `inspect_artifact` before deep tools. Keep observations, derivations, inferences, and unknowns distinct; verify live alignment with `node scripts/rea.mjs doctor --client antigravity --skill`. |
| **`craft-anything`** (`craft-anything` MCP, 320 Rust tools + `craft-anything` skill) | Fast standalone reverse-engineering & clean-room rebuilds without needing external Ghidra/IDA servers, or when you want durable on-disk investigation memory | Start with `core_brief_write` + `core_plan_update`, enable only the toolsets you need via `list_toolsets` → `enable_toolset`, record verified findings (`core_finding_record`), and capture unknowns (`core_unknown_add`) instead of guessing. |
| **`rea-security-forensics`** (13 skills + `rea-security-auditor` subagent) | Authorized security audits, vulnerability hunting, differential PR reviews, YARA detection authoring, crypto timing/zeroization checks, and spec compliance | Always run `audit-context-building` **first** on unfamiliar code before hunting bugs. Pair `differential-review` on diffs, `constant-time-analysis` & `zeroize-audit` on crypto/secrets, `firebase-apk-scanner` on Android APKs, `dwarf-expert` on debug info, `semgrep`/`sarif-parsing`/`variant-analysis` for pattern sweeps, and `rea-end-to-end-pipeline` when reconstructing features from forensics. |
| **`ecc-core` Security Skills** (`web-perimeter-owasp-2025-audit`, `security-bounty-hunter`, `agent-security-hardening`, `mcp-dependency-review`, `laravel-security`) | Pre-launch web perimeter reviews, MCP `.mcp.json` audits before approving third-party servers, and hardening agent pipelines | Run `mcp-dependency-review` **statically** before approving any new repo MCP config (never executes discovered servers). Use `web-perimeter-owasp-2025-audit` for OWASP 2025 coverage. |

### 2. Cross-Session Memory, Harness Engineering & Agent Ecosystem

| Tool / Plugin | Where to Use | How to Use Properly |
| :--- | :--- | :--- |
| **`claude-mem`** (13 skills + `claude-mem` MCP 21 tools + 5 Antigravity hooks) | Recalling decisions/fixes across past sessions, building project knowledge corpora, generating session handoffs or development timeline reports, and AST-level token-saving code search | **Always follow the 3-step `mem-search` workflow:** `search` (compact ~50–100 token index) → `timeline` (chronological context) → `get_observations(ids=[...])` (fetch full details **only** for filtered IDs; reach for `get_tool_uses` only when exact raw output is required). Save durable decisions via `save_memory`. Use `smart-explore` for tree-sitter AST outlines before reading huge files, `handoff` to generate `HANDOFF.md`, `standup` to compare worktrees/branches, `timeline-report` / `weekly-digests` for history summaries, and `backup-setup` for SQLite DB snapshots. |
| **`headroom`** (`headroom` MCP 3 tools + `headroom` skill) | Compressing huge JSON payloads, log dumps, search outputs, or code blocks before reasoning over them while keeping exact lossless originals retrievable on demand, or integrating Headroom's proxy/SDK/CLI into Python/TypeScript/OpenClaw agent apps | Call `headroom_compress(content, query=...)` on noisy outputs (runs offline locally with `HEADROOM_OFFLINE=1` via SmartCrusher/CodeCompressor/ContentRouter), keep the returned `hash_key`, call `headroom_retrieve(hash_key, query=...)` whenever you need exact uncompressed records/lines, and inspect cumulative token savings via `headroom_stats`. |
| **`harness2`** (`harness2` skill + `setup-harness2.mjs`) | Systematically improving an agent's prompts, rules, skills, subagents, tools, and plugins **without changing model weights**, or running Google Research's JobBench / LAB / WorkBuddy-Bench experiments | Audit along the **8 editable components** (`system prompt`, `guardrails`, `memory`, `skills`, `tool guidance`, `scripts`, `subagents`, `plugins`). Run **Propose → Probe → Compose** splitting invariant edits (`inv`) from domain edits (`dom`) under the omitted-is-inherited patch contract, using parallel mode (`--mode parallel`) to explore wider or sequential mode (`--mode sequential`) to refine deeper, then persist lessons via experience reflection. Always preview benchmark runs with `--dry-run` first; run full benchmarks in Linux/WSL2. |
| **`gravitas`** (`gravitas` + `gravitas-highstakes` skills + 3 subagents + `gravitas` CLI + opt-in hooks) | High-discipline engineering tasks requiring explicit write-scope contracts, caller/impact reconnaissance before editing, fresh validator receipts (`gravitas proof`), and Tier-2 checkpoints on irreversible migrations/deletions | Core skills, `impact-auditor`/`investigator`/`verifier` subagents, and the isolated `gravitas` CLI (`~/.gemini/config/mcp-runtimes/gravitas/v4.0.0/`) work out of the box without blocking casual chats. Enable mechanical `PreToolUse`/`PostToolUse`/`Stop` enforcement hooks anytime via `node antigravity-pack/plugins/gravitas/scripts/setup-hooks.mjs --enable` (and revert with `--disable`). |
| **`spec-kit`** (`spec-kit` MCP 7 tools + 10 skills + isolated `specify` CLI venv) | Official GitHub Spec-Driven Development (`github/spec-kit` v1.5.0) for greenfield & brownfield projects: constitution, specifications, clarification, technical plans, task breakdown, consistency analysis, checklists, implementation, and convergence | Bootstrap any repo via `specify init --here --integration agy --script py` (or call `specify_run_command` through the `spec-kit` MCP server), then step cleanly through `speckit-constitution` → `speckit-specify` → `speckit-clarify` → `speckit-plan` → `speckit-tasks` → `speckit-analyze` / `speckit-checklist` → `speckit-implement` → `speckit-converge`. |
| **`gemini-conductor`** (6 `conductor-*` skills + `rules/conductor_antigravity.md`) | Spec-Driven Development (**Context → Spec & Plan → Implement**) with persistent `conductor/` project context, track registries, interactive `ask_question` prompts, code review, and Git-aware logical reverts | Start once per repo with `conductor-setup` to scaffold `conductor/{product,tech-stack,workflow}.md` and styleguides; plan each feature/fix with `conductor-new-track`; build step-by-step via `conductor-implement`; check progress via `conductor-status`; audit via `conductor-review`; or cleanly undo a track/phase via `conductor-revert`. |
| **`conductor-oss`** (`conductor` skill + standalone `conductor` CLI `v0.1.9` + 17 references + `conductor_api.py`) | Building, running, scheduling, monitoring, and reviewing durable Netflix/Orkes Conductor workflows and polyglot AI agents (Python/TS/Java/C#, LangChain, LangGraph, OpenAI Agents, Google ADK, Vercel AI, MCP, A2A) | Uses the pre-installed SHA-256-verified `conductor` Go CLI (`~/.gemini/config/mcp-runtimes/conductor-oss/v0.1.9/conductor(.exe)`), `npx @conductor-oss/conductor-cli`, or the bundled zero-dependency `conductor_api.py`. Start a local engine via `conductor server start` (Java 25+) or `docker run -p 8080:8080 conductoross/conductor:latest`, prefer built-in system tasks (`LLM_CHAT_COMPLETE`, `CALL_MCP_TOOL`, `AGENT`, `WAIT`/`HUMAN`), and audit workflows against the 40-rule checklist (`references/optimization.md`). |
| **`gemini-mcp`** (`gemini-mcp` skill + opt-in 34-tool Node.js MCP server) | Gemini 3 Deep Research with citations, 4K Nano Banana Pro image generation & multi-turn editing, Veo 2.0 video generation, 30-voice TTS/dialogue, YouTube timestamp analysis, PDF/DOCX extraction, URL comparison, Google Search grounding, Python code exec, and context caching | Set `GEMINI_API_KEY` in your OS environment, then activate with a lean preset (`minimal`, `text`, `image`, `research`, `media`, or `full`) via `node antigravity-pack/plugins/gemini-mcp/scripts/setup-mcp.mjs --enable --preset research` and restart Antigravity. |
| **`cli-anything`** (`cli-anything` + `cli-hub-meta-skill`) | Turning any desktop/GUI software or source repo into a stateful, agent-native Python Click CLI (`cli-anything-<app>`), or discovering & installing prebuilt community CLIs (Blender, GIMP, Audacity, QGIS, Calibre, ComfyUI, etc.) | For building a harness, give a **local path or GitHub repo URL** (not just an app name) — the skill follows vendored `references/HARNESS.md` through source analysis, architecture (`<APP>.md`), Click+REPL+`--json` implementation, locked session writes, `TEST.md` + real-backend E2E tests, and packaged `SKILL.md` generation. For installing existing CLIs, install `pip install cli-anything-hub`, run `cli-hub search <topic>`, and always **preflight before installing** workflow matrices (`cli-hub matrix preflight <matrix> --json` → scoped `--capability` install). |
| **`claude-code-setup`** (`claude-automation-recommender`) | Onboarding a repo or auditing what hooks, subagents, skills, plugins, and MCP servers would save the most time | Invoke on any repo root ("Recommend automations for this codebase") — runs read-only analysis and suggests targeted automations without mutating files. |
| **`vercel-skills`** (`find-skills` + pre-installed `skills` CLI) | Discovering trusted community Agent Skills from [skills.sh](https://skills.sh) or scaffolding new skills | Ask "find a skill for X" to trigger `find-skills` (verifies install counts, official publishers, and stars before recommending). For Antigravity installs, pass `-a antigravity` (e.g. `npx skills add <owner/repo@skill> -a antigravity -g` installs to `~/.gemini/config/skills`, or omit `-g` for workspace `.agents/skills`). |
| **`anydoc`** (`convert-documents-to-markdown` + pre-installed `@firecrawl/anydoc`) | Extracting clean GitHub-Flavored Markdown from `.doc/.docx/.docm`, `.ppt/.pptx/.ppsx`, `.xls/.xlsx/.xlsb/.xlsm`, `.odt/.ods/.odp`, `.rtf`, `.epub`, `.csv`, and `.pdf` files you cannot read directly | Run `npx -y @firecrawl/anydoc <file> -o out.md` (prefer `-o` on large files and read only needed sections rather than streaming everything into context). If a scanned PDF exits with code `3`, rerun with `--ocr hosted` (Firecrawl Parse). Inside Node/Python/Rust codebases, import `@firecrawl/anydoc` / `firecrawl-anydoc` / `anydoc` directly. |
| **`markitdown`** (`markitdown` skill + `markitdown` stdio Python MCP) | Converting `http:`, `https:`, `file:`, or `data:` URIs, ZIP archives, YouTube URLs, Office/PDF/HTML/CSV/JSON/XML/EPUB files, or audio/EXIF metadata to Markdown | Call `convert_to_markdown(uri)` via the `markitdown` MCP server (`MARKITDOWN_ENABLE_PLUGINS=false` by default) or run the isolated `markitdown` CLI (`~/.gemini/config/mcp-runtimes/markitdown/v0.1.10/`). Pair with `anydoc` when you want fast Rust local extraction or `--ocr hosted` for scanned PDFs. |
| **`academic-writing-skills`** (`academic-writing-skills` + `paper-review`) | Planning, drafting, revising, proofreading, and peer-reviewing scholarly manuscripts, abstracts, supplements, and reviewer responses without overstating evidence | Use `academic-writing-skills` for scoped drafting/revision/citation checks (with bundled Python audit scripts) and `paper-review` for non-mutating scientific critiques and revision-round audits across domain overlays (SEM/psychometrics, AI/LLM, water/CNHS, hydrodynamics). |
| **`humanize-writing`, `humanize-writing-skill`, `humanizer`** | Stripping AI writing tells, robotic rhythm, inflated claims, and filler from essays, docs, blogs, LinkedIn posts, and emails while preserving factual meaning | Pick the style that fits: `humanizer` (`blader` v4) for tight, meaning-preserving de-staging; `humanize-writing` (`jpeggdev` v2) for Wikipedia "Signs of AI writing" audits; or `humanize-writing-skill` (`lguz` v1) for 3-pass voice calibration with `voices.md`. Each is a standalone plugin so you can toggle individual ones in Plugins Manager. |
| **`windows-safe-cleanup`** (`windows-safe-cleanup` skill + PowerShell 5.1+ `audit-windows-storage.ps1` & `invoke-safe-cleanup.ps1`) | Freeing disk space on Windows 10/11 machines safely across `C:` and secondary drives without risking Windows system files, pending Windows Updates, installed software binaries, browser logins, or user data | Always run `audit-windows-storage.ps1` (read-only JSON + drive health + `RebootPending` check) first, present exact measured reclaimable sizes per group (`G1`–`G6` standard caches + optional `G7`–`G9`), preview via `invoke-safe-cleanup.ps1 -Mode DryRun`, and pass `-Mode Execute` **only** for groups the user explicitly approves. Never touches `C:\Windows`, `WinSxS`, `SoftwareDistribution`, Registry, or browser profile databases. |

### 3. Architecture, Full-Stack Engineering & Clean-Room Cloning

| Tool / Plugin | Where to Use | How to Use Properly |
| :--- | :--- | :--- |
| **`architecture-studio`** (4 skills + `system-architect` subagent) | Designing greenfield or clean-room systems from requirements or REA forensic findings, authoring ADRs, and producing shareable visual topologies | Start with `system-design` (5-phase EventStorming, Mermaid ERDs, state charts, sequence diagrams), record key decisions with `documentation-and-adrs`, and generate either static SVG maps (`layered-architecture-diagram`) or click-through animated data-packet walkthroughs (`interactive-architecture-diagram`). |
| **`serena`** *(on-demand — disabled by default)* (`serena` MCP + `serena` skill) | Symbol-aware code navigation, tracing callers/references across large polyglot repos, and atomic symbol-level editing/refactoring (TypeScript, Python, Rust, Go, Java, C#, C/C++, PHP, etc.) | Ships with `"disabled": true` so Serena does **not** auto-start at Antigravity launch. Enable on demand in Plugins Manager, via `agy plugin enable serena`, or in `~/.gemini/config/config.json`, then call `activate_project` once per workspace session, explore with `get_symbols_overview` → `find_symbol(include_body=false)` → targeted `include_body=true` reads, trace callers via `find_referencing_symbols`, and refactor cleanly with `replace_symbol_body`, `insert_after_symbol`, and `rename_symbol`. |
| **`engineering-craft`** (20 skills + `staff-code-reviewer`, `qa-test-engineer`, `web-perf-auditor`) | Production SDLC across frontend & backend: API contracts, incremental vertical slices, zero-downtime DB expand/contract migrations, observability, CI/CD, React/Next.js performance, and launch checklists | Use `source-driven-development` + Context7 before coding against unfamiliar SDKs; `api-and-interface-design` before defining boundaries; `vercel-react-best-practices` + `frontend-ui-engineering` for React/Next UIs; `deprecation-and-migration` for safe schema/API rollouts; `shipping-and-launch` before production deploy. |
| **`ecc-core`** (32 skills + 15 active subagents) | Day-to-day polyglot backend/DB/desktop engineering: PostgreSQL, MySQL, Prisma, Redis, Node/NestJS/FastAPI/Django/Laravel/.NET/C#/TypeScript/Python, Docker/Kubernetes/Terraform, Windows native desktop E2E (`pywinauto`), Bengali NLP, and agent evals | Invoke stack-specific skills when writing or reviewing that layer (e.g. `postgres-patterns` + `database-reviewer` for SQL/migrations; `dotnet-patterns` + `csharp-testing` + `csharp-reviewer` for .NET; `laravel-patterns` + `laravel-tdd` + `php-reviewer` for PHP/Laravel; `bengali-nlp` + `bengali-reviewer` for Bangla Unicode/NLP; `windows-desktop-e2e` for WPF/WinForms/Win32/Qt). Use `strategic-compact` at phase boundaries on long sessions. |
| **`ecc-languages`, `ecc-agentic-ai`, `ecc-ops-business`** *(on-demand)* | Enable temporarily when working deeply in Go/Rust/C++/Java/Kotlin/Swift/Flutter/Vue/Angular/Rails/Godot (`ecc-languages`), ML/PyTorch/evals/OSINT/research (`ecc-agentic-ai`), or networking/ClickHouse/DeFi/HIPAA/SEO/marketing (`ecc-ops-business`) | Toggle on in Plugins Manager or `~/.gemini/config/config.json`, restart Antigravity, complete the work, and toggle back off to keep your active prompt surface small and crisp. |
| **`replica-suite`** (11 skills) | Clean-room product cloning & rebranding from observation to deployment | Follow the ordered chain: `replica-recon` → `replica-architect` → `replica-design` → `replica-build` + `replica-backend` → `replica-test` → `replica-diff` (visual/behavioral parity) → `replica-brand` → `replica-launch` → `replica-deploy` (plus `replica-entrepreneur` for market/monetization validation). |

### 4. UI Design Craft, Award-Grade Web & Browser Verification

| Tool / Plugin | Where to Use | How to Use Properly |
| :--- | :--- | :--- |
| **`awwwards`** (1 skill, 19 guides, 3 inspiration cards, starter & WebGL templates) | Building high-craft portfolio, studio, brand, or launch sites aiming for jury-grade quality (**Design 40% / Usability 30% / Creativity 20% / Content 10%**), or scoring an existing live site | **Never jump straight into code.** Complete Phases 0–2 first (1-sentence concept statement → art direction tokens → **one** signature hero moment with mobile + reduced-motion fallbacks), build with GSAP/Lenis or WebGL only when justified by the concept, then run the real-browser audit in `references/15-audit.md` and `references/14-anti-patterns.md` until predicted score ≥ 7.0. |
| **`motionsites-web-builder`** (1 skill, 13 MIT guides / 55+ recipes, `shoot.py` + locally hydrated 16 designs & 76 background videos) | Building cinematic landing pages, hero sections, site upgrades, or precision Lovable/Bolt/v0/Cursor/Manus prompts starting from proven studio references instead of generic AI layouts | Pick **one** reference from hydrated `examples/INDEX.md` (or MotionSites MCP if connected), swap copy/palette/media (using visual contact sheets `media/sheet-*.jpg` + `media/MEDIA.md`), build from `references/techniques/` recipes, then run `python scripts/shoot.py index.html shots/` (or `playwright-qa`) and fix all blocking issues + the 2 weakest scores on `references/review.md`. |
| **`mobbin`** (`mobbin` HTTP MCP + 4 skills: `best-practices`, `search`, `redesign-screen`, `plain-writing`) | Grounding mobile/web UI redesigns, paywalls, onboarding flows, and competitive design benchmarks in 600,000+ real production app screens & flows while preserving your own design system | Connects to `https://api.mobbin.com/mcp` via Streamable HTTP (opens Mobbin OAuth sign-in on first use). Let `best-practices` + `search` guide semantic `search_screens`/`search_flows`/`search_sections` queries, then run `redesign-screen` to produce an evidence-backed redesign, HTML before/after board (`scripts/embed-images.py`), and `plain-writing` report. |
| **`ui-ux-pro-max`** (1 skill, 23 stacks, zero-dep Python search engine) | Generating structured design systems (`MASTER.md` + page overrides), W3C DTCG/CSS tokens, HTML previews, palette/font pairings, chart picks, RTL checks, and stack-specific UI rules across 23 web/mobile/desktop frameworks | Run `search.py "<query>" --design-system --tokens css` for new pages/projects, `--domain <ux|style|color|typography|chart|icons|gsap>` for targeted decisions, and `--stack <detected-stack>` for framework guidance. Uses pure Python 3 stdlib with no extra installs. |
| **`reanimate`** (1 skill, 5 guides, 8 Bun/TS tools + virtual clock & GPU tracers) | Reverse-engineering and cloning animations/interactions from a live URL, screen recording, MP4/GIF, or Lottie file (CSS, Framer Motion, GSAP, Canvas, WebGL/WebGPU, Three.js) with objective frame-by-frame verification | Pick fidelity level first (`motion-faithful`, `pixel-faithful`, or `mixed`), capture reference + clone identically via `capture.ts` (add `--clock virtual --gl --assets` for Canvas/WebGL/3D), fit curves with `easing.ts` / `gl.ts`, and iterate `compare.ts` + `sheet.ts` until timing and visual diff pass. Cross-platform runtime lives in `~/.gemini/config/mcp-runtimes/reanimate/v1.0.0/`. |
| **`react-bits`** (`shadcn` MCP 7 tools + `react-bits` skill + `react_bits.mjs` CLI) | Adding expressive animated React/Next.js text reveals, WebGL/shader hero backgrounds, interactive cards/docks/menus, tactile Micro interactions, or Sound Lab UI audio (`DavidHDev/react-bits`, 223 components + 201 sounds) | Run `react_bits.mjs detect --dir <project>` first to match exact `TS-TW`/`TS-CSS`/`JS-TW`/`JS-CSS` flavor and package manager, search via `shadcn` MCP (`@react-bits`) or offline `react_bits.mjs search`, cap at 2–3 signature effects per page with mobile & `prefers-reduced-motion` fallbacks, and install straight from `https://reactbits.dev/r/` via `shadcn` or `jsrepo`. |
| **`geo-seo`** (17 skills + 5 parallel audit subagents + isolated Python venv) | Optimizing websites for AI search engines (ChatGPT, Claude, Perplexity, Gemini, Google AI Overviews) alongside traditional SEO: full composite GEO audits, standalone `geo-seo-master` 6-pillar playbook, AI crawler `robots.txt` checks, `llms.txt`, citability scoring, brand mentions, JSON-LD schema, client reports/PDFs, and prospect/proposal CRM | Start with `geo` / `geo-audit` on a URL to orchestrate the 5 parallel subagents (`geo-ai-visibility`, `geo-platform-analysis`, `geo-technical`, `geo-content`, `geo-schema`), or invoke `geo-seo-master` for the end-to-end 7-surface 2026 playbook (also directly uploadable as a Google Gemini Gem Knowledge file). Run bundled Python tools (`fetch_page.py`, `citability_scorer.py`, `brand_scanner.py`, `llmstxt_generator.py`) with `~/.gemini/config/mcp-runtimes/geo-seo/v1.0.0/Scripts/python.exe` (or `bin/python`). |
| **`claude-seo`** (29 skills + 20 specialist SEO subagents + 72 SSRF-safe Python scripts + 11 optional extensions) | Deep full-site & single-page SEO engineering across technical SEO, Core Web Vitals/INP, E-E-A-T content & briefs, Schema.org, sitemaps, images, local/Maps geo-grids, backlinks (Common Crawl/Moz/Bing), AI/GEO & agentic browsing, hreflang, ecommerce/Shopify, SXO, topic clustering, drift baselines, and Google APIs (GSC/PSI/CrUX/GA4/Indexing) | Invoke `claude-seo` (hub, disambiguated from `ecc-ops-business`'s on-demand `seo`) or any specific `seo-*` skill (`seo-audit`, `seo-technical`, `seo-schema`, `seo-cluster`, `seo-backlinks`, `seo-agentic`, `seo-drift`, `seo-google`, etc.). Bundled Python scripts run via `python ~/.gemini/config/plugins/claude-seo/scripts/runtime.py run <script.py>` against its isolated venv; add optional Chromium SPA rendering anytime via `node antigravity-pack/plugins/claude-seo/scripts/install-runtime.mjs --with-browser`. |
| **`unslop`** (1 skill + Playwright snapshot & before/after story video scripts) | Turning generic AI-generated dashboards, SaaS screens, or landing pages into sharp, product-authentic interfaces | Run on existing UI code or snapshot a live site via `scripts/snapshot.mjs`. Audits AI-slop tells (purple gradients, neon glows, emoji headings, bloated cards, weak copy), sets a 5-line product-derived direction, executes **9 ordered craft passes** (Spacing → Color → Icons → Copy → Type → Layout → Details → Visuals → Motion), and optionally renders a before/after story video (`scripts/story.mjs`). |
| **`obscura`** (`obscura` MCP + `obscura` skill + CLI/CDP) | Fast, zero-Chromium JS page fetching, DOM/Markdown/link extraction, native PNG screenshots & PDF export, multi-tab MCP browsing, or lightweight CDP endpoints for Puppeteer/Playwright | Wired automatically as a local stdio MCP (`obscura mcp`). Call `browser_navigate` → `browser_snapshot` before acting on element references; pass `--allow-private-network` / `OBSCURA_ALLOW_PRIVATE_NETWORK=1` when testing localhost servers (private IPs are blocked by default for SSRF protection). |
| **`playwright-qa`** (`playwright` MCP + `playwright-e2e-har`) | Automated browser E2E flows, accessibility tree verification, console/network error assertions, and recording Playwright traces / HAR captures for REA | Use accessibility snapshots (`browser_snapshot`) over fragile CSS selectors; export traces/HARs to feed directly into REA's `inspect_playwright_trace` and `inspect_web_network_capture`. |
| **`chrome-devtools-plugin`** (`chrome-devtools` MCP + `chrome-devtools-perf`) | Live performance profiling (LCP, INP, CLS), Lighthouse audits, DOM/CSS inspection, heap snapshots, and real-time network payload debugging | Measure before and after any optimization; combine with `web-perf-auditor` and `awwwards` Phase 5 hardening to verify real runtime Core Web Vitals instead of guessing. |

### 5. Video Production, Motion Graphics & Media Pipelines

| Tool / Plugin | Where to Use | How to Use Properly |
| :--- | :--- | :--- |
| **`yt-dlp-media`** | Downloading source video, audio, subtitles, metadata, or time-range clips (`--download-sections`) cleanly into edit-ready H.264/MP4 | Use its bundled shell-free Python helper for safe downloads without API keys. |
| **`whisper-captions`** | Transcribing videos/audio locally via Whisper / `faster-whisper` / WhisperX | Export `.srt`, `.vtt`, Remotion `.captions.json`, or viral 9:16 `.ass` karaoke/pop subtitles in one pass. |
| **`ffmpeg-skill`** (`ffmpeg-skill` MCP, 42 Python tools) | Precision local video/audio editing, silence removal, LUFS loudness normalization, subtitle burn-in, HDR-to-SDR conversion, and platform spec validation | Prefer the MCP tools over ad-hoc raw `ffmpeg` shell commands so filters, codecs, and delivery QA stay validated and reproducible. |
| **`earshot`** (`earshot` MCP, 20 Python tools + `earshot` & `real-sound` skills) | Synthesizing UI sounds, everyday foley, ambience beds, game/arcade/film SFX sets, building missing sounds from recipes, or supervising launch-film soundtracks | Use `make` / `make_set` for single sounds or cohesive families (`ui`, `game`, `arcade`, `film`), and `real-sound` for cue-synced licensed soundtracks (pass `~/.gemini/config/mcp-runtimes/earshot/v1.0.0/Scripts/python.exe` or `bin/python` as `{{PY}}`). Run `node antigravity-pack/plugins/earshot/scripts/install-runtime.mjs --with-listen` to add optional CLAP/AudioSet listening & critique models. |
| **`hyperframes`** (`v0.9.104`, 9 skills) | Deterministic HTML/CSS/GSAP motion graphics, launch films, explainers, charts, slideshows (`hyperframes present`), or frame-by-frame video recreation | **Always read `hyperframes` first** for the render contract; check `hyperframes-registry` (~450 ready-made blocks) before hand-coding common effects; use `reverse-any-video` to recreate a reference clip frame by frame, `style-sampling` for new episodes in a proven style, `figma` for Figma-to-motion, and `remotion-to-hyperframes` for porting animations. |
| **`remotion-suite`** (`v4.0.545`, 13 skills) | Programmatic React/TypeScript video compositions, SaaS render pipelines, maps, animated captions, and OpenTimelineIO exports | Start with `remotion-best-practices` as router, then load only the specific sub-skill needed (`remotion-create`, `remotion-captions`, `remotion-maps`, `remotion-render`, `remotion-saas`, etc.). |
| **`ghost-editor`** | Turning raw talking-head footage into polished `1080x1920` vertical reels | Follows take selection → pause removal → face-tracked captions → 19 named visual style recipes → visual contact-sheet approval → QA-checked render. |
| **`video-editing-skill`** (`v1.0.0`, 4 Python scripts + OFL Poppins fonts + isolated Pillow venv) | Editing talking-head YouTube videos, course lessons, product demos, video podcasts, and vlogs with plan-before-render approval | Run `check_setup.py` with the managed venv (`~/.gemini/config/mcp-runtimes/video-editing-skill/v1.0.0/`), transcribe via existing `.srt`/`.vtt`, Groq/OpenAI, or optional local `faster-whisper` (`--with-whisper`), review the cut list, render with punch-ins + leveled audio + chapters + `cuts.jpg` QA, and confirm before any publishing. |
| **`video-use`** (`v0.1.0`, `video-use` + `video-use-manim`, 6 Python helpers + isolated venv) | Conversation-driven multi-take video editing (launch videos, tutorials, montages, interviews) and 3Blue1Brown-style Manim explainer animations | Set `ELEVENLABS_API_KEY` (env or preserved `skills/video-use/.env`), transcribe & pack takes (`transcribe_batch.py` → `pack_transcripts.py`), confirm the strategy in plain English, drill into `timeline_view.py` at ambiguous boundaries, grade & render via `render.py` (30ms fades, lossless concat, PTS-shifted overlays, subtitles LAST), and self-eval every cut boundary. Pair `video-use-manim` for mathematical/technical animation slots. |
| **`claude-shorts`** | Extracting viral short-form clips from long-form videos/podcasts | Runs the 10-step pipeline: `faster-whisper` transcription → 5-dimension viral scoring → audio-aware boundary snapping → 9:16 reframing → Remotion captions → loudness & platform export. |
| **`higgsfield-studio`** (10 skills + `higgsfield-mcp` HTTP) | Vox/editorial mixed-media explainers (`editorial-motion-graphics`), consistent Soul ID AI characters, product photoshoots, brandkits, faceless videos, and YouTube thumbnails | Connects directly to `https://mcp.higgsfield.ai/mcp`; pair with `editorial-motion-graphics` for documentary/cutout pacing. |
| **`flow-mcp`** (`flow-mcp` MCP 23 tools + `flow-mcp` skill + localhost Studio UI) | Generating Google Flow videos (Omni 1.2 Flash, Veo 3.1), free 2K Nano Banana stills, character-locked shots, local Kokoro narration, captions, and FFmpeg assembly using your own Google Flow credits | Sign in once manually via `node ~/.gemini/config/mcp-runtimes/flow-mcp/v0.1.0/dist/login.js`, always start with `flow_status`, estimate credits before `flow_generate`, poll `still_working` task IDs via `flow_wait` (never re-generate), and confirm `flow_transcribe` output before `flow_captions`. |
| **`openmontage-studio`** (`openmontage` + `openmontage-reference-analyst`) | Full multi-stage agentic video production across 12 YAML pipelines | Deconstruct any inspiration video first with `openmontage-reference-analyst` (5-aspect breakdown), then run `openmontage` for scripting, Backlot storyboard review, asset generation, and composition. |
| **`lemo-opuscar`** (`v2.0.0`) | Code-rendered short films across 99 artistic & technical styles (Impasto Oil, Watercolor, Ukiyo-e, Blueprint, Exploded Teardown, Satellite Briefing, etc.) with **no video model required** | Run its `setup.sh` once to sparse-clone `~/lemo-opuscar`, pick a style (or author reusable styles in `~/lemo-my-styles/`), and render canvas/WebGL visuals + synthesized audio directly from code. |

---

## Specialist Subagent Roster (48 Active + 235 On-Demand)

Delegate targeted tasks to the matching subagent instead of doing broad monolithic passes in one context:

### Active by Default (48 Subagents)

| Subagent | Plugin | When to Invoke |
| :--- | :--- | :--- |
| **`rea-security-auditor`** | `rea-security-forensics` | Vulnerability detection, threat modeling, exploitability triage, and REA forensic evidence audits |
| **`system-architect`** | `architecture-studio` | Clean-room architecture synthesis, EventStorming, ADRs, and layered/interactive topology design |
| **`staff-code-reviewer`** | `engineering-craft` | Pre-merge staff-level diff reviews across correctness, readability, architecture, security, and performance |
| **`qa-test-engineer`** | `engineering-craft` | Boundary regression design, integration/E2E strategy, and eliminating false-pass tests |
| **`web-perf-auditor`** | `engineering-craft` | Core Web Vitals profiling, rendering/layout thrash diagnosis, and bundle-size reduction |
| **`build-error-resolver`** | `ecc-core` | Minimal-diff resolution when builds or TypeScript typechecks fail (no architectural churn) |
| **`database-reviewer`** | `ecc-core` | PostgreSQL/SQL query optimization, indexing, schema design, RLS/security, and safe migrations |
| **`silent-failure-hunter`** | `ecc-core` | Auditing diffs for swallowed errors, bad fallbacks, empty catches, and missing error propagation |
| **`type-design-analyzer`** | `ecc-core` | Auditing type encapsulation, illegal-state prevention, and invariant enforcement |
| **`pr-test-analyzer`** | `ecc-core` | Reviewing PR test quality for real behavioral coverage and bug prevention |
| **`refactor-cleaner`** | `ecc-core` | Dead-code removal and consolidation using `knip`, `depcheck`, and static analysis |
| **`e2e-runner`** | `ecc-core` | Writing, maintaining, and quarantining flaky E2E browser journeys |
| **`a11y-architect`** | `ecc-core` | WCAG 2.2 accessibility architecture and audits across Web and Native UIs |
| **`code-explorer`** | `ecc-core` | Deep execution-path tracing and architecture-layer mapping in unfamiliar features |
| **`spec-miner`** | `ecc-core` | Extracting flat behavioral Requirement/Invariant specs from brownfield codebases |
| **`doc-updater`** | `ecc-core` | Updating READMEs, guides, and `docs/CODEMAPS/*` to match real code |
| **`commit-reviewer`** | `ecc-core` | Auditing staged diffs and drafting Conventional Commits messages matching repo norms |
| **`csharp-reviewer`** | `ecc-core` | .NET/C# conventions, nullable reference types, async/DI safety, security, and performance |
| **`php-reviewer`** | `ecc-core` | PHP PSR-12 compliance, type safety, Eloquent/Laravel security, and performance |
| **`bengali-reviewer`** | `ecc-core` | Bengali (Bangla) Unicode normalization (NFC), conjunct handling, and script-aware i18n/NLP reviews |
| **`impact-auditor`** | `gravitas` | Read-only blast-radius audit of public API changes, shared abstractions, caller graphs, and required verification scope |
| **`investigator`** | `gravitas` | Read-only deep reconnaissance mapping entry points, dependency graphs, tests, and conventions before editing |
| **`verifier`** | `gravitas` | Independent adversarial read+test-only verification emitting criterion-by-criterion `VERDICT: PASS` / `FAIL` receipts |
| **`geo-ai-visibility`** | `geo-seo` | GEO specialist scoring AI citability, AI crawler access (`robots.txt`), `llms.txt` compliance, and brand mentions |
| **`geo-platform-analysis`** | `geo-seo` | Platform-specific AI search readiness across ChatGPT, Perplexity, Claude, Gemini, and Google AI Overviews |
| **`geo-technical`** | `geo-seo` | Technical SEO audit covering SSR/crawlability, Core Web Vitals, canonicals, security headers, and indexability |
| **`geo-content`** | `geo-seo` | Content quality, E-E-A-T authority signals, readability, freshness, and AI-quotable passage structure |
| **`geo-schema`** | `geo-seo` | JSON-LD / Schema.org detection (`fetch_page.py`), validation, and AI-discoverability schema generation |
| **`seo-*` (20 specialists)** | `claude-seo` | Parallel SEO audit roster: `seo-technical`, `seo-content`, `seo-schema`, `seo-sitemap`, `seo-performance`, `seo-visual`, `seo-geo`, `seo-agentic`, `seo-backlinks`, `seo-cluster`, `seo-sxo`, `seo-drift`, `seo-local`, `seo-maps`, `seo-ecommerce`, `seo-google`, `seo-flow`, `seo-dataforseo`, `seo-posthog`, `seo-image-gen` |

### On-Demand Subagents (235 Total — Enable Plugin When Needed)
- **`ecc-languages` (26 subagents):** Dedicated reviewers & build resolvers for Go, Rust, C++, Java/Spring/Quarkus, Kotlin, Swift/Apple, Flutter/Dart, Django, FastAPI, Rails, Vue/Nuxt/Angular, F#, Perl, and Godot.
- **`ecc-agentic-ai` (24 subagents):** Agent evaluators, multi-model architects, chief-of-staff planners, conversation/comment analyzers, ML/PyTorch specialists, and research orchestrators.
- **`ecc-ops-business` (7 subagents):** `network-architect`, `network-config-reviewer`, `network-troubleshooter`, `homelab-architect`, `healthcare-reviewer`, `seo-specialist`, and `marketing-agent`.
- **`anthropic-official-extras` (6 subagents):** `agent-creator`, `plugin-validator`, `skill-reviewer`, `math-proof-judge`, `math-proof-worker`, and `math-proof-worker-deep`.
- **`voltagent-*` (10 modular packs, 172 subagents):** Enable only the category pack you need (`voltagent-core-dev` [13], `voltagent-lang` [30], `voltagent-infra` [17], `voltagent-qa-sec` [20, incl. disambiguated `voltagent-code-reviewer`], `voltagent-data-ai` [13], `voltagent-dev-exp` [17], `voltagent-domains` [18, incl. disambiguated `voltagent-seo-specialist`], `voltagent-biz` [21], `voltagent-meta` [12], `voltagent-research` [11]).

---

## End-to-End Multi-Plugin Workflows

### 1. Software Forensics → Clean-Room Architecture → Verified Rebuild
1. **Forensics & Product Recon (`rea` + `craft-anything` + `rea-security-forensics` / `replica-recon`):** Extract verified observations, call paths, network captures, and reconstruction obligations with REA (275 tools) or Craft Anything (320 pure-Rust tools), or build a clean-room `replica/recon.md` + `features.csv` inventory.
2. **Architecture & Design Tokens (`architecture-studio` + `system-architect` / `replica-architect` + `replica-design`):** Synthesize EventStorming catalogs, Mermaid ERDs/sequences, ADRs, SQL schemas, WCAG-checked tokens, and interactive HTML architecture diagrams.
3. **Implementation & UI Craft (`superpowers` + `serena` + `engineering-craft` + `ecc-core` + `awwwards` + `unslop` + `context7`):** Pull version-pinned docs via Context7, navigate and refactor semantically with Serena's LSP tools, implement in thin TDD-verified slices, craft signature web experiences against the `awwwards` 8-phase rubric, and run `unslop` redline passes to strip AI-slop tells.
4. **Verification, Parity & Launch (`playwright-qa` + `chrome-devtools-plugin` + `staff-code-reviewer` + `silent-failure-hunter` + `rea-security-auditor`):** Run E2E suites, profile Core Web Vitals, audit silent failures & security, and verify reconstruction coverage.

### 2. Persistent Memory, Spec-Driven Engineering & Recursive Agent Harness Improvement
1. **Capture, Compress & Recall (`claude-mem` + `headroom`):** Let the 5 Antigravity hooks record session work automatically; start complex follow-up tasks with `mem-search` (`search` → `timeline` → `get_observations`), use `smart-explore` before reading large files, compress massive logs/JSON outputs reversibly via `headroom_compress` / `headroom_retrieve`, and end long sessions with `handoff`.
2. **Spec, Audit & Refine Your Harness (`spec-kit` + `gemini-conductor` + `claude-code-setup` + `harness2` + `gravitas` + `vercel-skills`):** Drive features from constitution → spec → plan → tasks → implementation with `spec-kit` or `gemini-conductor`, analyze automation gaps via `claude-automation-recommender`, discover missing skills via `find-skills`, enforce task contracts & fresh evidence receipts with `gravitas` (`impact-auditor` / `investigator` / `verifier`), and iteratively optimize your rules/skills/subagents/scripts with `harness2`'s contrastive Propose–Probe–Compose loop.
3. **Orchestration, Research, Multimodal Media & External Apps (`conductor-oss` + `gemini-mcp` + `cli-anything` + `anydoc` + `markitdown`):** Build durable workflows & polyglot agents with `conductor-oss`, run grounded Gemini 3 Deep Research / YouTube / 4K image / Veo / TTS flows via opt-in `gemini-mcp`, convert office/PDF/URI/ZIP/YouTube sources to Markdown with `anydoc` or `markitdown`, discover existing app CLIs via `cli-hub-meta-skill`, or wrap any desktop/GUI app into a stateful Click+REPL+`--json` harness using `cli-anything`.

### 3. Video Production, Motion Graphics & Short-Form Editing
- **Media Ingest & Auto-Captions (`yt-dlp-media` + `whisper-captions` + `ffmpeg-skill`):** Pull edit-ready H.264 MP4s or clipped sections via `yt-dlp`, transcribe locally to `.srt`/`.vtt`/Remotion `.captions.json`/viral 9:16 `.ass`, normalize LUFS, and validate platform delivery.
- **HTML/GSAP & React Motion Graphics (`hyperframes` + `remotion-suite` + `earshot`):** Author deterministic HTML/GSAP motion graphics (`hyperframes` + ~450 `hyperframes-registry` blocks + `reverse-any-video` + `figma`) or programmatic React compositions (`remotion-suite`), then add procedural SFX sets (`earshot`) or cue-synced licensed soundtracks (`real-sound`).
- **Longform-to-Shorts Extraction (`claude-shorts` + `remotion-suite` + `ffmpeg-skill`):** Transcribe, score viral moments, snap audio boundaries, reframe `9:16`, render animated Remotion captions, normalize LUFS, and validate delivery.
- **Talking-Head Reels (`ghost-editor` + `ffmpeg-skill`):** Select best takes, trim pauses, face-track captions, apply 19 named visual recipes, approve via contact sheet, and render QA-checked masters.
- **Editorial Motion Graphics & Full Studio Pipelines (`higgsfield-studio` + `openmontage-studio` + `lemo-opuscar`):** Use `higgsfield-studio` for Vox-style cutouts & Soul ID characters, `openmontage-studio` for 12-pipeline studio orchestration, or `lemo-opuscar` for 99 zero-model code-rendered film styles.

---

## Verification & Maintenance

### Checking for Upstream Plugin Updates (Read-Only, User-Approved)

All 70 bundled plugins track their canonical upstream GitHub repositories, npm/PyPI packages, pinned tags/commits, and licenses in [`antigravity-pack/upstream-registry.json`](./upstream-registry.json). Run the read-only update checker periodically to see which upstream repositories have newer releases — **nothing is modified or downloaded automatically**; review the compare links and explicitly approve which plugins you want updated:

```bash
# Check all 70 bundled plugins against upstream GitHub / npm / PyPI (read-only)
npm run check:antigravity-updates

# Show only plugins with newer upstream releases or errors
npm run check:antigravity-updates -- --only-updates

# Check specific plugin(s) or emit machine-readable JSON for agents
npm run check:antigravity-updates -- --plugin spec-kit,serena,humanizer --json

# Offline integrity check (validates upstream-registry.json against install.mjs & plugin.json)
npm run check:antigravity-updates -- --offline
```

```bash
# Verify REA installation, client MCP registrations, and skill alignment
node scripts/rea.mjs doctor --client antigravity --client gemini_cli --skill

# Verify Claude-Mem hooks, Bun/uv runtime, and worker daemon health (if activated)
npx -y claude-mem@17.1.1 doctor
npx -y claude-mem@17.1.1 antigravity-cli status

# Run companion plugin & upstream registry tests (37 test suites)
node antigravity-pack/tests/test_upstream_registry.mjs
node antigravity-pack/plugins/academic-writing-skills/tests/test_academic_writing_skills_bundle.mjs
node antigravity-pack/plugins/anthropic-official-extras/tests/test_anthropic_official_suite.mjs
node antigravity-pack/plugins/anydoc/tests/test_anydoc_bundle.mjs
node antigravity-pack/plugins/awwwards/tests/test_awwwards_bundle.mjs
node antigravity-pack/plugins/claude-mem/tests/test_claude_mem_bundle.mjs
node antigravity-pack/plugins/claude-seo/tests/test_claude_seo_bundle.mjs
node antigravity-pack/plugins/cli-anything/tests/test_cli_anything_bundle.mjs
node antigravity-pack/plugins/conductor-oss/tests/test_conductor_oss_bundle.mjs
node antigravity-pack/plugins/craft-anything/tests/test_craft_anything_bundle.mjs
node antigravity-pack/plugins/earshot/tests/test_earshot_bundle.mjs
node antigravity-pack/plugins/flow-mcp/tests/test_flow_mcp_bundle.mjs
node antigravity-pack/plugins/gemini-conductor/tests/test_gemini_conductor_bundle.mjs
node antigravity-pack/plugins/gemini-mcp/tests/test_gemini_mcp_bundle.mjs
node antigravity-pack/plugins/geo-seo/tests/test_geo_seo_bundle.mjs
node antigravity-pack/plugins/gravitas/tests/test_gravitas_bundle.mjs
node antigravity-pack/plugins/harness2/tests/test_harness2_bundle.mjs
node antigravity-pack/plugins/headroom/tests/test_headroom_bundle.mjs
node antigravity-pack/plugins/humanize-writing/tests/test_humanize_writing_bundle.mjs
node antigravity-pack/plugins/humanize-writing-skill/tests/test_humanize_writing_skill_bundle.mjs
node antigravity-pack/plugins/humanizer/tests/test_humanizer_bundle.mjs
node antigravity-pack/plugins/lemo-opuscar/tests/test_lemo_opuscar_bundle.mjs
node antigravity-pack/plugins/markitdown/tests/test_markitdown_bundle.mjs
node antigravity-pack/plugins/mobbin/tests/test_mobbin_bundle.mjs
node antigravity-pack/plugins/motionsites-web-builder/tests/test_motionsites_web_builder_bundle.mjs
node antigravity-pack/plugins/obscura/tests/test_obscura_bundle.mjs
node antigravity-pack/plugins/react-bits/tests/test_react_bits_bundle.mjs
node antigravity-pack/plugins/reanimate/tests/test_reanimate_bundle.mjs
node antigravity-pack/plugins/serena/tests/test_serena_bundle.mjs
node antigravity-pack/plugins/spec-kit/tests/test_spec_kit_bundle.mjs
node antigravity-pack/plugins/ui-ux-pro-max/tests/test_ui_ux_pro_max_bundle.mjs
node antigravity-pack/plugins/unslop/tests/test_unslop_bundle.mjs
node antigravity-pack/plugins/vercel-skills/tests/test_vercel_skills_bundle.mjs
node antigravity-pack/plugins/video-editing-skill/tests/test_video_editing_skill_bundle.mjs
node antigravity-pack/plugins/video-use/tests/test_video_use_bundle.mjs
node antigravity-pack/plugins/voltagent-core-dev/tests/test_voltagent_subagents_suite.mjs
node antigravity-pack/plugins/windows-safe-cleanup/tests/test_windows_safe_cleanup_bundle.mjs
```

---

## Licensing Notes

Each standalone companion plugin preserves its upstream `LICENSE` (and `NOTICE` / `CITATION.cff` where provided), separate from REA's MIT core:
- **GNU AGPL v3.0:** `openmontage-studio`
- **GNU GPL v3.0-or-later (SolidLSP MIT):** `serena`
- **Apache-2.0:** `claude-code-setup`, `frontend-design`, `skill-creator`, `playground`, `mcp-server-dev`, `claude-md-management`, `anthropic-official-extras`, `claude-mem`, `headroom`, `harness2`, `gemini-conductor`, `conductor-oss`, `cli-anything`, `hyperframes`, `obscura`
- **MIT / Apache-2.0 (dual):** `craft-anything`
- **MIT (code) & CC BY-NC 4.0 (docs, with Lemomo's irrevocable permission for films you create):** `lemo-opuscar`
- **CC BY 4.0:** `unslop` (preserving `@heydamir` attribution and `CITATION.cff`)
- **MIT (integration wrapper) / Upstream MIT + Commons Clause v1.0:** `react-bits` (no upstream component source or sounds redistributed; installed directly from `https://reactbits.dev/r/`)
- **MIT (instructions, recipes & `shoot.py`) / © MotionSites (locally hydrated `examples/` & `media/`):** `motionsites-web-builder` (no `examples/` or `media/` redistributed in Git; fetched locally via SHA-256-verified archive from `Motionsites-AI/claude-skill`)
- **ISC:** `flow-mcp`
- **MIT:** All remaining plugins (`rea-security-forensics`, `architecture-studio`, `engineering-craft`, `ecc-*`, `gravitas`, `spec-kit`, `gemini-mcp`, `geo-seo`, `claude-seo`, `vercel-skills`, `anydoc`, `markitdown`, `academic-writing-skills`, `humanize-writing`, `humanize-writing-skill`, `humanizer`, `windows-safe-cleanup`, `voltagent-*`, `replica-suite`, `awwwards`, `mobbin`, `ui-ux-pro-max`, `reanimate`, `playwright-qa`, `chrome-devtools-plugin`, `remotion-suite`, `ghost-editor`, `video-editing-skill` [plus SIL OFL 1.1 Poppins fonts], `video-use`, `ffmpeg-skill`, `earshot`, `whisper-captions`, `yt-dlp-media`, `higgsfield-studio`, `claude-shorts`)
