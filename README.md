<div align="center">

**English** · [简体中文](docs/readme/README_zh.md) · [繁體中文](docs/readme/README_zh-TW.md) · [日本語](docs/readme/README_ja.md) · [한국어](docs/readme/README_ko.md) · [Türkçe](docs/readme/README_tr.md) · [Русский](docs/readme/README_ru.md) · [Tiếng Việt](docs/readme/README_vi.md) · [ไทย](docs/readme/README_th.md) · [Deutsch](docs/readme/README_de.md) · [Español](docs/readme/README_es.md) · [Français](docs/readme/README_fr.md) · [Українська](docs/readme/README_uk.md) · [Polski](docs/readme/README_pl.md) · [Português (Brasil)](docs/readme/README_pt-BR.md) · [العربية](docs/readme/README_ar.md) · [فارسی](docs/readme/README_fa.md) · [Bahasa Indonesia](docs/readme/README_id.md) · [Italiano](docs/readme/README_it.md)
· [Ελληνικά](docs/readme/README_el.md) · [മലയാളം](docs/readme/README_ml.md) · [Roman Urdu](docs/readme/README_ur-Latn.md) · [Română](docs/readme/README_ro.md) · [Български](docs/readme/README_bg.md)

# REA: Reverse Engineer Anything

<img src="docs/assets/rea-logo.png" alt="REA: Reverse Engineer Anything logo" width="240">

### One MCP for reverse engineering across binaries, applications, and runtime behavior.

**See a feature you like. Understand how it works, down to the binary level.**

