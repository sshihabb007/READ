<div align="center">

<img src="docs/assets/rea-logo.png" alt="REA: Reverse Engineer Anything logo" width="200">

# REA: Reverse Engineer Anything

**See a feature you like. Understand how it works, down to the binary level.**

Ask your coding agent about an app, a game or a website. REA lets it look inside,<br />
explain how a feature works, show the evidence, and build a version for your project.

[![GitHub stars](https://img.shields.io/github/stars/morluto/rea?style=flat-square&logo=github)](https://github.com/morluto/rea/stargazers)
[![Monthly npm downloads](https://img.shields.io/npm/dm/rea-agents?style=flat-square&label=npm%20downloads)](https://www.npmjs.com/package/rea-agents)
[![MIT license](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](LICENSE)
[![skills.sh](https://skills.sh/b/morluto/rea?style=flat-square)](https://skills.sh/morluto/rea/reverse-engineer-anything)

<sub>**English** · [简体中文](docs/readme/README_zh.md) · [繁體中文](docs/readme/README_zh-TW.md) · [日本語](docs/readme/README_ja.md) · [한국어](docs/readme/README_ko.md) · [Türkçe](docs/readme/README_tr.md) · [Русский](docs/readme/README_ru.md) · [Tiếng Việt](docs/readme/README_vi.md) · [ไทย](docs/readme/README_th.md) · [Deutsch](docs/readme/README_de.md) · [Español](docs/readme/README_es.md) · [Français](docs/readme/README_fr.md) · [Українська](docs/readme/README_uk.md) · [Polski](docs/readme/README_pl.md) · [Português (Brasil)](docs/readme/README_pt-BR.md) · [العربية](docs/readme/README_ar.md) · [فارسی](docs/readme/README_fa.md) · [Bahasa Indonesia](docs/readme/README_id.md) · [Italiano](docs/readme/README_it.md) · [Ελληνικά](docs/readme/README_el.md) · [മലയാളം](docs/readme/README_ml.md) · [Roman Urdu](docs/readme/README_ur-Latn.md) · [Română](docs/readme/README_ro.md) · [Български](docs/readme/README_bg.md) · [हिन्दी](docs/readme/README_hi.md) · [Nederlands](docs/readme/README_nl.md) · [বাংলা](docs/readme/README_bn.md)</sub>

<a href="https://rea.tools/get-started/"><img alt="Get started" src="https://img.shields.io/badge/Get%20started-4493F8?style=for-the-badge" height="40"></a> <a href="https://discord.gg/GkcryMnJDM"><img alt="Join us on Discord" src="https://img.shields.io/badge/Join%20us%20on%20Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white" height="40"></a> <a href="https://x.com/intent/follow?screen_name=reatools"><img alt="Follow REA on X" src="https://img.shields.io/badge/Follow%20us%20on%20X-000000?style=for-the-badge&logo=x&logoColor=white" height="40"></a>

<br />

<img src="docs/assets/readme/hero.jpg" alt="Your coding agent asks REA what /usr/bin/true does. REA opens it in Hopper, finds the entry point at 0x100000368, and shows the two instructions: mov w0, #0x0 and ret. The program reports success and exits." width="1000" />

<sub>REA opening a real program in Hopper for an agent. The answer comes with the instructions behind it.</sub>

</div>

## What REA does

See a feature in an app that you want in your own product? Ask your agent to
investigate it with REA. It can inspect the app without its source code,
explain how the feature works, show the evidence, and build a version for your
project.

REA connects your agent to tools for inspecting native binaries, JavaScript and
Electron apps, .NET assemblies, and websites. You can also use the same tools
from your terminal. Analysis runs on your computer, and results include the
evidence and limitations behind each conclusion.

## Get started

**[Follow the setup guide at rea.tools](https://rea.tools/get-started/)**. It
walks through each step for your computer and agent, and gives you a prompt
you can paste so your agent sets REA up for you.

Never used an AI agent? Start with the
[beginner's guide](https://rea.tools/guides/new-to-ai-agents/). New to the
term? Read [what reverse engineering is](https://rea.tools/guides/what-is-reverse-engineering/).

With [Node.js](https://rea.tools/get-started/#install-node) installed, run this
from a trusted folder outside the project you plan to analyze:

```bash
npx rea-agents setup
```

Choose your agent, approve the setup plan, then restart your agent. Setup
backs up your existing configuration first. Native analysis can use Hopper,
Ghidra, IDA or Kuna if you have one; setup can install Hopper for you after
asking. Then try [your first investigation](https://rea.tools/first-investigation/).

To update later, run `npx rea-agents@latest setup` again, or ask your agent to
update REA. Get REA only from this repository, [rea.tools](https://rea.tools/)
or the [rea-agents npm package](https://www.npmjs.com/package/rea-agents).

Setup works with the [supported agents](docs/getting-started/installation.md#supported-agents);
other agents that support local MCP servers can use
[manual registration](docs/getting-started/installation.md#mcp-registry). The
[installation guide](docs/getting-started/installation.md) also covers updates
and troubleshooting.

## Showcases

Each example starts with one question to an agent. Read the case study to see
the evidence REA returned and how the result was checked.

### Dinosaur game: change how fast it runs

<a href="https://rea.tools/examples/dino-lab/"><img src="docs/assets/readme/dino.jpg" alt="The rebuilt dinosaur game mid-jump with a speed slider, next to the agent's answer: the speed starts at 6 and grows by 0.001 each update while it is below 13." width="800" /></a>

Find the rule that makes the game speed up, then rebuild it with a speed slider.
[Play the rebuilt game](https://rea.tools/examples/dino-lab/)

### Notion: follow a copy from the page to the clipboard

<a href="https://rea.tools/showcase/notion/"><img src="docs/assets/readme/notion.jpg" alt="The path of Notion's copy action, from the page through the preload and main process to Electron's clipboard, joined by the notion:clipboard:write channel." width="800" /></a>

Trace how Notion's desktop app copies text and HTML, step by step, with the
code at each step. [Read the case study](https://rea.tools/showcase/notion/)

### Aegis: rebuild an Android app's login codes

<a href="https://rea.tools/showcase/aegis/"><img src="docs/assets/readme/aegis.jpg" alt="A demo that turns a clock time into a 30-second block and a six-digit code, next to the agent's answer: the app mixes the block number with the account key." width="800" /></a>

Find how the Aegis authenticator makes its six-digit login codes, then rebuild
the calculation with a clock you can move. [Read the case study](https://rea.tools/showcase/aegis/)

### DX-Ball: recover a game's sound panning

<a href="https://rea.tools/showcase/dx-ball/"><img src="docs/assets/readme/dx-ball.jpg" alt="The DX-Ball sound-pan calculation, from the function at 0x00406400 to maintained C code checked against 3,205 original cases." width="800" /></a>

Recover how a brick's position sets where you hear the hit, and check the
rebuilt C against the original in 3,205 cases.
[Read the case study](https://rea.tools/showcase/dx-ball/) ·
[Reconstruction repository](https://github.com/N0zoM1z0/dx-ball)

### CTF: solve a flag checker

<a href="https://rea.tools/showcase/ctf/"><img src="docs/assets/readme/ctf.jpg" alt="One of the flag checker's masks selecting a single position, next to the agent's answer: 26 masks give 26 equations, and solving them gives the flag." width="800" /></a>

Find the checks in DownUnderCTF's masked squares challenge, turn them into
equations, and confirm the flag with the original program.
[Read the case study](https://rea.tools/showcase/ctf/)

### TH04: recover a DOS game's bullet rings

<a href="https://rea.tools/showcase/th04/"><img src="docs/assets/readme/th04.jpg" alt="Two 16-bullet rings, one fixed and one aimed at the player, spaced 16 angle units apart." width="800" /></a>

Find how the PC-98 game spaces a ring of bullets and aims it at the player.
[Read the case study](https://rea.tools/showcase/th04/) ·
[Reconstruction repository](https://github.com/N0zoM1z0/th04)

[See all case studies](https://rea.tools/showcase/)

Used REA on something interesting? Share it in an
[issue](https://github.com/morluto/rea/issues) or a
[pull request](https://github.com/morluto/rea/pulls) with the target, your
question, and what you found.

## How REA works

1. **You ask** your agent about an app, a game or a website on your computer.
2. **REA looks inside** it for your agent, using tools such as Hopper, Ghidra
   or IDA, and finds the code behind the feature.
3. **Your agent reads the evidence**: the code, where it is used, and what is
   still unknown. It can ask REA follow-up questions.
4. **Your agent uses what it learned** to explain the feature, or to build and
   test a version for your project.

Agents connect to REA through MCP, and the command-line tool runs the same steps.

<a id="current-status"></a>

## What you can analyze

REA covers native binaries, JavaScript and Electron apps, websites, .NET
assemblies, Android apps, firmware, and recorded runtime and network activity.
See [supported targets and requirements](docs/reference/supported-targets.md)
and the [guides](https://rea.tools/guides/).

<a id="choosing-a-deep-analysis-provider"></a>

For native decompilation, choose a provider that supports your target format
and host OS. See [choosing a deep analysis provider](docs/reference/supported-targets.md#choosing-a-deep-analysis-provider).
Already use Ghidra or IDA? See [use Ghidra or IDA with an AI agent](https://rea.tools/guides/ghidra-ida-ai-agent/).

## Also in the box

- **A command-line tool.** Run the same analysis from your terminal, for
  example `npx -y rea-agents@latest analyze-javascript-application /path/to/app --json`.
  See the [CLI and Evidence guide](docs/getting-started/cli.md).
- **Practice environments for agents.** Build a local copy of a recorded web
  session or a Linux desktop app so an agent can practice a task and check its
  result. See [Build an RL environment](https://rea.tools/guides/rl-environments/).

## Questions

Wondering whether you need Hopper, whether your app gets uploaded, or what to
do when something breaks? The [FAQ](https://rea.tools/faq/) has answers, and
you're always welcome to ask on [Discord](https://discord.gg/GkcryMnJDM).

## Documentation

Start with the website's [worked guides](https://rea.tools/guides/).
For exact options, prerequisites and result contracts:

- [Installation and setup](docs/getting-started/installation.md): agent registration, provider configuration, updates and uninstall.
- [Readiness and troubleshooting](docs/getting-started/installation.md#check-readiness-for-your-task): diagnose one agent or analysis engine.
- [CLI and Evidence](docs/getting-started/cli.md): commands, provider selection, snapshots, import/export and exit statuses.
- [MCP contracts](docs/reference/mcp-contracts.md) and [agent prompts](docs/getting-started/mcp-prompts.md): tool results, sessions and guided investigations.
- [Tool catalog](docs/reference/mcp-contracts.md#generated-catalog): generated inventory of tools, providers and CLI commands.

Report vulnerabilities through [SECURITY.md](SECURITY.md).

## Community

- **[Discord](https://discord.gg/GkcryMnJDM)**: ask questions and share what you're investigating.
- **[X (@reatools)](https://x.com/reatools)**: releases and new showcases.
- **[GitHub issues](https://github.com/morluto/rea/issues)**: report a bug or ask for a feature or file format.

## Contributing

We'd love your help with REA! [Open an issue](https://github.com/morluto/rea/issues) to
report a bug or suggest a feature, or [send a pull request](https://github.com/morluto/rea/pulls)
to improve the code or docs. See [CONTRIBUTING.md](CONTRIBUTING.md) for
development setup and checks, and the [testing guide](docs/development/testing.md)
for verification lanes.

Thanks to everyone using REA, reporting bugs, testing builds, and contributing fixes.

<a href="https://rea.tools/contributors/">
  <img src="website/public/contributors/avatars.png" alt="REA contributors" />
</a>

<a href="https://www.star-history.com/?repos=morluto%2Frea&amp;type=date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=morluto/rea&amp;type=date&amp;theme=dark&amp;legend=top-left" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=morluto/rea&amp;type=date" />
    <img alt="REA GitHub star history" src="https://api.star-history.com/chart?repos=morluto/rea&amp;type=date" />
  </picture>
</a>

## Disclaimer

See [DISCLAIMER.md](DISCLAIMER.md) for responsible-use guidance.

The project's position on illegal or unauthorized use covers all REA versions,
distribution channels, and platforms; each copy retains its applicable licenses.

REA is for lawful research, education, interoperability, software preservation,
and analysis of software you own or are authorized to examine.

## License

[MIT](LICENSE)

REA-authored code is licensed under MIT. Third-party material retains its own
licenses and copyright notices; see
[Third-party notices](THIRD_PARTY_NOTICES.md) for the dependency inventory,
preserved license texts, and external-tool terms.

**You must legally obtain and be authorized to use commercial tools**, including
IDA Pro / Hex-Rays decompilers, Hopper, and JEB, under their applicable
licenses. REA grants no tool license, key, or activation entitlement. Trials and
demos remain subject to vendor terms, including user, feature, automation, and
output sharing restrictions. Cracked copies, stolen keys, unauthorized key
sharing, and bypassing license restrictions are not authorized. This guidance
does not amend MIT or third-party licenses.

---

## REA Enhanced — Antigravity Companion Pack (`enhanced007`)

This `enhanced007` branch pairs **REA (`rea-agents` v7.1.0)** with a curated, zero-collision ecosystem of **70 Google Antigravity Plugins**, **536 Skills** (**240 active by default** + **296 on-demand**), **283 Specialist Subagents** (**48 active by default** + **235 on-demand**), **17 MCP Servers**, and **14 pre-installed local CLI/venv/Bun runtimes** — covering reverse engineering, security auditing, on-demand LSP semantic code navigation & refactoring, persistent cross-session memory, reversible LLM context compression, GitHub Spec Kit & Conductor spec-driven development, durable workflow & AI agent orchestration, evidence-backed reliability runtime & recursive agent harnessing, official Anthropic skill/MCP/frontend/playground/math toolkits, Gemini 3 multimodal research, GUI-to-CLI generation, academic writing & prose humanization, safe Windows 10/11 storage cleanup, VoltAgent's 172 on-demand specialist subagents across 10 engineering/infra/AI/product/research packs, clean-room architecture, full-stack TDD, award-grade UI craft & cinematic landing pages (`awwwards` + `motionsites-web-builder`), Mobbin production app references, React Bits animated components & shadcn MCP, searchable design-system intelligence, frame-by-frame web/WebGL animation cloning, comprehensive SEO & GEO-first AI search optimization, lightweight Rust headless browser automation, E2E browser QA, document & URI-to-Markdown conversion (`anydoc` + `markitdown`), procedural sound-effects & audio design, and conversational/programmatic/agentic video editing & Google Flow production (`flow-mcp`, `video-use`, `video-editing-skill`, `hyperframes`, `remotion-suite`, `openmontage-studio`).

Full standalone pack documentation lives in `antigravity-pack/README.md`.

### Ecosystem at a Glance

| Layer                               |  Count  |      Active by Default       | Details                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| :---------------------------------- | :-----: | :--------------------------: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **REA Core (`rea-agents` v7.1.0)**  |    1    |             Yes              | `rea` MCP server (see generated catalog), CLI command suite, 6 prompts, skill **v64** + Antigravity / Gemini CLI / Claude Code / shared skill installer                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Bundled Modular Plugins**         | **70**  |   **55** (`15` on-demand)    | Zero-collision packages in `antigravity-pack/plugins/` deployed to `~/.gemini/config/plugins/`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Agent Skills**                    | **536** |   **240** (+296 on-demand)   | Progressive-disclosure `SKILL.md` playbooks (loaded on demand when triggered)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| **Specialist Subagents**            | **283** |   **48** (+235 on-demand)    | Dedicated role agents across security, architecture, code review, verification/impact auditing, comprehensive SEO & GEO audits, DB, QA, a11y, C#, PHP, Bengali, polyglot/AI/ops/Anthropic extras, and 10 on-demand VoltAgent packs (172 subagents)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| **MCP Servers**                     | **17**  | **14** (+3 on-demand/opt-in) | `rea`, `craft-anything` (local stdio Rust), `spec-kit` (7 Python SDD tools), `headroom` (local stdio Python context compression/retrieval), `markitdown` (local stdio Python `convert_to_markdown` URI/doc MCP), `mobbin` (Streamable HTTP OAuth — 600k+ UI screens), `shadcn` (7 Node.js React Bits & registry tools), `obscura` (local stdio Rust+V8 browser), `playwright`, `chrome-devtools`, `ffmpeg-skill` (local stdio Python), `earshot` (local stdio Python SFX/audio), `flow-mcp` (23 Node.js Google Flow / Kokoro / Studio tools), `higgsfield-mcp` (Streamable HTTP), plus on-demand `serena` (LSP semantic coding — disabled by default) and opt-in `claude-mem` (local stdio + 5 lifecycle hooks) & `gemini-mcp` (34 Gemini 3 multimodal tools) |
| **Local CLI / Venv / Bun Runtimes** | **14**  |             Yes              | Pre-installed in `~/.gemini/config/mcp-runtimes` / per-user app data: `skills` (`v1.9.1`), `@firecrawl/anydoc` (`v0.2.5`), `markitdown` (`v0.1.10` / `markitdown-mcp v0.0.1a9` Python venv), `shadcn` (`v4.24.1`), `@rlabs-inc/gemini-mcp` (`v0.8.1`), `flow-mcp` (`v0.1.0` Node/TS runtime), `spec-kit` (`specify-cli v1.5.0` Python venv), `gravitas` (`v4.0.0` venv), `conductor-oss` (`v0.1.9` native Go CLI), `geo-seo` (`v1.0.0` Python venv), `claude-seo` (`v2.7.1` managed Python venv), `video-editing-skill` (`v1.0.0` Pillow venv), `video-use` (`v0.1.0` Python venv), and `reanimate` (`v1.0.0` Bun/Playwright runtime)                                                                                                                         |

### Quick Install & Setup (Windows / macOS / Linux)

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

> **Restart Antigravity** after steps 2, 3, or 5 so the Language Server reloads newly deployed plugins, MCP servers, and lifecycle hooks.
>
> **Claude-Mem provider setup:** After step 3, start the worker and choose an observer LLM provider (`gemini`, `openrouter`, `claude`, `codex`, or `host`) via `npx claude-mem install --setup browser` (or `npx claude-mem start` and visit the local web UI shown in `npx claude-mem doctor`).

#### Recommended Antigravity Marketplace Companions

- **Superpowers** (`antigravity-plugins-partners/plugin/superpowers`) — `brainstorming` → `writing-plans` → `using-git-worktrees` → `subagent-driven-development` → `test-driven-development` → `systematic-debugging` → `verification-before-completion`
- **Context7** (`antigravity-plugins-partners/plugin/context7`) — Live, version-accurate SDK/framework documentation lookup

#### Turning On-Demand Plugins On or Off

Fifteen specialized plugins (`ecc-languages`, `ecc-agentic-ai`, `ecc-ops-business`, `anthropic-official-extras`, `serena`, and all 10 `voltagent-*` subagent packs) ship with `"disabled": true` in `plugin.json` — keeping context lean and preventing Serena's background LSP server from auto-starting until you explicitly need it. Toggle any of them on from Antigravity's **Plugins Manager**, via `agy plugin enable <name>`, or by declaring overrides in `~/.gemini/config/config.json` (which persist across reinstalls):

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

### Bundled Modular Plugins (`antigravity-pack/plugins/`)

| Plugin                          |    Ver    | Skills | Subagents | MCP / Runtime                                                |   State   |          License          | Purpose                                                                                                                                                                                                                                                                                                                                                                                            |
| :------------------------------ | :-------: | :----: | :-------: | :----------------------------------------------------------- | :-------: | :-----------------------: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`rea-security-forensics`**    |  `1.0.0`  |   13   |     1     | —                                                            |  Active   |            MIT            | Master `rea-end-to-end-pipeline` playbook + 12 Trail of Bits binary/APK/crypto/variant/YARA/static-analysis skills + `rea-security-auditor`                                                                                                                                                                                                                                                        |
| **`craft-anything`**            |  `0.6.1`  |   1    |     0     | `craft-anything` (stdio Rust)                                |  Active   |     MIT / Apache-2.0      | Pure-Rust clean-room & deep reverse-engineering engine (`github.com/storytold/craft-anything`): PE/ELF/Mach-O disassembler & decompiler, .NET/DEX/Wasm/firmware/PCAP/SQLite decoders, durable investigation memory                                                                                                                                                                                 |
| **`architecture-studio`**       |  `1.0.0`  |   4    |     1     | —                                                            |  Active   |            MIT            | 5-phase EventStorming `system-design`, `interactive-architecture-diagram`, `layered-architecture-diagram`, `documentation-and-adrs` + `system-architect`                                                                                                                                                                                                                                           |
| **`engineering-craft`**         |  `1.0.0`  |   20   |     3     | —                                                            |  Active   |            MIT            | Curated Addy Osmani & Vercel Labs SDLC, API design, incremental dev, UI craft, React/Next & Core Web Vitals skills + 3 review/QA/perf subagents                                                                                                                                                                                                                                                    |
| **`ecc-core`**                  |  `2.2.3`  |   32   |    15     | —                                                            |  Active   |            MIT            | Active core from `github.com/affaan-m/ecc`: 15 zero-overlap specialist subagents + Database, Backend, C#/.NET, PHP/Laravel, Python, Windows E2E, DevOps, OWASP 2025, Bengali NLP & Eval skills                                                                                                                                                                                                     |
| **`ecc-languages`**             |  `2.2.3`  |   80   |    26     | —                                                            | On-demand |            MIT            | Polyglot expansion from `affaan-m/ecc`: Go, Rust, C++, Java/Spring/Quarkus, Kotlin, Swift/Apple, Flutter/Dart, Vue/Nuxt/Angular, Rails, Perl, F#, Godot & UI motion                                                                                                                                                                                                                                |
| **`ecc-agentic-ai`**            |  `2.2.3`  |  118   |    24     | —                                                            | On-demand |            MIT            | Agentic & AI expansion from `affaan-m/ecc`: autonomous loops, multi-model councils, GAN/eval harnesses, PyTorch/MLE, scientific DBs, OSINT & deep research                                                                                                                                                                                                                                         |
| **`ecc-ops-business`**          |  `2.2.3`  |   86   |     7     | —                                                            | On-demand |            MIT            | Ops & domain expansion from `affaan-m/ecc`: Cisco/VLAN/WireGuard, ClickHouse, DeFi/EVM security, HIPAA, supply chain, SEO, content, social & investor ops                                                                                                                                                                                                                                          |
| **`claude-code-setup`**         |  `1.0.1`  |   1    |     0     | —                                                            |  Active   |        Apache-2.0         | Official Anthropic `claude-automation-recommender` (`anthropics/claude-plugins-official`): read-only codebase analyzer recommending tailored hooks, subagents, skills, plugins, and MCP servers                                                                                                                                                                                                    |
| **`frontend-design`**           |  `1.1.1`  |   1    |     0     | —                                                            |  Active   |        Apache-2.0         | Official Anthropic `frontend-design` (`anthropics/claude-plugins-official`): distinctive, production-grade web UI craft avoiding generic AI templates                                                                                                                                                                                                                                              |
| **`skill-creator`**             |  `1.0.0`  |   1    |     0     | Python eval/packaging helpers                                |  Active   |        Apache-2.0         | Official Anthropic `skill-creator` (`anthropics/claude-plugins-official`): skill authoring, eval benchmarking, interactive HTML eval viewer, description optimization, and packaging                                                                                                                                                                                                               |
| **`playground`**                |  `1.0.0`  |   1    |     0     | —                                                            |  Active   |        Apache-2.0         | Official Anthropic `playground` (`anthropics/claude-plugins-official`): self-contained single-file interactive HTML explorers (`code-map`, `concept-map`, `data-explorer`, `design-playground`, `diff-review`, `document-critique`)                                                                                                                                                                |
| **`mcp-server-dev`**            |  `1.0.0`  |   3    |     0     | —                                                            |  Active   |        Apache-2.0         | Official Anthropic MCP dev suite (`anthropics/claude-plugins-official`): `build-mcp-server`, `build-mcp-app`, and `build-mcpb` + 17 reference guides                                                                                                                                                                                                                                               |
| **`claude-md-management`**      |  `1.0.0`  |   1    |     0     | —                                                            |  Active   |        Apache-2.0         | Official Anthropic `claude-md-improver` (`anthropics/claude-plugins-official`): audits and refines repository `CLAUDE.md` / `AGENTS.md` instruction files                                                                                                                                                                                                                                          |
| **`anthropic-official-extras`** |  `1.0.0`  |   11   |     6     | —                                                            | On-demand |        Apache-2.0         | On-demand Apache-2.0 official Anthropic extras (`anthropics/claude-plugins-official`): `plugin-dev` (7 authoring skills + 3 agents), `project-artifact`, `math-olympiad`, and `math-proof` (`siege`/`solo` + 3 proof agents)                                                                                                                                                                       |
| **`claude-mem`**                | `17.1.1`  |   13   |     0     | `claude-mem` (opt-in via `setup-runtime.mjs`)                |  Active   |        Apache-2.0         | Persistent cross-session memory (`github.com/thedotmack/claude-mem`): 13 curated skills + live Bun/SQLite/Chroma worker, MCP search server, and 5 Antigravity lifecycle hooks                                                                                                                                                                                                                      |
| **`headroom`**                  | `0.45.0`  |   1    |     0     | `headroom` (stdio Python)                                    |  Active   |        Apache-2.0         | Reversible LLM context optimization & CCR retrieval (`github.com/headroomlabs-ai/headroom`, `headroom-ai`): offline local stdio MCP (`headroom_compress`, `headroom_retrieve`, `headroom_stats`) plus proxy/SDK/CLI playbook                                                                                                                                                                       |
| **`harness2`**                  |  `0.1.0`  |   1    |     0     | `setup-harness2.mjs` (`uv` helper)                           |  Active   |        Apache-2.0         | Google Research recursive agent harnessing (`github.com/google-research/harness2`, arXiv:2610.14224): 8-component contrastive Propose–Probe–Compose optimization + JobBench/LAB/WorkBuddy-Bench guides                                                                                                                                                                                             |
| **`gravitas`**                  |  `4.0.0`  |   2    |     3     | `gravitas` CLI venv + opt-in hooks                           |  Active   |            MIT            | Evidence-backed agent reliability runtime (`github.com/udaysharmadev/Gravitas`): 6 invariants, task contracts, `gravitas` + `gravitas-highstakes` skills, `impact-auditor`/`investigator`/`verifier` subagents, and opt-in Native hooks (`setup-hooks.mjs`)                                                                                                                                        |
| **`spec-kit`**                  |  `1.5.0`  |   10   |     0     | `spec-kit` (`specify mcp` stdio Python + CLI venv)           |  Active   |            MIT            | Official GitHub Spec-Driven Development (`github.com/github/spec-kit`, `specify-cli v1.5.0`): `spec-kit` guide + 9 native `speckit-*` workflow skills (`constitution`, `specify`, `clarify`, `plan`, `tasks`, `analyze`, `checklist`, `implement`, `converge`), SHA-256-verified isolated Python venv, and 7-tool stdio MCP server                                                                 |
| **`gemini-conductor`**          |  `0.3.0`  |   6    |     0     | Antigravity modal rule + `resume.py`                         |  Active   |        Apache-2.0         | Spec-Driven Development (`github.com/gemini-cli-extensions/conductor`): `conductor-setup`, `conductor-new-track`, `conductor-implement`, `conductor-status`, `conductor-review`, `conductor-revert` + `rules/conductor_antigravity.md`                                                                                                                                                             |
| **`conductor-oss`**             |  `1.8.0`  |   1    |     0     | `conductor` Go CLI (`v0.1.9`) + `conductor_api.py`           |  Active   |        Apache-2.0         | Durable workflow & AI agent orchestration (`github.com/conductor-oss/conductor` `v3.34.10` + `conductor-skills` + `conductor-cli`): `conductor` skill, 17 references, Python/TS/Java/C# agent & workflow examples, 40-rule optimizer, and standalone SHA-256-verified CLI                                                                                                                          |
| **`cli-anything`**              |  `0.4.0`  |   2    |     0     | `cli-anything-hub` (optional `pip`)                          |  Active   |        Apache-2.0         | HKUDS CLI-Anything (`github.com/HKUDS/CLI-Anything`, arXiv:2606.03854): `cli-anything` GUI-to-CLI harness builder (`HARNESS.md`, 5 commands, 8 guides, 3 Python scripts) + `cli-hub-meta-skill`                                                                                                                                                                                                    |
| **`serena`**                    |  `2.1.0`  |   1    |     0     | `serena` (stdio Python LSP — on-demand)                      | On-demand |     **GPL-3.0 / MIT**     | Oraios Serena (`github.com/oraios/serena`): LSP-powered semantic symbol overview/search, cross-file reference tracing, atomic `replace_symbol_body` / `rename_symbol` refactoring, and project memories using `--context=antigravity` (disabled by default to avoid auto-startup; enable when needed)                                                                                              |
| **`gemini-mcp`**                |  `0.8.1`  |   1    |     0     | `gemini-mcp` (opt-in via `setup-mcp.mjs`)                    |  Active   |            MIT            | RLabs Gemini 3 multimodal & research MCP (`github.com/rlabs-inc/gemini-mcp`, 34 Gemini tools / 18 groups): Deep Research, 4K Nano Banana Pro image gen/edit, Veo video, 30-voice TTS, YouTube/PDF/URL analysis, Google Search, Python exec, context caching                                                                                                                                        |
| **`vercel-skills`**             |  `1.9.1`  |   1    |     0     | `skills` CLI (in `mcp-runtimes`)                             |  Active   |            MIT            | Official open agent skills CLI & `find-skills` discovery workflow (`github.com/vercel-labs/skills`, `skills.sh`) with native Antigravity targeting (`-a antigravity`)                                                                                                                                                                                                                              |
| **`anydoc`**                    |  `0.2.5`  |   1    |     0     | `@firecrawl/anydoc` CLI (in `mcp-runtimes`)                  |  Active   |            MIT            | Fast Rust document-to-Markdown converter (`github.com/firecrawl/anydoc`): `convert-documents-to-markdown` for Word, PowerPoint, Excel, OpenDocument, RTF, EPUB, CSV, and PDF                                                                                                                                                                                                                       |
| **`markitdown`**                | `0.1.10`  |   1    |     0     | `markitdown-mcp` (stdio Python venv)                         |  Active   |            MIT            | Microsoft MarkItDown (`github.com/microsoft/markitdown`, `v0.1.10` + `markitdown-mcp v0.0.1a9`): `convert_to_markdown(uri)` for PDF, Office, HTML, CSV, JSON, XML, ZIP, EPUB, audio metadata, YouTube URLs, and `http`/`https`/`file`/`data` URIs                                                                                                                                                  |
| **`academic-writing-skills`**   |  `2.1.0`  |   2    |     0     | 19 Python audit scripts                                      |  Active   |            MIT            | Evidence-safe academic manuscript drafting & peer-review suite (`github.com/WenyuChiou/academic-writing-skills`): `academic-writing-skills` + `paper-review`, 30 section/domain overlays, and citation/prose/consistency auditors                                                                                                                                                                  |
| **`humanize-writing`**          |  `2.0.0`  |   1    |     0     | —                                                            |  Active   |            MIT            | Editorial AI-tell detector & natural prose rewriter (`github.com/jpeggdev/humanize-writing`): based on Wikipedia's "Signs of AI writing" guide with bundled `ai-tells.md` reference                                                                                                                                                                                                                |
| **`humanize-writing-skill`**    |  `1.0.0`  |   1    |     0     | —                                                            |  Active   |            MIT            | 3-pass writing humanizer & voice calibrator (`github.com/lguz/humanize-writing-skill`, disambiguated skill name): catches vocabulary, structure, and tone tells using bundled AI patterns dictionary and voice profiles                                                                                                                                                                            |
| **`humanizer`**                 |  `4.0.0`  |   1    |     0     | —                                                            |  Active   |            MIT            | Self-contained AI-prose de-staging skill (`github.com/blader/humanizer`): removes staged openers, not-X-but-Y contrasts, forced triads, one-line closers, inflated claims, and stock AI vocabulary without altering meaning                                                                                                                                                                        |
| **`windows-safe-cleanup`**      |  `1.0.0`  |   1    |     0     | Zero-dep PowerShell 5.1+ audit/cleanup scripts               |  Active   |            MIT            | Audit-first Windows 10/11 storage auditor & allowlist-only optional-cache cleaner: multi-drive read-only forensic audit, `DryRun`-default cleanup (`G1`–`G6` + optional `G7`–`G9`), Zero-Touch `C:\Windows`/Registry guard, NTFS ReparsePoint/junction safety, hardlink-aware `uv`/`pnpm` pruning, `_MEI*`/PFRO/2h Temp guards, and before/after integrity checks                                  |
| **`replica-suite`**             |  `1.0.0`  |   11   |     0     | —                                                            |  Active   |            MIT            | Clean-room app-cloning lifecycle (`replica-recon` → `architect` → `design` → `build` → `backend` → `test` → `diff` → `entrepreneur` → `brand` → `launch` → `deploy`) + 6 stdlib Python helpers                                                                                                                                                                                                     |
| **`unslop`**                    |  `1.0.0`  |   1    |     0     | Playwright snapshot helper                                   |  Active   |       **CC-BY-4.0**       | Anti-AI-slop UI design-director redline skill (`github.com/heydamir/unslop`): 9 ordered craft passes, live-site snapshotting, and optional before/after story videos                                                                                                                                                                                                                               |
| **`awwwards`**                  |  `1.9.0`  |   1    |     0     | —                                                            |  Active   |            MIT            | Jury-standard web design & real-browser audit (`github.com/SandroHub013/awwwards-skill`): Design 40 / Usability 30 / Creativity 20 / Content 10 rubric, 8-phase build method, 19 guides, GSAP/Lenis & WebGL templates                                                                                                                                                                              |
| **`motionsites-web-builder`**   |  `2.0.0`  |   1    |     0     | `shoot.py` QA script + SHA-256 local asset cache             |  Active   |  **MIT / © MotionSites**  | Cinematic landing page & hero builder (`github.com/Motionsites-AI/claude-skill`): 13 MIT guides with 55+ recipes (3D/WebGL, liquid glass, scroll stories, kinetic type), look-and-fix QA rubric + `shoot.py`, and SHA-256-verified local hydration of 16 free designs & 76 hero videos/contact sheets                                                                                              |
| **`mobbin`**                    |  `1.5.0`  |   4    |     0     | `mobbin` (Streamable HTTP OAuth)                             |  Active   |            MIT            | Official Mobbin UI/UX design references (`github.com/mobbin/skills` + `mobbin-mcp-server`, 600,000+ real app screens): `best-practices`, `search`, `redesign-screen` (with HTML boards & `embed-images.py`), and `plain-writing`                                                                                                                                                                   |
| **`ui-ux-pro-max`**             | `2.15.0`  |   1    |     0     | Zero-dep Python 3 CLI (`search.py`)                          |  Active   |            MIT            | Searchable UI/UX design intelligence (`github.com/nextlevelbuilder/ui-ux-pro-max-skill`): 80 styles, 194 palettes & reasoning rules, 74 font pairings, 141 UX guidelines, 105 icons, 20 GSAP presets, 25 charts, W3C DTCG/CSS tokens, HTML previews, and 23 stacks                                                                                                                                 |
| **`reanimate`**                 |  `1.0.0`  |   1    |     0     | `reanimate` Bun/Playwright runtime                           |  Active   |            MIT            | Frame-by-frame animation reverse-engineering & cloner (`github.com/NiazMorshed2007/reanimate`): deterministic `--clock virtual` capture, WebGL/WebGPU/Three.js `--gl` shader & scene-graph tracing, easing/spring curve fitting, and iterative visual diff sheets                                                                                                                                  |
| **`react-bits`**                |  `1.0.0`  |   1    |     0     | `shadcn` (stdio Node.js MCP, 7 tools) + `react_bits.mjs` CLI |  Active   | **MIT / Upstream MIT+CC** | Official React Bits Antigravity integration (`github.com/DavidHDev/react-bits`, 223 animated React/Next.js components across 5 categories & 4 JS/TS+CSS/TW flavors + 201 Sound Lab presets): pre-wired local `shadcn` MCP, offline metadata catalog & flavor detector, and safe additive `@react-bits` `components.json` setup (zero upstream source redistributed)                                |
| **`geo-seo`**                   |  `1.0.0`  |   17   |     5     | `geo-seo` Python venv                                        |  Active   |            MIT            | GEO-first AI search & SEO optimization suite (`github.com/zubair-trabzada/geo-seo-claude` + `geo-seo-master`): 17 skills (`geo`, `geo-seo-master` 2026 Web+AI/Gemini Gem master playbook, audit, citability, AI crawlers, `llms.txt`, brand mentions, platforms, JSON-LD schema, technical, content, reports/PDF, CRM prospect/proposal/compare), 5 parallel audit subagents, and Python utilities |
| **`claude-seo`**                |  `2.7.1`  |   29   |    20     | `claude-seo` managed Python venv + 72 scripts                |  Active   |            MIT            | Full-spectrum SEO audit & growth engine (`github.com/AgriciDaniel/claude-seo`): `claude-seo` hub + 28 `seo-*` skills (technical, E-E-A-T, schema, sitemaps, CWV/INP, local/Maps, backlinks, GEO, agentic browsing, ecommerce, hreflang, SXO, clustering, drift, Google/GSC/GA4), 20 specialist subagents, and 11 optional extensions                                                               |
| **`obscura`**                   |  `0.2.8`  |   1    |     0     | `obscura` (stdio Rust+V8 browser)                            |  Active   |        Apache-2.0         | Pure-Rust + V8 headless browser engine (`github.com/h4ckf0r0day/obscura`): native CSS/SVG/Canvas rendering, screenshots, PDF export, parallel `scrape`, Puppeteer/Playwright CDP server, and built-in stdio/HTTP MCP server without Chromium                                                                                                                                                       |
| **`playwright-qa`**             |  `1.0.0`  |   1    |     0     | `playwright` (`@playwright/mcp`)                             |  Active   |            MIT            | Automated Chrome E2E testing, accessibility tree snapshots, and Playwright trace / HAR capture for REA                                                                                                                                                                                                                                                                                             |
| **`chrome-devtools-plugin`**    | `0.21.0`  |   1    |     0     | `chrome-devtools` (`chrome-devtools-mcp`)                    |  Active   |            MIT            | Live Chrome DevTools Core Web Vitals (LCP/INP/CLS), CPU/memory flamecharts, and runtime network payload inspection                                                                                                                                                                                                                                                                                 |
| **`remotion-suite`**            | `4.0.545` |   13   |     0     | —                                                            |  Active   |            MIT            | Official `@remotion/skills`: `remotion-best-practices` router plus `create`, `markup`, `interactivity`, `studio`, `render`, `maps`, `captions`, `multimedia`, `saas`, `docs`, `license`, and `upgrade`                                                                                                                                                                                             |
| **`hyperframes`**               | `0.9.104` |   9    |     0     | —                                                            |  Active   |        Apache-2.0         | Official **HyperFrames by HeyGen**: HTML/CSS/GSAP deterministic motion graphics (`hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `remotion-to-hyperframes`, `reverse-any-video`, `style-sampling`, `slideshow`, `figma`)                                                                                                                                                    |
| **`ghost-editor`**              |  `0.3.0`  |   1    |     0     | —                                                            |  Active   |            MIT            | Talking-head raw footage to finished `1080x1920` reels (`github.com/kurbaitaev/ghost-editor`): take selection, pause removal, face tracking, 19 named visual style recipes, approval sheets, and render QA                                                                                                                                                                                         |
| **`video-editing-skill`**       |  `1.0.0`  |   1    |     0     | `video-editing-skill` Pillow Python venv (`--with-whisper`)  |  Active   |     **MIT / OFL-1.1**     | Free talking-head editor (`github.com/social-media-skills/video-editing-skill`): silence/filler/retake cutting with plan-before-render approval, jump-cut punch-ins, audio leveling, SRT captions, YouTube chapters, OFL Poppins burned captions, vertical crops & cut-review sheets                                                                                                               |
| **`video-use`**                 |  `0.1.0`  |   2    |     0     | `video-use` Python venv (`librosa`/`matplotlib`/`pillow`)    |  Active   |            MIT            | Conversation-driven video editor by Browser Use (`github.com/browser-use/video-use`): `video-use` (Scribe transcripts, packed takes, filmstrip/waveform `timeline_view.py`, per-segment grading & lossless concat with PTS-shifted overlays & subtitles last) + disambiguated `video-use-manim` (14 Manim reference guides)                                                                        |
| **`ffmpeg-skill`**              |  `4.3.6`  |   1    |     0     | `ffmpeg-skill` (stdio Python)                                |  Active   |            MIT            | Local FFmpeg video/audio editor (`github.com/kajisho5/ffmpeg-skill`, zero-dependency stdlib Python MCP actions): loudness, silence removal, captions, HDR-to-SDR, platform checks                                                                                                                                                                                                                  |
| **`earshot`**                   |  `1.0.0`  |   2    |     0     | `earshot` (stdio Python SFX/Audio)                           |  Active   |            MIT            | Procedural SFX synthesis & audio reasoning (`github.com/Leonxlnx/earshot`, 20 Python SFX tools): 922 catalogue designs, 99 recipe cookbook, 252-sound film bank, `earshot` + `real-sound` launch-film soundtrack toolkit, and optional CLAP/AudioSet listening models                                                                                                                              |
| **`whisper-captions`**          |  `1.0.0`  |   1    |     0     | —                                                            |  Active   |            MIT            | Local Whisper / `faster-whisper` / WhisperX auto-captions with bundled Python exporter for `.srt`, `.vtt`, Remotion `.captions.json`, and viral 9:16 `.ass` karaoke/pop subtitles                                                                                                                                                                                                                  |
| **`yt-dlp-media`**              |  `1.0.0`  |   1    |     0     | —                                                            |  Active   |            MIT            | Zero-API-key `yt-dlp` video, audio, subtitle, metadata, and time-range clip downloader (`--download-sections`, edit-ready H.264/MP4) with safe shell-free Python helper                                                                                                                                                                                                                            |
| **`higgsfield-studio`**         | `0.14.0`  |   10   |     0     | `higgsfield-mcp` (Streamable HTTP)                           |  Active   |            MIT            | `editorial-motion-graphics` (Vox/documentary cutouts) + official Higgsfield Streamable HTTP MCP + all 9 official `higgsfield-ai/skills` (`faceless-video`, `generate`, `soul-id`, `product-photoshoot`, `brandkit`, `marketplace-cards`, `websites`, `youtube-thumbnail`, `video-explainer`)                                                                                                       |
| **`flow-mcp`**                  |  `0.1.0`  |   1    |     0     | `flow-mcp` (stdio Node.js MCP, 23 tools + Studio UI)         |  Active   |          **ISC**          | Local Google Flow MCP & Studio (`github.com/GTAI-1/flow-mcp`): drives Flow via a dedicated Chrome profile using your Google Flow credits (Omni 1.2 Flash / Veo 3.1 / free Nano Banana 2K stills, character continuity, 39 techniques, local Kokoro / Gemini narration, whisper.cpp captions & FFmpeg assembly)                                                                                     |
| **`claude-shorts`**             |  `1.0.0`  |   1    |     0     | —                                                            |  Active   |            MIT            | Interactive 10-step longform-to-shortform pipeline (`github.com/AgriciDaniel/claude-shorts`): faster-whisper transcription, 5-dimension viral scoring, audio-aware boundary snapping, Remotion captions, and export                                                                                                                                                                                |
| **`openmontage-studio`**        |  `1.0.0`  |   2    |     0     | —                                                            |  Active   |       **AGPL-3.0**        | Agentic video production studio (`github.com/OpenMontageInc/OpenMontage`): `openmontage` (12 YAML pipelines, 150+ Layer-2 skills, Backlot storyboard) + `openmontage-reference-analyst`                                                                                                                                                                                                            |
| **`lemo-opuscar`**              |  `2.0.0`  |   1    |     0     | —                                                            |  Active   |  **MIT / CC-BY-NC-4.0**   | 99 code-rendered film styles (`github.com/lemomo-ai/lemo-opuscar`): sparse-clones `~/lemo-opuscar` to direct, draw (canvas/WebGL), score, narrate, and mix short films entirely in code or author custom styles (`~/lemo-my-styles/`)                                                                                                                                                              |
| **`voltagent-core-dev`**        |  `1.0.4`  |   0    |    13     | —                                                            | On-demand |            MIT            | VoltAgent Core Dev subagents (`github.com/VoltAgent/awesome-claude-code-subagents`): backend, frontend, fullstack, mobile, API design, GraphQL, WebSockets, microservices, Electron & UI                                                                                                                                                                                                           |
| **`voltagent-lang`**            |  `1.0.4`  |   0    |    30     | —                                                            | On-demand |            MIT            | VoltAgent Language Specialists (`VoltAgent/awesome-claude-code-subagents`): TypeScript, Python, Go, Rust, Java, C#, C++, Swift, Kotlin, Flutter, React, Next.js, Vue, Angular, Django, Laravel, Rails, Spring, SQL & PowerShell                                                                                                                                                                    |
| **`voltagent-infra`**           |  `1.0.2`  |   0    |    17     | —                                                            | On-demand |            MIT            | VoltAgent Infrastructure & Cloud (`VoltAgent/awesome-claude-code-subagents`): Kubernetes, Terraform, Docker, AWS, Azure, GCP, SRE, incident response, networking & DB ops                                                                                                                                                                                                                          |
| **`voltagent-qa-sec`**          |  `1.1.5`  |   0    |    20     | —                                                            | On-demand |            MIT            | VoltAgent Quality & Security (`VoltAgent/awesome-claude-code-subagents`): `voltagent-code-reviewer` (disambiguated), security auditor, pentester, QA, test automator, chaos, perf, a11y & compliance                                                                                                                                                                                               |
| **`voltagent-data-ai`**         |  `1.0.2`  |   0    |    13     | —                                                            | On-demand |            MIT            | VoltAgent Data & AI (`VoltAgent/awesome-claude-code-subagents`): AI engineer, LLM architect, ML/MLOps, NLP, prompt engineering, data pipelines, data science & PostgreSQL                                                                                                                                                                                                                          |
| **`voltagent-dev-exp`**         |  `1.0.4`  |   0    |    17     | —                                                            | On-demand |            MIT            | VoltAgent Developer Experience (`VoltAgent/awesome-claude-code-subagents`): CLI/MCP dev, build/deps, git workflow, legacy modernizer, refactoring, docs & DX optimization                                                                                                                                                                                                                          |
| **`voltagent-domains`**         |  `1.0.6`  |   0    |    18     | —                                                            | On-demand |            MIT            | VoltAgent Specialized Domains (`VoltAgent/awesome-claude-code-subagents`): blockchain, fintech, payments, embedded, IoT, game dev, quant, risk, API docs & `voltagent-seo-specialist` (disambiguated)                                                                                                                                                                                              |
| **`voltagent-biz`**             |  `1.0.8`  |   0    |    21     | —                                                            | On-demand |            MIT            | VoltAgent Business & Product (`VoltAgent/awesome-claude-code-subagents`): product/project management, business analysis, UX research, scrum, technical writing, legal & customer ops                                                                                                                                                                                                               |
| **`voltagent-meta`**            |  `1.0.5`  |   0    |    12     | —                                                            | On-demand |            MIT            | VoltAgent Meta-Orchestration (`VoltAgent/awesome-claude-code-subagents`): multi-agent coordinator, workflow orchestrator, context manager, error coordinator, knowledge synthesizer & governance                                                                                                                                                                                                   |
| **`voltagent-research`**        |  `1.0.5`  |   0    |    11     | —                                                            | On-demand |            MIT            | VoltAgent Research & Analysis (`VoltAgent/awesome-claude-code-subagents`): research analyst, market/competitive research, trend forecasting, search synthesis & scientific literature                                                                                                                                                                                                              |

### Where & How to Use Every Capability Properly

Antigravity uses **progressive disclosure**: active skills activate automatically when your prompt matches their domain, or you can name any skill, subagent, or MCP server explicitly (e.g. _"Use the `awwwards` skill to audit..."_, _"Delegate to `database-reviewer`..."_, _"Search past sessions with `mem-search`..."_).

#### 1. Reverse Engineering, Forensics & Security Auditing

- **REA Core (`rea` MCP + `reverse-engineer-anything` skill):** Inspect shipped binaries (PE/ELF/Mach-O), .NET/IL2CPP, Android APKs/DEX/JNI, Electron/JS bundles, Wasm, firmware/UEFI, PCAPs, EVTX logs, SQLite, and HAR/Playwright traces. Always start with `binary_session` or `inspect_artifact`, keep observations/derivations/inferences/unknowns distinct, and verify health with `node scripts/rea.mjs doctor --client antigravity --skill`.
- **`craft-anything` (`craft-anything` MCP + skill):** Standalone pure-Rust reverse engineering and clean-room workbench with durable investigation memory. Start with `core_brief_write` + `core_plan_update`, enable only needed toolsets via `list_toolsets` → `enable_toolset`, record verified findings (`core_finding_record`), and track unknowns (`core_unknown_add`).
- **`rea-security-forensics` (13 skills + `rea-security-auditor`):** Always start unfamiliar audits with `audit-context-building`; use `differential-review` on diffs, `constant-time-analysis` and `zeroize-audit` on crypto/secrets, `firebase-apk-scanner` on APKs, `dwarf-expert` on debug info, `semgrep`/`sarif-parsing`/`variant-analysis`/`yara-rule-authoring` for sweeps, and `rea-end-to-end-pipeline` for forensic-to-rebuild projects.
- **`ecc-core` Security Skills (`web-perimeter-owasp-2025-audit`, `security-bounty-hunter`, `agent-security-hardening`, `mcp-dependency-review`, `laravel-security`):** Run `mcp-dependency-review` statically before approving any repo `.mcp.json` (never executes servers); run `web-perimeter-owasp-2025-audit` before production launch.

#### 2. Cross-Session Memory, Harness Engineering & Agent Ecosystem

- **`claude-mem` (13 skills + `claude-mem` MCP + 5 Antigravity hooks):** Always follow the 3-step `mem-search` loop — `search` (compact index) → `timeline` (context) → `get_observations(ids=[...])` (full details only for filtered IDs; use `get_tool_uses` only when exact raw I/O is needed). Save durable decisions with `save_memory`. Use `smart-explore` for tree-sitter AST outlines before reading large files, `handoff` for `HANDOFF.md`, `standup` across worktrees/PRs, `timeline-report` / `weekly-digests` for project history, and `backup-setup` for DB snapshots.
- **`headroom` (`headroom` MCP + `headroom` skill):** Reversible context compression and Compress-Cache-Retrieve (CCR) for large JSON/log/code outputs running offline locally (`HEADROOM_OFFLINE=1`). Call `headroom_compress(content, query=...)` to trim noise while caching the lossless original, `headroom_retrieve(hash_key, query=...)` to recover exact details on demand, and `headroom_stats` to inspect cumulative token savings, or consult the skill for Headroom proxy/SDK/CLI integration.
- **`harness2` (`harness2` skill + `setup-harness2.mjs`):** Optimize any agent harness without changing model weights across the **8 editable components** (`system prompt`, `guardrails`, `memory`, `skills`, `tool guidance`, `scripts`, `subagents`, `plugins`). Run contrastive **Propose → Probe → Compose** splitting invariant edits (`inv`) from domain edits (`dom`) under the omitted-is-inherited contract (`--mode parallel` explores wider; `--mode sequential` refines deeper), then capture lessons via experience reflection. Always preview benchmark runs with `--dry-run`; run full JobBench/LAB/WorkBuddy-Bench suites on Linux/WSL2.
- **`gravitas` (`gravitas` + `gravitas-highstakes` skills + 3 subagents + `gravitas` CLI + opt-in hooks):** Enforce the 6 engineering reliability invariants, task contracts, Tier-2 checkpoints, and fresh validator receipts (`gravitas proof`). Core skills, `impact-auditor`/`investigator`/`verifier` subagents, and the isolated `gravitas` CLI work immediately; opt into mechanical `PreToolUse`/`PostToolUse`/`Stop` enforcement hooks anytime via `node antigravity-pack/plugins/gravitas/scripts/setup-hooks.mjs --enable` (`--disable` reverts cleanly).
- **`spec-kit` (`spec-kit` MCP 7 tools + 10 skills + isolated `specify` CLI venv):** Official GitHub Spec-Driven Development (`github/spec-kit` v1.5.0). Initialize any workspace with `specify init --here --integration agy --script py` (or via `specify_run_command`), then execute `speckit-constitution` → `speckit-specify` → `speckit-clarify` → `speckit-plan` → `speckit-tasks` → `speckit-analyze` / `speckit-checklist` → `speckit-implement` → `speckit-converge`.
- **`gemini-conductor` (6 `conductor-*` skills + `rules/conductor_antigravity.md`):** Spec-Driven Development (**Context → Spec & Plan → Implement**) with persistent `conductor/` project context, track registries, interactive `ask_question` modal rules, review, and Git-aware logical reverts (`conductor-setup`, `conductor-new-track`, `conductor-implement`, `conductor-status`, `conductor-review`, `conductor-revert`).
- **`conductor-oss` (`conductor` skill + standalone `conductor` CLI `v0.1.9` + 17 references + `conductor_api.py`):** Build, run, schedule, monitor, and optimize durable Netflix/Orkes Conductor workflows and polyglot AI agents (Python/TS/Java/C#, LangChain, LangGraph, OpenAI Agents, Google ADK, Vercel AI, MCP, A2A) using the pre-installed SHA-256-verified Go CLI (`~/.gemini/config/mcp-runtimes/conductor-oss/v0.1.9/conductor(.exe)`) or stdlib REST fallback.
- **`gemini-mcp` (`gemini-mcp` skill + opt-in 34-tool MCP server):** Connect Google Gemini 3 Deep Research, 4K Nano Banana Pro image generation/editing, Veo 2.0 video, 30-voice TTS/dialogue, YouTube/PDF/URL analysis, Google Search grounding, Python code exec, and context caching. Set `GEMINI_API_KEY` in OS env and run `node antigravity-pack/plugins/gemini-mcp/scripts/setup-mcp.mjs --enable --preset research` (or `full`).
- **`cli-anything` (`cli-anything` + `cli-hub-meta-skill`):** Pass a local path or GitHub repo URL to `cli-anything` to follow vendored `references/HARNESS.md` through source analysis, architecture (`<APP>.md`), stateful Click + REPL + `--json` implementation, locked session writes, `TEST.md` + real-backend E2E tests, and packaged `SKILL.md` generation. For community CLIs, install `pip install cli-anything-hub`, search with `cli-hub search <topic>`, and always preflight workflow matrices (`cli-hub matrix preflight <matrix> --json` → scoped `--capability` install).
- **`claude-code-setup` (`claude-automation-recommender`):** Read-only codebase audit recommending tailored hooks, subagents, skills, plugins, and MCP servers.
- **`vercel-skills` (`find-skills` + pre-installed `skills` CLI):** Search `https://skills.sh` via `find-skills` (checks install counts, official authors, and stars) and install natively for Antigravity with `npx skills add <owner/repo@skill> -a antigravity -g` (global `~/.gemini/config/skills`) or without `-g` (workspace `.agents/skills`).
- **`anydoc` (`convert-documents-to-markdown` + pre-installed `@firecrawl/anydoc`):** Convert `.doc/.docx/.docm`, `.ppt/.pptx/.ppsx`, `.xls/.xlsx/.xlsb/.xlsm`, `.odt/.ods/.odp`, `.rtf`, `.epub`, `.csv`, and `.pdf` via `npx -y @firecrawl/anydoc <file> -o out.md` (prefer `-o` on large files; rerun exit code `3` scanned PDFs with `--ocr hosted`).
- **`markitdown` (`markitdown` skill + `markitdown` stdio Python MCP):** Convert `http:`, `https:`, `file:`, and `data:` URIs, ZIP archives, YouTube URLs, Office/PDF/HTML/CSV/JSON/XML/EPUB files, and audio metadata via `convert_to_markdown(uri)` (`MARKITDOWN_ENABLE_PLUGINS=false`) or the isolated `markitdown` CLI (`~/.gemini/config/mcp-runtimes/markitdown/v0.1.10/`).
- **`academic-writing-skills` (`academic-writing-skills` + `paper-review`):** Evidence-safe scholarly manuscript drafting, revision, citation/prose/consistency auditing (19 Python scripts), and non-mutating peer reviews across domain overlays.
- **`humanize-writing`, `humanize-writing-skill`, `humanizer`:** Three standalone AI-writing humanizers (`jpeggdev` Wikipedia tells, `lguz` 3-pass voice calibration, `blader` v4 de-staging) packaged with distinct skill names so all three coexist without collisions and can be toggled independently in Plugins Manager.
- **`windows-safe-cleanup` (1 skill + zero-dependency PowerShell 5.1+ audit & cleanup scripts):** Safely reclaim disk space on Windows 10/11 across `C:` and secondary drives. Always starts with a read-only audit (`audit-windows-storage.ps1`, including `RebootPending` detection) and a `DryRun`-default preview (`invoke-safe-cleanup.ps1 -Mode DryRun`), enforces an immutable Zero-Touch Guard over `C:\Windows`, Registry, installed programs, browser logins, and user projects, and executes only user-approved groups with before/after integrity checks.

#### 3. Architecture, Full-Stack Engineering & Clean-Room Cloning

- **`architecture-studio` (4 skills + `system-architect`):** Start with `system-design` (5-phase EventStorming, ERDs, state charts, sequence diagrams), record ADRs with `documentation-and-adrs`, and produce static SVG maps (`layered-architecture-diagram`) or click-through animated diagrams (`interactive-architecture-diagram`).
- **`serena` _(on-demand — disabled by default)_ (`serena` MCP + `serena` skill):** IDE-grade LSP semantic code navigation and refactoring across large codebases. Ships with `"disabled": true` so Serena does **not** auto-start at launch; enable via Plugins Manager, `agy plugin enable serena`, or `~/.gemini/config/config.json`, then call `activate_project` once per workspace, explore with `get_symbols_overview` → `find_symbol` → `find_referencing_symbols`, and make atomic symbol edits via `replace_symbol_body`, `insert_after_symbol`, and `rename_symbol`.
- **`engineering-craft` (20 skills + `staff-code-reviewer`, `qa-test-engineer`, `web-perf-auditor`):** Pair `source-driven-development` + Context7 before coding against unfamiliar APIs; use `api-and-interface-design`, `vercel-react-best-practices`, `frontend-ui-engineering`, `deprecation-and-migration`, `observability-and-instrumentation`, and `shipping-and-launch`.
- **`ecc-core` (32 skills + 15 active subagents) + 3 On-Demand ECC Packs:** Use stack-matched skills & reviewers (`postgres-patterns` + `database-reviewer`, `dotnet-patterns` + `csharp-testing` + `csharp-reviewer`, `laravel-patterns` + `laravel-tdd` + `php-reviewer`, `bengali-nlp` + `bengali-reviewer`, `windows-desktop-e2e`, `strategic-compact`). Toggle `ecc-languages`, `ecc-agentic-ai`, or `ecc-ops-business` on only when working deeply in those domains.
- **`replica-suite` (11 skills):** Follow the clean-room clone chain: `replica-recon` → `replica-architect` → `replica-design` → `replica-build` + `replica-backend` → `replica-test` → `replica-diff` → `replica-brand` → `replica-launch` → `replica-deploy`.

#### 4. UI Design Craft, Award-Grade Web & Browser Verification

- **`awwwards` (1 skill, 19 reference guides, 3 inspiration cards, starter & WebGL templates):** Complete Phases 0–2 **before writing code** (1-sentence concept → art direction tokens → **one** signature moment with mobile + reduced-motion fallbacks), build with GSAP/Lenis or WebGL only when justified, and verify in a real browser (`references/15-audit.md` + `references/14-anti-patterns.md`) until predicted score ≥ 7.0.
- **`motionsites-web-builder` (1 skill, 13 MIT guides / 55+ recipes, `shoot.py` + locally hydrated 16 designs & 76 background videos):** Build cinematic landing pages, hero sections, site upgrades, or precision Lovable/Bolt/v0/Cursor/Manus prompts from proven studio references. Pick **one** design from hydrated `examples/INDEX.md` (or MotionSites MCP if connected), swap copy/palette/media using visual contact sheets (`media/sheet-*.jpg` + `media/MEDIA.md`), build from `references/techniques/` recipes, then screenshot & fix via `python scripts/shoot.py index.html shots/` against `references/review.md`.
- **`mobbin` (`mobbin` HTTP MCP + 4 skills):** Search 600,000+ real production app screens & flows over Streamable HTTP (`https://api.mobbin.com/mcp`, OAuth on first use) and run evidence-backed screen redesigns (`best-practices`, `search`, `redesign-screen`, `plain-writing`) with HTML before/after boards while staying inside your own design system.
- **`ui-ux-pro-max` (1 skill, 23 stacks, zero-dependency Python search engine):** Run `search.py "<query>" --design-system --tokens css` to generate tailored design systems (`MASTER.md`), W3C DTCG/CSS tokens, HTML previews, and palette/typography/UX/accessibility guidance across 23 web, mobile, and desktop frameworks.
- **`reanimate` (1 skill, 5 guides, 8 Bun/TS tools + virtual clock & GPU tracers):** Reverse-engineer and recreate animations/interactions from a live URL, screen recording, MP4/GIF, or Lottie file (CSS, Framer Motion, GSAP, Canvas, WebGL/WebGPU, Three.js). Choose fidelity (`motion-faithful`, `pixel-faithful`, or `mixed`), capture with `capture.ts` (add `--clock virtual --gl --assets` for Canvas/3D), fit curves with `easing.ts`/`gl.ts`, and iterate `compare.ts` + `sheet.ts` until timing and pixels match.
- **`react-bits` (`shadcn` MCP 7 tools + `react-bits` skill + `react_bits.mjs` CLI):** Official Antigravity integration for `DavidHDev/react-bits` (223 animated React/Next.js components across Text Animations, Animations, Components, Micro, and Backgrounds + 201 Sound Lab presets). Auto-detect project `TS-TW`/`TS-CSS`/`JS-TW`/`JS-CSS` flavor via `react_bits.mjs detect`, browse via the pre-wired local `shadcn` MCP or offline catalog CLI, keep pages to 2–3 signature effects with mobile & `prefers-reduced-motion` fallbacks, and install directly from `https://reactbits.dev/r/` via `shadcn` or `jsrepo`.
- **`geo-seo` (17 skills + 5 parallel audit subagents + isolated Python venv):** Optimize websites for AI search engines (ChatGPT, Claude, Perplexity, Gemini, Google AI Overviews) and traditional SEO. Start with `geo` / `geo-audit` to run the 5 parallel subagents (`geo-ai-visibility`, `geo-platform-analysis`, `geo-technical`, `geo-content`, `geo-schema`), or use `geo-seo-master` for the standalone 6-pillar / 7-surface 2026 playbook (also directly uploadable as a Google Gemini Gem Knowledge file), check `robots.txt` AI crawlers & `llms.txt`, score citability, validate JSON-LD via `fetch_page.py`, and generate client Markdown/PDF reports.
- **`claude-seo` (29 skills + 20 specialist SEO subagents + 72 SSRF-safe Python scripts):** Full-spectrum SEO auditing, technical/CWV/INP/schema/sitemap/image/local/Maps/backlink/ecommerce/hreflang/SXO/topic-clustering/drift/agentic-browsing analysis, and Google API (GSC/PSI/CrUX/GA4) reporting (`claude-seo` hub + 28 `seo-*` skills + 11 optional extensions). Bundled scripts run via `python ~/.gemini/config/plugins/claude-seo/scripts/runtime.py run <script.py>`; add optional Playwright Chromium anytime via `node antigravity-pack/plugins/claude-seo/scripts/install-runtime.mjs --with-browser`.
- **`unslop` (1 skill + Playwright snapshot & before/after story video scripts):** Run on UI code or a live URL snapshot (`scripts/snapshot.mjs`) to audit AI-slop tells, set a 5-line product-derived direction, run **9 ordered craft passes** (Spacing → Color → Icons → Copy → Type → Layout → Details → Visuals → Motion), and optionally render before/after story videos (`scripts/story.mjs`).
- **`obscura` (`obscura` MCP + `obscura` skill + CLI/CDP):** Lightweight pure-Rust + V8 headless browser engine without Chromium — wired automatically as a local stdio MCP (`obscura mcp`) for navigation, compact accessibility snapshots, Markdown/link extraction, native PNG screenshots & PDF export, or `obscura serve` for Puppeteer/Playwright CDP automation (pass `--allow-private-network` for localhost dev servers).
- **`playwright-qa` & `chrome-devtools-plugin`:** Use `playwright` MCP (`browser_snapshot`, traces, HAR captures) for E2E and REA web-capture correlation; use `chrome-devtools` MCP (`chrome-devtools-perf`) for measured LCP/INP/CLS, Lighthouse audits, and CPU/memory profiling.

#### 5. Video Production, Motion Graphics & Media Pipelines

- **Ingest, Captions & Editing (`yt-dlp-media` + `whisper-captions` + `ffmpeg-skill`):** Download edit-ready H.264/MP4 clips via `yt-dlp-media`, generate `.srt`/`.vtt`/Remotion `.captions.json`/9:16 `.ass` subtitles via `whisper-captions`, and edit/normalize/QA via `ffmpeg-skill` MCP.
- **Procedural SFX & Launch-Film Soundtracks (`earshot` v1.0.0):** Synthesize UI sounds, foley, ambience, game/film sets (`make` / `make_set` / `build` via `earshot` MCP), or produce cue-synced licensed soundtracks with `real-sound` (optional CLAP/AudioSet listening models via `node antigravity-pack/plugins/earshot/scripts/install-runtime.mjs --with-listen`).
- **Deterministic Motion Graphics (`hyperframes` v0.9.104 + `remotion-suite` v4.0.545):** Read `hyperframes` first and check `hyperframes-registry` (~450 ready-made blocks) for HTML/CSS/GSAP motion, `reverse-any-video`, `style-sampling`, `slideshow`, or `figma`; start with `remotion-best-practices` for React compositions.
- **Conversational & Talking-Head Video Editing (`video-use`, `video-editing-skill`, `ghost-editor`, `claude-shorts`):** Use `video-use` (with `video-use-manim` for 3Blue1Brown-style animated slots) for conversation-driven multi-take launch/tutorial/interview edits with ElevenLabs Scribe, `timeline_view.py` visual boundary QA, and lossless per-segment FFmpeg rendering; use `video-editing-skill` for zero-API-key talking-head silence/filler/retake cuts, jump-cut punch-ins, chapters, and burned Poppins captions; use `ghost-editor` for talking-head vertical reels and `claude-shorts` for longform-to-shorts extraction.
- **Editorial, Google Flow & Procedural Films (`flow-mcp`, `higgsfield-studio`, `openmontage-studio`, `lemo-opuscar`):** Use `flow-mcp` (23 stdio MCP tools + localhost Studio UI; one-time manual Chrome sign-in via `dist/login.js`) to generate Omni 1.2 Flash / Veo 3.1 videos and 0-credit Nano Banana 2K stills with your Google Flow credits, record free Kokoro narration, caption, and assemble MP4s; use `higgsfield-studio` for Vox-style mixed-media explainers & Soul ID characters, `openmontage-studio` for 12-pipeline agentic studio orchestration, and `lemo-opuscar` for 99 zero-model code-rendered film styles.

### Specialist Subagent Roster (48 Active + 235 On-Demand)

| Subagent                     | Plugin                   | When to Invoke                                                                                                                                                                                                                                                                                                                  |
| :--------------------------- | :----------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`rea-security-auditor`**   | `rea-security-forensics` | Vulnerability detection, threat modeling, exploitability triage, and REA forensic evidence audits                                                                                                                                                                                                                               |
| **`system-architect`**       | `architecture-studio`    | Clean-room architecture synthesis, EventStorming, ADRs, and layered/interactive topology design                                                                                                                                                                                                                                 |
| **`staff-code-reviewer`**    | `engineering-craft`      | Pre-merge staff-level diff reviews across correctness, readability, architecture, security, and performance                                                                                                                                                                                                                     |
| **`qa-test-engineer`**       | `engineering-craft`      | Boundary regression design, integration/E2E strategy, and eliminating false-pass tests                                                                                                                                                                                                                                          |
| **`web-perf-auditor`**       | `engineering-craft`      | Core Web Vitals profiling, rendering/layout thrash diagnosis, and bundle-size reduction                                                                                                                                                                                                                                         |
| **`build-error-resolver`**   | `ecc-core`               | Minimal-diff resolution when builds or TypeScript typechecks fail                                                                                                                                                                                                                                                               |
| **`database-reviewer`**      | `ecc-core`               | PostgreSQL/SQL query optimization, indexing, schema design, RLS/security, and safe migrations                                                                                                                                                                                                                                   |
| **`silent-failure-hunter`**  | `ecc-core`               | Auditing diffs for swallowed errors, bad fallbacks, empty catches, and missing error propagation                                                                                                                                                                                                                                |
| **`type-design-analyzer`**   | `ecc-core`               | Auditing type encapsulation, illegal-state prevention, and invariant enforcement                                                                                                                                                                                                                                                |
| **`pr-test-analyzer`**       | `ecc-core`               | Reviewing PR test quality for real behavioral coverage and bug prevention                                                                                                                                                                                                                                                       |
| **`refactor-cleaner`**       | `ecc-core`               | Dead-code removal and consolidation using `knip`, `depcheck`, and static analysis                                                                                                                                                                                                                                               |
| **`e2e-runner`**             | `ecc-core`               | Writing, maintaining, and quarantining flaky E2E browser journeys                                                                                                                                                                                                                                                               |
| **`a11y-architect`**         | `ecc-core`               | WCAG 2.2 accessibility architecture and audits across Web and Native UIs                                                                                                                                                                                                                                                        |
| **`code-explorer`**          | `ecc-core`               | Deep execution-path tracing and architecture-layer mapping in unfamiliar features                                                                                                                                                                                                                                               |
| **`spec-miner`**             | `ecc-core`               | Extracting flat behavioral Requirement/Invariant specs from brownfield codebases                                                                                                                                                                                                                                                |
| **`doc-updater`**            | `ecc-core`               | Updating READMEs, guides, and `docs/CODEMAPS/*` to match real code                                                                                                                                                                                                                                                              |
| **`commit-reviewer`**        | `ecc-core`               | Auditing staged diffs and drafting Conventional Commits messages matching repo norms                                                                                                                                                                                                                                            |
| **`csharp-reviewer`**        | `ecc-core`               | .NET/C# conventions, nullable reference types, async/DI safety, security, and performance                                                                                                                                                                                                                                       |
| **`php-reviewer`**           | `ecc-core`               | PHP PSR-12 compliance, type safety, Eloquent/Laravel security, and performance                                                                                                                                                                                                                                                  |
| **`bengali-reviewer`**       | `ecc-core`               | Bengali (Bangla) Unicode normalization (NFC), conjunct handling, and script-aware i18n/NLP reviews                                                                                                                                                                                                                              |
| **`impact-auditor`**         | `gravitas`               | Read-only blast-radius audit of public API changes, shared abstractions, caller graphs, and verification                                                                                                                                                                                                                        |
| **`investigator`**           | `gravitas`               | Read-only deep reconnaissance mapping entry points, dependency graphs, tests, and conventions before edits                                                                                                                                                                                                                      |
| **`verifier`**               | `gravitas`               | Independent adversarial read+test-only verification emitting criterion-by-criterion `VERDICT: PASS`/`FAIL`                                                                                                                                                                                                                      |
| **`geo-ai-visibility`**      | `geo-seo`                | GEO specialist scoring AI citability, AI crawler access (`robots.txt`), `llms.txt`, and brand mentions                                                                                                                                                                                                                          |
| **`geo-platform-analysis`**  | `geo-seo`                | Platform-specific AI search readiness across ChatGPT, Perplexity, Claude, Gemini, and Google AI Overviews                                                                                                                                                                                                                       |
| **`geo-technical`**          | `geo-seo`                | Technical SEO audit covering SSR/crawlability, Core Web Vitals, canonicals, security headers & indexability                                                                                                                                                                                                                     |
| **`geo-content`**            | `geo-seo`                | Content quality, E-E-A-T authority signals, readability, freshness, and AI-quotable passage structure                                                                                                                                                                                                                           |
| **`geo-schema`**             | `geo-seo`                | JSON-LD / Schema.org detection (`fetch_page.py`), validation, and AI-discoverability schema generation                                                                                                                                                                                                                          |
| **`seo-*` (20 specialists)** | `claude-seo`             | Parallel SEO audit roster: `seo-technical`, `seo-content`, `seo-schema`, `seo-sitemap`, `seo-performance`, `seo-visual`, `seo-geo`, `seo-agentic`, `seo-backlinks`, `seo-cluster`, `seo-sxo`, `seo-drift`, `seo-local`, `seo-maps`, `seo-ecommerce`, `seo-google`, `seo-flow`, `seo-dataforseo`, `seo-posthog`, `seo-image-gen` |

- **On-Demand Subagents (235 Total):** Enable `ecc-languages` (26 polyglot language/framework reviewers & build resolvers), `ecc-agentic-ai` (24 agentic/eval/ML/research specialists), `ecc-ops-business` (7 network/homelab/healthcare/SEO/marketing specialists), `anthropic-official-extras` (6 plugin-dev & math-proof specialists), or any of the 10 modular **`voltagent-*`** packs (172 subagents across `voltagent-core-dev`, `voltagent-lang`, `voltagent-infra`, `voltagent-qa-sec`, `voltagent-data-ai`, `voltagent-dev-exp`, `voltagent-domains`, `voltagent-biz`, `voltagent-meta`, `voltagent-research`) when working in those domains.

### End-to-End Multi-Plugin Workflows

1. **Forensics → Clean-Room Architecture → Verified Rebuild:** `rea` + `craft-anything` + `rea-security-forensics` / `replica-recon` → `architecture-studio` (`system-architect`) → `superpowers` + `serena` + `engineering-craft` + `ecc-core` + `awwwards` + `unslop` + `context7` → `playwright-qa` + `chrome-devtools-plugin` + `staff-code-reviewer` + `silent-failure-hunter` + `rea-security-auditor`.
2. **Persistent Memory, Context Compression, Spec-Driven Delivery & Recursive Harness Engineering:** `claude-mem` (`mem-search` + `smart-explore` + `handoff`) + `headroom` (`headroom_compress` / `headroom_retrieve` / `headroom_stats`) → `spec-kit` (`speckit-*` + `specify mcp`) / `gemini-conductor` + `claude-code-setup` + `gravitas` (`impact-auditor` / `investigator` / `verifier` + contracts/receipts) + `vercel-skills` (`find-skills`) + `harness2` (Propose–Probe–Compose) → `conductor-oss` + `gemini-mcp` + `cli-anything` + `anydoc` + `markitdown`.
3. **Video Production, Sound Design & Motion Graphics:** `yt-dlp-media` + `whisper-captions` + `ffmpeg-skill` + `earshot` (`earshot` / `real-sound`) → `hyperframes` / `remotion-suite` / `ghost-editor` / `claude-shorts` / `higgsfield-studio` / `openmontage-studio` / `lemo-opuscar`.

### Companion Pack Verification & Licensing Notes

All 70 bundled plugins track their upstream GitHub, npm, and PyPI links in `antigravity-pack/upstream-registry.json`. Run `npm run check:antigravity-updates` anytime for a read-only update report before approving individual plugin upgrades:

```bash
# Check upstream GitHub / npm / PyPI for newer plugin releases (read-only; requires user approval to apply)
npm run check:antigravity-updates -- --only-updates

# Verify REA installation, client MCP registrations, and skill alignment
node scripts/rea.mjs doctor --client antigravity --client gemini_cli --skill

# Verify Claude-Mem hooks, Bun/uv runtime, and worker daemon health (if activated)
npx -y claude-mem@17.1.1 doctor
npx -y claude-mem@17.1.1 antigravity-cli status
```

Each standalone companion plugin preserves its upstream `LICENSE` (and `NOTICE` / `CITATION.cff` where provided), separate from REA's MIT core: **GNU AGPL v3.0** (`openmontage-studio`), **GNU GPL v3.0-or-later / SolidLSP MIT** (`serena`), **Apache-2.0** (`claude-code-setup`, `frontend-design`, `skill-creator`, `playground`, `mcp-server-dev`, `claude-md-management`, `anthropic-official-extras`, `claude-mem`, `headroom`, `harness2`, `gemini-conductor`, `conductor-oss`, `cli-anything`, `hyperframes`, `obscura`), **MIT / Apache-2.0 dual** (`craft-anything`), **MIT + CC BY-NC 4.0** (`lemo-opuscar`), **CC BY 4.0** (`unslop`), **MIT wrapper / Upstream MIT + Commons Clause v1.0** (`react-bits`, no upstream component source redistributed), **MIT instructions/recipes/scripts / © MotionSites locally hydrated examples & media** (`motionsites-web-builder`, no upstream `examples/` or `media/` redistributed in Git), **ISC** (`flow-mcp`), and **MIT** (all remaining companion plugins, including `spec-kit`, `markitdown`, `mobbin`, `claude-seo`, `ui-ux-pro-max`, `reanimate`, `windows-safe-cleanup`, `video-editing-skill` [plus SIL OFL 1.1 Poppins fonts], `video-use`, and all 10 `voltagent-*` subagent packs).
