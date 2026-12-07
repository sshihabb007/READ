# GRAVITAS — Evidence-Backed Agent Reliability Runtime Plugin

Packages [udaysharmadev/Gravitas](https://github.com/udaysharmadev/Gravitas) (`v4.0.0`, MIT) as a standalone Google Antigravity plugin with Core skills, specialist subagents, an isolated Python `gravitas` CLI runtime, and **opt-in** Antigravity enforcement hooks.

## What Is Included

- **Core Skills (`skills/gravitas`, `skills/gravitas-highstakes`)**: Active by default — enforces the 6 invariants (ground before editing, stay in declared scope, fresh validator evidence, never exact-retry a failure, satisfy the contract, mark uncertainty), adaptive risk planning, and Tier-2 mandatory checkpoints for irreversible changes.
- **Specialist Subagents (`agents/impact-auditor.md`, `agents/investigator.md`, `agents/verifier.md`)**: 3 zero-collision read-only / adversarial verification subagents active by default.
- **Isolated `gravitas` CLI (`~/.gemini/config/mcp-runtimes/gravitas/v4.0.0/`)**: Installed automatically by `npm run setup:antigravity-pack` from the SHA-256-verified GitHub source archive (`91300d175fcd153dd0c085450a6c4edfb41293c2`) with `jsonschema` and `PyYAML` bundled in the isolated venv.
- **Opt-In Native Hook Mode (`native-bundle/` + `scripts/setup-hooks.mjs`)**: Keeps Antigravity `PreToolUse` / `PostToolUse` / `Stop` enforcement hooks and `rules/gravitas-invariants.md` opt-in so unrelated everyday conversations are not blocked without a `.gravitas/contract.json`.

## Enabling or Disabling Native Hook Mode

When you want mechanical hook-level enforcement (read-before-write, declared write-scope checks, duplicate-failure blocking, and evidence-gated `Stop`), activate Native Hook Mode using the managed venv Python (avoiding Windows Microsoft Store `python3` alias failures):

```bash
# Preview changes without writing files
node antigravity-pack/plugins/gravitas/scripts/setup-hooks.mjs --dry-run

# Enable Native hooks + always-on invariants rule in ~/.gemini/config/plugins/gravitas/
node antigravity-pack/plugins/gravitas/scripts/setup-hooks.mjs --enable

# Revert back to Core Mode (backs up and removes hooks.json & rules/)
node antigravity-pack/plugins/gravitas/scripts/setup-hooks.mjs --disable
```

Restart Antigravity after toggling Native Hook Mode.

## Using the `gravitas` CLI

```bash
# Windows
~/.gemini/config/mcp-runtimes/gravitas/v4.0.0/Scripts/gravitas.exe doctor
~/.gemini/config/mcp-runtimes/gravitas/v4.0.0/Scripts/gravitas.exe decide --signals '{"files": 3, "shared_module": true}'

# macOS / Linux
~/.gemini/config/mcp-runtimes/gravitas/v4.0.0/bin/gravitas doctor
```

## Licensing & Attribution

Upstream `udaysharmadev/Gravitas` is licensed under the **MIT License** (`LICENSE`, `CITATION.cff`, `SECURITY.md`). Packaged as a standalone companion plugin separate from REA's MIT core.