[![GitHub stars](https://img.shields.io/github/stars/morluto/rea?style=flat-square&logo=github)](https://github.com/morluto/rea/stargazers)
[![Monthly npm downloads](https://img.shields.io/npm/dm/rea-agents?style=flat-square&label=npm%20downloads)](https://www.npmjs.com/package/rea-agents)
[![MIT license](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](LICENSE)
[![Join the REA Discord](https://img.shields.io/badge/Discord-5865F2?style=flat-square&logo=discord&logoColor=white)](https://discord.gg/GkcryMnJDM)
[![Follow REA on X](https://img.shields.io/badge/X-000000?style=flat-square&logo=x&logoColor=white)](https://x.com/reatools)
[![Supported platforms: macOS, Windows, and Linux](https://img.shields.io/badge/macOS%20%7C%20Windows%20%7C%20Linux-4493F8?style=flat-square)](docs/getting-started/installation.md)
[![skills.sh](https://skills.sh/b/morluto/rea?style=flat-square)](https://skills.sh/morluto/rea/reverse-engineer-anything)

**[Website](https://rea.tools/) · [Guides](https://rea.tools/guides/) · [Showcases](https://rea.tools/showcase/)**

<a href="https://discord.com/invite/GkcryMnJDM"><img alt="Join the REA community on Discord" src="https://img.shields.io/badge/Join%20us%20on%20Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white" height="40"></a> <a href="https://x.com/intent/follow?screen_name=reatools"><img alt="Follow REA on X" src="https://img.shields.io/badge/Follow%20us%20on%20X-000000?style=for-the-badge&logo=x&logoColor=white" height="40"></a>

[Quick start](#quick-start) · [Showcases](#showcases) · [How REA works](#how-rea-works) · [What you can analyze](#what-you-can-analyze) · [Build RL environments](#build-rl-environments) · [FAQ](#faq) · [Documentation](#documentation)

<code>npx rea-agents setup</code>

</div>

> [!IMPORTANT]
> Get REA from [morluto/rea](https://github.com/morluto/rea),
> [rea.tools](https://rea.tools/), or the [rea-agents npm package](https://www.npmjs.com/package/rea-agents).
> Follow the installation and release links from these official sources. A similar
> repository name or copied README does not establish that a download is official.

<div align="center">

<br />

<img src="docs/assets/rea-hopper-analysis.png" alt="REA launching its analysis bridge inside Hopper while inspecting a native binary" width="1200" />

<br /><br />

<table aria-label="REA community">
<tr>
<td align="center" width="360">
  <a href="https://discord.gg/GkcryMnJDM">
    <img src="docs/assets/discord.svg" height="42" alt="Discord" /><br />
    <strong>Join the Reverse Engineering Community</strong>
  </a><br />
  <sub>Discord · Q&amp;A · Show and Tell</sub>
</td>
<td align="center" width="360">
  <a href="https://x.com/intent/follow?screen_name=reatools">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/x-dark.svg" />
      <img src="docs/assets/x.svg" height="42" alt="X" />
    </picture><br />
    <strong>Follow REA on X</strong>
  </a><br />
  <sub>@reatools · Releases · Showcases</sub>
</td>
</tr>
</table>

<br />

</div>

---

See a feature in an app that you want in your own product? Ask your agent to investigate it with REA. It can inspect the app without its source code, explain how the feature works, show the evidence, and build a version for your project.

REA connects your agent to tools for inspecting native binaries, JavaScript and Electron apps, .NET assemblies, and websites. You can also use the same tools from your terminal. Analysis runs locally, and results include the evidence and limitations behind each conclusion.

Setup registers REA with your agent and installs matching workflow instructions. Native analysis can use an existing Hopper, Ghidra, IDA or Kuna installation; setup can optionally install Hopper with approval. Static JavaScript analysis needs no native analysis engine.

## Quick start

**[Get started at rea.tools](https://rea.tools/get-started/)** for step-by-step
instructions by operating system, agent, and analysis provider.

### Connect your agent (MCP)

With [Node.js and npm](docs/reference/supported-targets.md) installed, run this from a trusted
directory outside the project you plan to analyze.

```bash
npx rea-agents setup
```

Choose your agent, review and approve the setup plan, then restart your agent.
Setup backs up existing configuration and adds REA's MCP connection and
investigation skill. See the
[installation guide](docs/getting-started/installation.md) for supported clients,
plugins, manual registration, and troubleshooting.

Try asking your agent:

```text
Understand how search works in the Notes app, show me the evidence, and build a
similar feature for my project.
```

Replace Notes with your target app and the feature you want to understand.

### Use REA from the terminal (CLI)

Inspect an extracted JavaScript/Electron app directory or ASAR:

```bash
npx -y rea-agents@latest analyze-javascript-application /absolute/path/to/app --json
```

The result includes modules, imports, Electron boundaries and their evidence.
Replace the path with your target, such as `"D:/apps/example"` on Windows.

To install the `rea` command for regular use:

```bash
npm install --global rea-agents
rea --help
```

For native analysis, configure a provider first. The
[CLI and Evidence guide](docs/getting-started/cli.md) covers provider selection,
native commands, snapshots, and scripting. For Linux prerequisites, see the
[installation guide](docs/getting-started/installation.md#linux-owned-process-prerequisite).

### Update REA

For a global npm or Bun installation, run the updater and follow its setup
instructions.

```bash
rea update
```

If you use `npx`, refresh your agent setup with:

```bash
npx rea-agents@latest setup
```

Review the setup changes and restart your agent. You can also ask your agent
to update REA for you. See
[update and uninstall instructions](docs/getting-started/installation.md#diagnose-update-and-remove)
for package runner options and troubleshooting.

## Showcases

<a href="https://rea.tools/showcase/">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/rea-showcases-dark.svg" />
    <img alt="Illustrations of the DX-Ball sound-pan, Notion clipboard-bridge, and TH04 bullet-ring showcases" src="docs/assets/rea-showcases.svg" />
  </picture>
</a>

<table>
<tbody>
<tr>
<td>
<h3>DX-Ball: reconstruct a sound-pan calculation</h3>
<p>Recover a position-to-pan helper from x86 instructions and verify the C reconstruction against 3,205 original-x86 cases and all 63 compiled function bytes.</p>
<a href="https://rea.tools/showcase/dx-ball/">Read the case study</a> ·
<a href="https://github.com/N0zoM1z0/dx-ball">Reconstruction repository</a>
</td>
</tr>
<tr>
<td>
<h3>Notion: trace the Electron clipboard bridge</h3>
<p>Follow the renderer’s clipboard API through preload and IPC into the main process to see how Notion handles rich clipboard data.</p>
<a href="https://rea.tools/showcase/notion/">Read the case study</a>
</td>
</tr>
<tr>
<td>
<h3>TH04: recover a DOS bullet-ring calculation</h3>
<p>Recover fixed and aimed angle calculations from the PC-98 game’s 16-bit instructions and compare the reconstructed C++ with historical compiler output.</p>
<a href="https://rea.tools/showcase/th04/">Read the case study</a> ·
<a href="https://github.com/N0zoM1z0/th04">Reconstruction repository</a>
</td>
</tr>
</tbody>
</table>

If you've used REA on something interesting, we'd love to see it. Share your
case in an [issue](https://github.com/morluto/rea/issues) or a
[pull request](https://github.com/morluto/rea/pulls), including the target,
your question, how REA helped, and what you found.

## How REA works

Your agent uses REA through MCP to inspect a target and trace the relevant code.
It can use the evidence REA returns to ask follow-up questions, explain behavior,
or build and test an implementation. The CLI uses the same workflows.

![REA investigation flow: your agent asks about a local target, REA inspects and traces it using analysis tools, and the agent uses the returned code, references and unknowns to explain, implement and test.](website/public/assets/figures/rea-investigation-flow.svg)

[Open the full-size figure](website/public/assets/figures/rea-investigation-flow.svg).

<a id="current-status"></a>

## What you can analyze

REA covers native binaries, JavaScript and Electron apps, websites, .NET
assemblies, Android apps, firmware, and recorded runtime and network activity.

[Supported targets and requirements](docs/reference/supported-targets.md)

<a id="choosing-a-deep-analysis-provider"></a>

For native decompilation, choose a provider that supports your target format
and host OS. See [choosing a deep analysis provider](docs/reference/supported-targets.md#choosing-a-deep-analysis-provider).

## Build RL environments

Build a local environment from a recorded web session or a Linux desktop app
so an agent can practice a task and check its result.
[Build an RL environment with REA](https://rea.tools/guides/rl-environments/).

## FAQ

<details>
<summary><strong>Which agents can use REA?</strong></summary>

Any agent that supports local MCP servers. Setup configures the
[supported agents](docs/getting-started/installation.md#supported-agents); other clients can use
[manual MCP registration](docs/getting-started/installation.md#mcp-registry).

</details>

<details>
<summary><strong>Do I need a native analysis engine?</strong></summary>

Deep native analysis uses Hopper, Ghidra, IDA or Kuna, depending on the target
and operation. Static JavaScript and .NET inspection work without a native
analysis engine. Setup can install Hopper after approval; Ghidra, IDA and Kuna
use your existing installations. See [provider setup](docs/getting-started/installation.md#hopper)
for the options and their supported targets.

</details>

<details>
<summary><strong>Do I need to start Hopper first?</strong></summary>

REA starts Hopper when an operation needs it. On macOS, a first-run dialog may
ask you to choose demo mode or activate your license. Complete that prompt in the
same user session before your first CLI/MCP operation or unattended job. Open
Hopper manually if needed. See
[Hopper startup and troubleshooting](docs/getting-started/installation.md#launcher-paths-and-troubleshooting).

</details>

<details>
<summary><strong>What does installing the skill from skills.sh do?</strong></summary>

The skill supplies investigation instructions for your agent. Use `npx rea-agents setup`
to register REA's MCP server and install the matching instructions, then restart
your agent. See [skill-only installation](docs/getting-started/installation.md#skill-only-installation).

</details>

<details>
<summary><strong>What code does REA return?</strong></summary>

Native analysis returns pseudocode and assembly. JavaScript/Electron analysis
recovers modules and their relationships. Your agent uses these findings to
write and test an implementation; the [showcases](#showcases) give worked examples.

</details>

<details>
<summary><strong>Does REA upload my app?</strong></summary>

REA analyzes targets locally. Your agent receives the tool results, and its
model provider has its own data policy.

</details>

<details>
<summary><strong>What should I do if I hit a bug?</strong></summary>

Update first; a recent release may already fix it.

For a CLI installed with `npm install --global` or `bun add --global`:

```bash
rea update
```

For agent setup through `npx`:

```bash
npx rea-agents@latest setup
```

If you're using an agent, complete the [setup refresh](#update-rea) and restart
it. Retry the same task. If the problem persists, [open an issue](https://github.com/morluto/rea/issues)
with your REA version, target type, steps to reproduce and error output.

</details>

## Documentation

Start with the website's [worked guides](https://rea.tools/guides/).
For exact options, prerequisites and result contracts:

- [Installation and setup](docs/getting-started/installation.md): agent registration, provider configuration, updates and uninstall.
- [Readiness and troubleshooting](docs/getting-started/installation.md#check-readiness-for-your-task): diagnose one agent or analysis engine.
- [CLI and Evidence](docs/getting-started/cli.md): commands, provider selection, snapshots, import/export and exit statuses.
- [MCP contracts](docs/reference/mcp-contracts.md) and [agent prompts](docs/getting-started/mcp-prompts.md): tool results, sessions and guided investigations.
- [Tool catalog](docs/reference/mcp-contracts.md#generated-catalog): generated inventory of tools, providers and CLI commands.

Report vulnerabilities through [SECURITY.md](SECURITY.md).

## Community & Support

- **Discord** — Ask questions and share what you’re investigating with our passionate community of over 50,000 reverse engineers and builders! [![Join the REA Discord](https://img.shields.io/badge/Join%20Discord-5865F2?style=flat-square&logo=discord&logoColor=white)](https://discord.gg/GkcryMnJDM)
- **Twitter / X** — Follow [@reatools](https://x.com/reatools) for updates and announcements.
- **Feedback & Ideas** — Want a new feature or support for a file format? [Open a GitHub issue](https://github.com/morluto/rea/issues) or [join our Discord](https://discord.gg/GkcryMnJDM) and let us know.

## Star history

🎉 **400,000 GitHub stars — thank you!**

Thanks to everyone using REA, reporting bugs, requesting features, testing builds, and contributing fixes.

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

## Contributing

We'd love your help with REA! [Open an issue](https://github.com/morluto/rea/issues) to
report a bug or suggest a feature, or [send a pull request](https://github.com/morluto/rea/pulls)
to improve the code or docs.

See [CONTRIBUTING.md](CONTRIBUTING.md) for development setup and checks. See the
[testing guide](docs/development/testing.md) for verification lanes.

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

This `enhanced007` branch pairs **REA (`rea-agents` v7.0.0)** with a curated, zero-collision ecosystem of **30 Google Antigravity Plugins**, **429 Skills** (**145 active by default** + **284 on-demand**), **77 Specialist Subagents** (**20 active by default** + **57 on-demand**), **8 MCP Servers**, and **2 pre-installed local CLI runtimes** — covering reverse engineering, security auditing, LSP semantic code navigation & refactoring, persistent cross-session memory, recursive agent harnessing, GUI-to-CLI generation, clean-room architecture, full-stack TDD, award-grade UI craft, E2E browser QA, document parsing, and programmatic/agentic video production.

Full standalone pack documentation lives in `antigravity-pack/README.md`.

### Ecosystem at a Glance

| Layer                              |  Count  |    Active by Default     | Details                                                                                                                                                                                                                                                         |
| :--------------------------------- | :-----: | :----------------------: | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **REA Core (`rea-agents` v7.0.0)** |    1    |           Yes            | `rea` MCP server (see generated catalog), CLI command suite, 6 prompts, skill **v63** + Antigravity / Gemini CLI / Claude Code / shared skill installer                                                                                                         |
| **Bundled Modular Plugins**        | **30**  |  **27** (`3` on-demand)  | Zero-collision packages in `antigravity-pack/plugins/` deployed to `~/.gemini/config/plugins/`                                                                                                                                                                  |
| **Agent Skills**                   | **429** | **145** (+284 on-demand) | Progressive-disclosure `SKILL.md` playbooks (loaded on demand when triggered)                                                                                                                                                                                   |
| **Specialist Subagents**           | **77**  |  **20** (+57 on-demand)  | Dedicated role agents across security, architecture, code review, DB, QA, a11y, C#, PHP, Bengali, and polyglot/AI/ops packs                                                                                                                                     |
| **MCP Servers**                    |  **8**  |    **7** (+1 opt-in)     | `rea`, `craft-anything` (local stdio Rust), `serena` (local stdio Python LSP), `playwright`, `chrome-devtools`, `ffmpeg-skill` (local stdio Python), `higgsfield-mcp` (Streamable HTTP), plus opt-in `claude-mem` (local stdio + 5 Antigravity lifecycle hooks) |
| **Local CLI Runtimes**             |  **2**  |           Yes            | Pre-installed in `~/.gemini/config/mcp-runtimes`: `skills` (`v1.9.1`) and `@firecrawl/anydoc` (`v0.2.5`)                                                                                                                                                        |

### Quick Install & Setup (Windows / macOS / Linux)

```bash
# 1. Preview planned global Antigravity plugin & MCP runtime actions (no files written)
npm run setup:antigravity-pack -- --dry-run

# 2. Install all 30 plugins & local/remote MCP/CLI runtimes into ~/.gemini/config/
npm run setup:antigravity-pack

# 3. Optional: Activate live Claude-Mem daemon, 5 Antigravity lifecycle hooks & MCP
#    (backs up existing Antigravity configs first; provisions Bun & uv if missing)
node antigravity-pack/plugins/claude-mem/scripts/setup-runtime.mjs --dry-run
node antigravity-pack/plugins/claude-mem/scripts/setup-runtime.mjs

# 4. Optional: Provision local Google Research Harness² Python 3.12 demo workspace
node antigravity-pack/plugins/harness2/skills/harness2/scripts/setup-harness2.mjs --dry-run
node antigravity-pack/plugins/harness2/skills/harness2/scripts/setup-harness2.mjs

# 5. Build REA & register REA MCP + skill with Antigravity (and detected clients)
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

Three large ECC expansion packs (`ecc-languages`, `ecc-agentic-ai`, `ecc-ops-business`) ship with `"disabled": true` in `plugin.json` to keep context lean until needed. Toggle any of them on from Antigravity's **Plugins Manager**, or declare overrides in `~/.gemini/config/config.json` (which persist across reinstalls):

```json
{
  "plugins": {
    "ecc-languages": { "enabled": true },
    "ecc-agentic-ai": { "enabled": false },
    "ecc-ops-business": { "enabled": false }
  }
}
```

### Bundled Modular Plugins (`antigravity-pack/plugins/`)

| Plugin                       |    Ver    | Skills | Subagents | MCP / Runtime                                 |   State   |        License         | Purpose                                                                                                                                                                                                                                                                                      |
| :--------------------------- | :-------: | :----: | :-------: | :-------------------------------------------- | :-------: | :--------------------: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`rea-security-forensics`** |  `1.0.0`  |   13   |     1     | —                                             |  Active   |          MIT           | Master `rea-end-to-end-pipeline` playbook + 12 Trail of Bits binary/APK/crypto/variant/YARA/static-analysis skills + `rea-security-auditor`                                                                                                                                                  |
| **`craft-anything`**         |  `0.6.1`  |   1    |     0     | `craft-anything` (stdio Rust)                 |  Active   |    MIT / Apache-2.0    | Pure-Rust clean-room & deep reverse-engineering engine (`github.com/storytold/craft-anything`): PE/ELF/Mach-O disassembler & decompiler, .NET/DEX/Wasm/firmware/PCAP/SQLite decoders, durable investigation memory                                                                           |
| **`architecture-studio`**    |  `1.0.0`  |   4    |     1     | —                                             |  Active   |          MIT           | 5-phase EventStorming `system-design`, `interactive-architecture-diagram`, `layered-architecture-diagram`, `documentation-and-adrs` + `system-architect`                                                                                                                                     |
| **`engineering-craft`**      |  `1.0.0`  |   20   |     3     | —                                             |  Active   |          MIT           | Curated Addy Osmani & Vercel Labs SDLC, API design, incremental dev, UI craft, React/Next & Core Web Vitals skills + 3 review/QA/perf subagents                                                                                                                                              |
| **`ecc-core`**               |  `2.2.3`  |   32   |    15     | —                                             |  Active   |          MIT           | Active core from `github.com/affaan-m/ecc`: 15 zero-overlap specialist subagents + Database, Backend, C#/.NET, PHP/Laravel, Python, Windows E2E, DevOps, OWASP 2025, Bengali NLP & Eval skills                                                                                               |
| **`ecc-languages`**          |  `2.2.3`  |   80   |    26     | —                                             | On-demand |          MIT           | Polyglot expansion from `affaan-m/ecc`: Go, Rust, C++, Java/Spring/Quarkus, Kotlin, Swift/Apple, Flutter/Dart, Vue/Nuxt/Angular, Rails, Perl, F#, Godot & UI motion                                                                                                                          |
| **`ecc-agentic-ai`**         |  `2.2.3`  |  118   |    24     | —                                             | On-demand |          MIT           | Agentic & AI expansion from `affaan-m/ecc`: autonomous loops, multi-model councils, GAN/eval harnesses, PyTorch/MLE, scientific DBs, OSINT & deep research                                                                                                                                   |
| **`ecc-ops-business`**       |  `2.2.3`  |   86   |     7     | —                                             | On-demand |          MIT           | Ops & domain expansion from `affaan-m/ecc`: Cisco/VLAN/WireGuard, ClickHouse, DeFi/EVM security, HIPAA, supply chain, SEO, content, social & investor ops                                                                                                                                    |
| **`claude-code-setup`**      |  `1.0.0`  |   1    |     0     | —                                             |  Active   |       Apache-2.0       | Official Anthropic `claude-automation-recommender` (`anthropics/claude-plugins-official`): read-only codebase analyzer recommending tailored hooks, subagents, skills, plugins, and MCP servers                                                                                              |
| **`claude-mem`**             | `17.1.1`  |   13   |     0     | `claude-mem` (opt-in via `setup-runtime.mjs`) |  Active   |       Apache-2.0       | Persistent cross-session memory (`github.com/thedotmack/claude-mem`): 13 curated skills + live Bun/SQLite/Chroma worker, MCP search server, and 5 Antigravity lifecycle hooks                                                                                                                |
| **`harness2`**               |  `0.1.0`  |   1    |     0     | `setup-harness2.mjs` (`uv` helper)            |  Active   |       Apache-2.0       | Google Research recursive agent harnessing (`github.com/google-research/harness2`, arXiv:2610.14224): 8-component contrastive Propose–Probe–Compose optimization + JobBench/LAB/WorkBuddy-Bench guides                                                                                       |
| **`cli-anything`**           |  `0.4.0`  |   2    |     0     | `cli-anything-hub` (optional `pip`)           |  Active   |       Apache-2.0       | HKUDS CLI-Anything (`github.com/HKUDS/CLI-Anything`, arXiv:2606.03854): `cli-anything` GUI-to-CLI harness builder (`HARNESS.md`, 5 commands, 8 guides, 3 Python scripts) + `cli-hub-meta-skill`                                                                                              |
| **`serena`**                 |  `2.1.0`  |   1    |     0     | `serena` (stdio Python LSP)                   |  Active   |   **GPL-3.0 / MIT**    | Oraios Serena (`github.com/oraios/serena`): LSP-powered semantic symbol overview/search, cross-file reference tracing, atomic `replace_symbol_body` / `rename_symbol` refactoring, and project memories using `--context=antigravity`                                                        |
| **`vercel-skills`**          |  `1.9.1`  |   1    |     0     | `skills` CLI (in `mcp-runtimes`)              |  Active   |          MIT           | Official open agent skills CLI & `find-skills` discovery workflow (`github.com/vercel-labs/skills`, `skills.sh`) with native Antigravity targeting (`-a antigravity`)                                                                                                                        |
| **`anydoc`**                 |  `0.2.5`  |   1    |     0     | `@firecrawl/anydoc` CLI (in `mcp-runtimes`)   |  Active   |          MIT           | Fast Rust document-to-Markdown converter (`github.com/firecrawl/anydoc`): `convert-documents-to-markdown` for Word, PowerPoint, Excel, OpenDocument, RTF, EPUB, CSV, and PDF                                                                                                                 |
| **`replica-suite`**          |  `1.0.0`  |   11   |     0     | —                                             |  Active   |          MIT           | Clean-room app-cloning lifecycle (`replica-recon` → `architect` → `design` → `build` → `backend` → `test` → `diff` → `entrepreneur` → `brand` → `launch` → `deploy`) + 6 stdlib Python helpers                                                                                               |
| **`unslop`**                 |  `1.0.0`  |   1    |     0     | Playwright snapshot helper                    |  Active   |     **CC-BY-4.0**      | Anti-AI-slop UI design-director redline skill (`github.com/heydamir/unslop`): 9 ordered craft passes, live-site snapshotting, and optional before/after story videos                                                                                                                         |
| **`awwwards`**               |  `1.9.0`  |   1    |     0     | —                                             |  Active   |          MIT           | Jury-standard web design & real-browser audit (`github.com/SandroHub013/awwwards-skill`): Design 40 / Usability 30 / Creativity 20 / Content 10 rubric, 8-phase build method, 19 guides, GSAP/Lenis & WebGL templates                                                                        |
| **`playwright-qa`**          |  `1.0.0`  |   1    |     0     | `playwright` (`@playwright/mcp`)              |  Active   |          MIT           | Automated Chrome E2E testing, accessibility tree snapshots, and Playwright trace / HAR capture for REA                                                                                                                                                                                       |
| **`chrome-devtools-plugin`** | `0.21.0`  |   1    |     0     | `chrome-devtools` (`chrome-devtools-mcp`)     |  Active   |          MIT           | Live Chrome DevTools Core Web Vitals (LCP/INP/CLS), CPU/memory flamecharts, and runtime network payload inspection                                                                                                                                                                           |
| **`remotion-suite`**         | `4.0.545` |   13   |     0     | —                                             |  Active   |          MIT           | Official `@remotion/skills`: `remotion-best-practices` router plus `create`, `markup`, `interactivity`, `studio`, `render`, `maps`, `captions`, `multimedia`, `saas`, `docs`, `license`, and `upgrade`                                                                                       |
| **`hyperframes`**            | `0.9.104` |   9    |     0     | —                                             |  Active   |       Apache-2.0       | Official **HyperFrames by HeyGen**: HTML/CSS/GSAP deterministic motion graphics (`hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `remotion-to-hyperframes`, `reverse-any-video`, `style-sampling`, `slideshow`, `figma`)                                              |
| **`ghost-editor`**           |  `0.3.0`  |   1    |     0     | —                                             |  Active   |          MIT           | Talking-head raw footage to finished `1080x1920` reels (`github.com/kurbaitaev/ghost-editor`): take selection, pause removal, face tracking, 19 named visual style recipes, approval sheets, and render QA                                                                                   |
| **`ffmpeg-skill`**           |  `4.3.6`  |   1    |     0     | `ffmpeg-skill` (stdio Python)                 |  Active   |          MIT           | Local FFmpeg video/audio editor (`github.com/kajisho5/ffmpeg-skill`, zero-dependency stdlib Python MCP actions): loudness, silence removal, captions, HDR-to-SDR, platform checks                                                                                                            |
| **`whisper-captions`**       |  `1.0.0`  |   1    |     0     | —                                             |  Active   |          MIT           | Local Whisper / `faster-whisper` / WhisperX auto-captions with bundled Python exporter for `.srt`, `.vtt`, Remotion `.captions.json`, and viral 9:16 `.ass` karaoke/pop subtitles                                                                                                            |
| **`yt-dlp-media`**           |  `1.0.0`  |   1    |     0     | —                                             |  Active   |          MIT           | Zero-API-key `yt-dlp` video, audio, subtitle, metadata, and time-range clip downloader (`--download-sections`, edit-ready H.264/MP4) with safe shell-free Python helper                                                                                                                      |
| **`higgsfield-studio`**      | `0.14.0`  |   10   |     0     | `higgsfield-mcp` (Streamable HTTP)            |  Active   |          MIT           | `editorial-motion-graphics` (Vox/documentary cutouts) + official Higgsfield Streamable HTTP MCP + all 9 official `higgsfield-ai/skills` (`faceless-video`, `generate`, `soul-id`, `product-photoshoot`, `brandkit`, `marketplace-cards`, `websites`, `youtube-thumbnail`, `video-explainer`) |
| **`claude-shorts`**          |  `1.0.0`  |   1    |     0     | —                                             |  Active   |          MIT           | Interactive 10-step longform-to-shortform pipeline (`github.com/AgriciDaniel/claude-shorts`): faster-whisper transcription, 5-dimension viral scoring, audio-aware boundary snapping, Remotion captions, and export                                                                          |
| **`openmontage-studio`**     |  `1.0.0`  |   2    |     0     | —                                             |  Active   |      **AGPL-3.0**      | Agentic video production studio (`github.com/OpenMontageInc/OpenMontage`): `openmontage` (12 YAML pipelines, 150+ Layer-2 skills, Backlot storyboard) + `openmontage-reference-analyst`                                                                                                      |
| **`lemo-opuscar`**           |  `2.0.0`  |   1    |     0     | —                                             |  Active   | **MIT / CC-BY-NC-4.0** | 99 code-rendered film styles (`github.com/lemomo-ai/lemo-opuscar`): sparse-clones `~/lemo-opuscar` to direct, draw (canvas/WebGL), score, narrate, and mix short films entirely in code or author custom styles (`~/lemo-my-styles/`)                                                        |

### Where & How to Use Every Capability Properly

Antigravity uses **progressive disclosure**: active skills activate automatically when your prompt matches their domain, or you can name any skill, subagent, or MCP server explicitly (e.g. _"Use the `awwwards` skill to audit..."_, _"Delegate to `database-reviewer`..."_, _"Search past sessions with `mem-search`..."_).

#### 1. Reverse Engineering, Forensics & Security Auditing

- **REA Core (`rea` MCP + `reverse-engineer-anything` skill):** Inspect shipped binaries (PE/ELF/Mach-O), .NET/IL2CPP, Android APKs/DEX/JNI, Electron/JS bundles, Wasm, firmware/UEFI, PCAPs, EVTX logs, SQLite, and HAR/Playwright traces. Always start with `binary_session` or `inspect_artifact`, keep observations/derivations/inferences/unknowns distinct, and verify health with `node scripts/rea.mjs doctor --client antigravity --skill`.
- **`craft-anything` (`craft-anything` MCP + skill):** Standalone pure-Rust reverse engineering and clean-room workbench with durable investigation memory. Start with `core_brief_write` + `core_plan_update`, enable only needed toolsets via `list_toolsets` → `enable_toolset`, record verified findings (`core_finding_record`), and track unknowns (`core_unknown_add`).
- **`rea-security-forensics` (13 skills + `rea-security-auditor`):** Always start unfamiliar audits with `audit-context-building`; use `differential-review` on diffs, `constant-time-analysis` and `zeroize-audit` on crypto/secrets, `firebase-apk-scanner` on APKs, `dwarf-expert` on debug info, `semgrep`/`sarif-parsing`/`variant-analysis`/`yara-rule-authoring` for sweeps, and `rea-end-to-end-pipeline` for forensic-to-rebuild projects.
- **`ecc-core` Security Skills (`web-perimeter-owasp-2025-audit`, `security-bounty-hunter`, `agent-security-hardening`, `mcp-dependency-review`, `laravel-security`):** Run `mcp-dependency-review` statically before approving any repo `.mcp.json` (never executes servers); run `web-perimeter-owasp-2025-audit` before production launch.

#### 2. Cross-Session Memory, Harness Engineering & Agent Ecosystem

- **`claude-mem` (13 skills + `claude-mem` MCP + 5 Antigravity hooks):** Always follow the 3-step `mem-search` loop — `search` (compact index) → `timeline` (context) → `get_observations(ids=[...])` (full details only for filtered IDs; use `get_tool_uses` only when exact raw I/O is needed). Save durable decisions with `save_memory`. Use `smart-explore` for tree-sitter AST outlines before reading large files, `handoff` for `HANDOFF.md`, `standup` across worktrees/PRs, `timeline-report` / `weekly-digests` for project history, and `backup-setup` for DB snapshots.
- **`harness2` (`harness2` skill + `setup-harness2.mjs`):** Optimize any agent harness without changing model weights across the **8 editable components** (`system prompt`, `guardrails`, `memory`, `skills`, `tool guidance`, `scripts`, `subagents`, `plugins`). Run contrastive **Propose → Probe → Compose** splitting invariant edits (`inv`) from domain edits (`dom`) under the omitted-is-inherited contract (`--mode parallel` explores wider; `--mode sequential` refines deeper), then capture lessons via experience reflection. Always preview benchmark runs with `--dry-run`; run full JobBench/LAB/WorkBuddy-Bench suites on Linux/WSL2.
- **`cli-anything` (`cli-anything` + `cli-hub-meta-skill`):** Pass a local path or GitHub repo URL to `cli-anything` to follow vendored `references/HARNESS.md` through source analysis, architecture (`<APP>.md`), stateful Click + REPL + `--json` implementation, locked session writes, `TEST.md` + real-backend E2E tests, and packaged `SKILL.md` generation. For community CLIs, install `pip install cli-anything-hub`, search with `cli-hub search <topic>`, and always preflight workflow matrices (`cli-hub matrix preflight <matrix> --json` → scoped `--capability` install).
- **`claude-code-setup` (`claude-automation-recommender`):** Read-only codebase audit recommending tailored hooks, subagents, skills, plugins, and MCP servers.
- **`vercel-skills` (`find-skills` + pre-installed `skills` CLI):** Search `https://skills.sh` via `find-skills` (checks install counts, official authors, and stars) and install natively for Antigravity with `npx skills add <owner/repo@skill> -a antigravity -g` (global `~/.gemini/config/skills`) or without `-g` (workspace `.agents/skills`).
- **`anydoc` (`convert-documents-to-markdown` + pre-installed `@firecrawl/anydoc`):** Convert `.doc/.docx/.docm`, `.ppt/.pptx/.ppsx`, `.xls/.xlsx/.xlsb/.xlsm`, `.odt/.ods/.odp`, `.rtf`, `.epub`, `.csv`, and `.pdf` via `npx -y @firecrawl/anydoc <file> -o out.md` (prefer `-o` on large files; rerun exit code `3` scanned PDFs with `--ocr hosted`).

#### 3. Architecture, Full-Stack Engineering & Clean-Room Cloning

- **`architecture-studio` (4 skills + `system-architect`):** Start with `system-design` (5-phase EventStorming, ERDs, state charts, sequence diagrams), record ADRs with `documentation-and-adrs`, and produce static SVG maps (`layered-architecture-diagram`) or click-through animated diagrams (`interactive-architecture-diagram`).
- **`serena` (`serena` MCP + `serena` skill):** IDE-grade LSP semantic code navigation and refactoring across large codebases. Call `activate_project` once per workspace, explore with `get_symbols_overview` → `find_symbol` → `find_referencing_symbols`, and make atomic symbol edits via `replace_symbol_body`, `insert_after_symbol`, and `rename_symbol`.
- **`engineering-craft` (20 skills + `staff-code-reviewer`, `qa-test-engineer`, `web-perf-auditor`):** Pair `source-driven-development` + Context7 before coding against unfamiliar APIs; use `api-and-interface-design`, `vercel-react-best-practices`, `frontend-ui-engineering`, `deprecation-and-migration`, `observability-and-instrumentation`, and `shipping-and-launch`.
- **`ecc-core` (32 skills + 15 active subagents) + 3 On-Demand ECC Packs:** Use stack-matched skills & reviewers (`postgres-patterns` + `database-reviewer`, `dotnet-patterns` + `csharp-testing` + `csharp-reviewer`, `laravel-patterns` + `laravel-tdd` + `php-reviewer`, `bengali-nlp` + `bengali-reviewer`, `windows-desktop-e2e`, `strategic-compact`). Toggle `ecc-languages`, `ecc-agentic-ai`, or `ecc-ops-business` on only when working deeply in those domains.
- **`replica-suite` (11 skills):** Follow the clean-room clone chain: `replica-recon` → `replica-architect` → `replica-design` → `replica-build` + `replica-backend` → `replica-test` → `replica-diff` → `replica-brand` → `replica-launch` → `replica-deploy`.

#### 4. UI Design Craft, Award-Grade Web & Browser Verification

- **`awwwards` (1 skill, 19 reference guides, 3 inspiration cards, starter & WebGL templates):** Complete Phases 0–2 **before writing code** (1-sentence concept → art direction tokens → **one** signature moment with mobile + reduced-motion fallbacks), build with GSAP/Lenis or WebGL only when justified, and verify in a real browser (`references/15-audit.md` + `references/14-anti-patterns.md`) until predicted score ≥ 7.0.
- **`unslop` (1 skill + Playwright snapshot & before/after story video scripts):** Run on UI code or a live URL snapshot (`scripts/snapshot.mjs`) to audit AI-slop tells, set a 5-line product-derived direction, run **9 ordered craft passes** (Spacing → Color → Icons → Copy → Type → Layout → Details → Visuals → Motion), and optionally render before/after story videos (`scripts/story.mjs`).
- **`playwright-qa` & `chrome-devtools-plugin`:** Use `playwright` MCP (`browser_snapshot`, traces, HAR captures) for E2E and REA web-capture correlation; use `chrome-devtools` MCP (`chrome-devtools-perf`) for measured LCP/INP/CLS, Lighthouse audits, and CPU/memory profiling.

#### 5. Video Production, Motion Graphics & Media Pipelines

- **Ingest, Captions & Editing (`yt-dlp-media` + `whisper-captions` + `ffmpeg-skill`):** Download edit-ready H.264/MP4 clips via `yt-dlp-media`, generate `.srt`/`.vtt`/Remotion `.captions.json`/9:16 `.ass` subtitles via `whisper-captions`, and edit/normalize/QA via `ffmpeg-skill` MCP.
- **Deterministic Motion Graphics (`hyperframes` v0.9.104 + `remotion-suite` v4.0.545):** Read `hyperframes` first and check `hyperframes-registry` (~450 ready-made blocks) for HTML/CSS/GSAP motion, `reverse-any-video`, `style-sampling`, `slideshow`, or `figma`; start with `remotion-best-practices` for React compositions.
- **Reels, Shorts, Editorial & Procedural Films (`ghost-editor`, `claude-shorts`, `higgsfield-studio`, `openmontage-studio`, `lemo-opuscar`):** Use `ghost-editor` for talking-head vertical reels, `claude-shorts` for longform-to-shorts extraction, `higgsfield-studio` for Vox-style mixed-media explainers & Soul ID characters, `openmontage-studio` for 12-pipeline agentic studio orchestration, and `lemo-opuscar` for 99 zero-model code-rendered film styles.

### Specialist Subagent Roster (20 Active + 57 On-Demand)

| Subagent                    | Plugin                   | When to Invoke                                                                                              |
| :-------------------------- | :----------------------- | :---------------------------------------------------------------------------------------------------------- |
| **`rea-security-auditor`**  | `rea-security-forensics` | Vulnerability detection, threat modeling, exploitability triage, and REA forensic evidence audits           |
| **`system-architect`**      | `architecture-studio`    | Clean-room architecture synthesis, EventStorming, ADRs, and layered/interactive topology design             |
| **`staff-code-reviewer`**   | `engineering-craft`      | Pre-merge staff-level diff reviews across correctness, readability, architecture, security, and performance |
| **`qa-test-engineer`**      | `engineering-craft`      | Boundary regression design, integration/E2E strategy, and eliminating false-pass tests                      |
| **`web-perf-auditor`**      | `engineering-craft`      | Core Web Vitals profiling, rendering/layout thrash diagnosis, and bundle-size reduction                     |
| **`build-error-resolver`**  | `ecc-core`               | Minimal-diff resolution when builds or TypeScript typechecks fail                                           |
| **`database-reviewer`**     | `ecc-core`               | PostgreSQL/SQL query optimization, indexing, schema design, RLS/security, and safe migrations               |
| **`silent-failure-hunter`** | `ecc-core`               | Auditing diffs for swallowed errors, bad fallbacks, empty catches, and missing error propagation            |
| **`type-design-analyzer`**  | `ecc-core`               | Auditing type encapsulation, illegal-state prevention, and invariant enforcement                            |
| **`pr-test-analyzer`**      | `ecc-core`               | Reviewing PR test quality for real behavioral coverage and bug prevention                                   |
| **`refactor-cleaner`**      | `ecc-core`               | Dead-code removal and consolidation using `knip`, `depcheck`, and static analysis                           |
| **`e2e-runner`**            | `ecc-core`               | Writing, maintaining, and quarantining flaky E2E browser journeys                                           |
| **`a11y-architect`**        | `ecc-core`               | WCAG 2.2 accessibility architecture and audits across Web and Native UIs                                    |
| **`code-explorer`**         | `ecc-core`               | Deep execution-path tracing and architecture-layer mapping in unfamiliar features                           |
| **`spec-miner`**            | `ecc-core`               | Extracting flat behavioral Requirement/Invariant specs from brownfield codebases                            |
| **`doc-updater`**           | `ecc-core`               | Updating READMEs, guides, and `docs/CODEMAPS/*` to match real code                                          |
| **`commit-reviewer`**       | `ecc-core`               | Auditing staged diffs and drafting Conventional Commits messages matching repo norms                        |
| **`csharp-reviewer`**       | `ecc-core`               | .NET/C# conventions, nullable reference types, async/DI safety, security, and performance                   |
| **`php-reviewer`**          | `ecc-core`               | PHP PSR-12 compliance, type safety, Eloquent/Laravel security, and performance                              |
| **`bengali-reviewer`**      | `ecc-core`               | Bengali (Bangla) Unicode normalization (NFC), conjunct handling, and script-aware i18n/NLP reviews          |

- **On-Demand Subagents (57 Total):** Enable `ecc-languages` (26 polyglot language/framework reviewers & build resolvers), `ecc-agentic-ai` (24 agentic/eval/ML/research specialists), or `ecc-ops-business` (7 network/homelab/healthcare/SEO/marketing specialists) when working in those domains.

### End-to-End Multi-Plugin Workflows

1. **Forensics → Clean-Room Architecture → Verified Rebuild:** `rea` + `craft-anything` + `rea-security-forensics` / `replica-recon` → `architecture-studio` (`system-architect`) → `superpowers` + `serena` + `engineering-craft` + `ecc-core` + `awwwards` + `unslop` + `context7` → `playwright-qa` + `chrome-devtools-plugin` + `staff-code-reviewer` + `silent-failure-hunter` + `rea-security-auditor`.
2. **Persistent Memory & Recursive Harness Engineering:** `claude-mem` (`mem-search` + `smart-explore` + `handoff`) → `claude-code-setup` + `vercel-skills` (`find-skills`) + `harness2` (Propose–Probe–Compose) → `cli-anything` + `anydoc`.
3. **Video Production & Motion Graphics:** `yt-dlp-media` + `whisper-captions` + `ffmpeg-skill` → `hyperframes` / `remotion-suite` / `ghost-editor` / `claude-shorts` / `higgsfield-studio` / `openmontage-studio` / `lemo-opuscar`.

### Companion Pack Verification & Licensing Notes

```bash
# Verify REA installation, client MCP registrations, and skill alignment
node scripts/rea.mjs doctor --client antigravity --client gemini_cli --skill

# Verify Claude-Mem hooks, Bun/uv runtime, and worker daemon health (if activated)
npx -y claude-mem@17.1.1 doctor
npx -y claude-mem@17.1.1 antigravity-cli status
```

Each standalone companion plugin preserves its upstream `LICENSE` (and `NOTICE` / `CITATION.cff` where provided), separate from REA's MIT core: **GNU AGPL v3.0** (`openmontage-studio`), **GNU GPL v3.0-or-later / SolidLSP MIT** (`serena`), **Apache-2.0** (`claude-code-setup`, `claude-mem`, `harness2`, `cli-anything`, `hyperframes`), **MIT / Apache-2.0 dual** (`craft-anything`), **MIT + CC BY-NC 4.0** (`lemo-opuscar`), **CC BY 4.0** (`unslop`), and **MIT** (all remaining companion plugins).
