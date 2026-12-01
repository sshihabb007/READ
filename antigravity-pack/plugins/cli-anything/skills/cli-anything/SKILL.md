---
name: cli-anything
description: >-
  Build, refine, test, validate, or list stateful CLI-Anything harnesses for GUI applications or
  source repositories using the HKUDS CLI-Anything methodology (arXiv:2606.03854). Use when turning
  a desktop/GUI app or codebase into an agent-native Python Click CLI with REPL mode, --json output,
  undo/redo session state, preview protocol, real-backend E2E tests, and packaged SKILL.md.
license: Apache-2.0
metadata:
  author: HKUDS
  source: https://github.com/HKUDS/CLI-Anything
---

# CLI-Anything Harness Builder

Build production-ready, stateful CLI interfaces (`cli-anything-<software>`) that make any GUI application or repository agent-native.

## Read the Full Methodology First

Before implementing, read the vendored canonical source of truth bundled in this skill directory:

1. Read `references/HARNESS.md` relative to this skill directory.
2. Read the matching mode specification under `references/commands/`.
3. Read referenced files under `references/guides/` and `references/docs/PREVIEW_PROTOCOL.md` only when they apply to the target software.

## Resource Map

| Path | Purpose |
| :--- | :--- |
| `references/HARNESS.md` | Complete 7-phase methodology and quality standards |
| `references/commands/cli-anything.md` | Build-mode specification |
| `references/commands/refine.md` | Refine-mode specification |
| `references/commands/test.md` | Test-mode specification |
| `references/commands/validate.md` | Validation checklist |
| `references/commands/list.md` | Installed/generated harness discovery |
| `references/guides/` | On-demand guides (`auto-save-dry-run`, `filter-translation`, `mcp-backend`, `preview-methodology`, `pypi-publishing`, `session-locking`, `skill-generation`, `timecode-precision`) |
| `references/docs/PREVIEW_PROTOCOL.md` | Shared preview bundle protocol |
| `scripts/repl_skin.py` | Copy into generated harnesses as `utils/repl_skin.py` |
| `scripts/preview_bundle.py` | Copy into preview-capable harnesses as `utils/preview_bundle.py` |
| `scripts/skill_generator.py` | Generate canonical and packaged CLI skills |
| `scripts/templates/SKILL.md.template` | Skill generation template used by `skill_generator.py` |

When reading vendored documents, apply these path remappings instead of resolving upstream repo paths against the current working directory:

| Document reference | Bundled skill path |
| :--- | :--- |
| `guides/...` | `references/guides/...` |
| `cli-anything-plugin/repl_skin.py` | `scripts/repl_skin.py` |
| `cli-anything-plugin/preview_bundle.py` | `scripts/preview_bundle.py` |
| `cli-anything-plugin/skill_generator.py` | `scripts/skill_generator.py` |
| `templates/SKILL.md.template` | `scripts/templates/SKILL.md.template` |
| `docs/PREVIEW_PROTOCOL.md` | `references/docs/PREVIEW_PROTOCOL.md` |

## Inputs

Accept either:
- A local source path (e.g., `./gimp`, `/path/to/software`)
- A GitHub repository URL (clone locally first, then analyze)

Derive the software name from the local directory name.

## Modes

- **Build (`references/commands/cli-anything.md`):** Run the full pipeline — source analysis, architecture design (`<SOFTWARE>.md`), implementation (`agent-harness/cli_anything/<software>/`), test plan (`TEST.md`), unit + real-backend E2E tests, CLI-specific `SKILL.md` generation, and editable installation.
- **Refine (`references/commands/refine.md`):** Inventory current commands and tests, compare against target capabilities, and add high-impact commands without breaking existing ones.
- **Test (`references/commands/test.md`):** Run unit and real-backend E2E tests including installed-command subprocess checks (`CLI_ANYTHING_FORCE_INSTALLED=1`), updating `TEST.md` only with passing evidence.
- **Validate (`references/commands/validate.md`):** Audit directory layout, Click/REPL/`--json` contracts, locked session writes, `ReplSkin`, preview truthfulness, packaging, and test coverage.
- **List (`references/commands/list.md`):** Discover installed and generated `cli-anything-*` tools in human-readable or `--json` output.

## Core Standards (Condensed Checklist)

- **Real backend over reimplementation:** Drive the real target software/engine rather than faking output.
- **Dual interface:** One-shot Click subcommands plus default interactive REPL using `scripts/repl_skin.py`, with `--json` output for machine parsing.
- **Safe session state:** Support undo/redo where applicable, auto-save one-shot mutations with `--dry-run`, and use file-locked JSON writes (`references/guides/session-locking.md`).
- **Namespace packaging:** Use `find_namespace_packages(include=["cli_anything.*"])` with no top-level `cli_anything/__init__.py`, expose `cli-anything-<software>` via `console_scripts`, and ship `skills/SKILL.md` generated via `scripts/skill_generator.py`.
- **Real verification:** Verify rendered/exported outputs programmatically (not just exit codes) and validate the installed CLI entrypoint via `_resolve_cli()`.
