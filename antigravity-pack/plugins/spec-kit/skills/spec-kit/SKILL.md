---
name: spec-kit
description: >-
  Official GitHub Spec Kit (github/spec-kit, specify-cli v1.5.0) hub skill for Spec-Driven
  Development (SDD), bug-fixing workflows, idea assessment, project scaffolding (`specify init
  --integration agy`), bundled extensions/presets/workflows, and the `spec-kit` stdio MCP server.
  Use when the user asks to bootstrap Spec Kit in a project, run a spec-driven workflow, manage
  Spec Kit extensions/presets/workflows/artifacts, or choose the right `speckit-*` skill.
---

# GitHub Spec Kit (v1.5.0) — Antigravity Guide

**GitHub Spec Kit** (`github/spec-kit`, `specify-cli v1.5.0`) gives AI coding agents structured
processes, reusable templates, project-local overrides, composable workflows, and documented
outcomes.

See `references/spec-driven.md` for the full Spec-Driven Development methodology.

---

## 1. Pre-Installed Runtime & MCP Server

The REA Antigravity Companion Pack installs `specify-cli v1.5.0` (SHA-256 verified) into an
isolated Python 3.11+ venv:

- **Windows:** `%USERPROFILE%\.gemini\config\mcp-runtimes\spec-kit\v1.5.0\Scripts\specify.exe`
- **macOS / Linux:** `~/.gemini/config/mcp-runtimes/spec-kit/v1.5.0/bin/specify`

The plugin also wires the official local stdio MCP server (`specify mcp`) under server name
**`spec-kit`**, exposing 7 read/inspection & CLI-adapter tools:
- `specify_version` — inspect CLI version, runtime, and feature flags
- `specify_list_commands` / `specify_describe_command` / `specify_run_command` — discover and invoke stable JSON CLI commands
- `specify_artifact_list` / `specify_artifact_info` — inspect which layer (core, preset, extension, or project-local override) supplies each command, template, or script
- `specify_workflow_list` — list installed workflows in the current project

---

## 2. Bootstrapping Spec Kit in a Project

Before running the `speckit-*` workflow skills on a repository that does not yet have a
`.specify/` directory, initialize it with the official **Antigravity (`agy`)** integration and
cross-platform Python scripts (`--script py`):

```bash
# New project
specify init my-project --integration agy --script py --ignore-agent-tools --non-interactive

# Existing repository (non-interactive, safe for agent terminals)
specify init . --here --force --integration agy --script py --ignore-agent-tools --non-interactive
```

Optional bundled additions during `init` or later:
- **Bundled extensions:** `specify extension add git | agent-context | assess | bug | github`
- **Bundled presets:** `specify preset add lean | constitution-sync`
- **Catalog discovery:** `specify extension search`, `specify preset search`, `specify workflow search`, `specify bundle search`
- **Health & upgrades:** `specify check`, `specify integration status`, `specify upgrade`

*(Ask the user before scaffolding `.specify/` or `.agents/skills/speckit-*` into an existing repository if they have not explicitly asked to initialize Spec Kit there.)*

---

## 3. Core Spec-Driven Development Flow (9 Bundled `speckit-*` Skills)

Run these one phase at a time, reviewing each artifact before advancing:

| Order | Skill | Purpose |
| :---: | :--- | :--- |
| 1 | **`speckit-constitution`** | Establish project engineering principles, quality standards, and constraints (once per project, update when principles evolve) |
| 2 | **`speckit-specify`** | Turn a feature idea into a structured specification (`spec.md`) focusing on **what** and **why** |
| 3 | **`speckit-clarify`** | *(Optional)* Ask up to 5 high-impact questions to resolve ambiguities in `spec.md` before planning |
| 4 | **`speckit-plan`** | Produce the technical architecture, data model, contracts, and implementation plan (`plan.md`) |
| 5 | **`speckit-tasks`** | Generate a dependency-ordered, executable task list (`tasks.md`) from the plan |
| 6 | **`speckit-checklist`** | *(Optional)* Generate domain-specific requirement quality checklists ("unit tests for English") |
| 7 | **`speckit-analyze`** | *(Optional)* Run non-destructive cross-artifact consistency analysis across `spec.md`, `plan.md`, and `tasks.md` |
| 8 | **`speckit-implement`** | Execute tasks from `tasks.md` cleanly in order with verification |
| 9 | **`speckit-converge`** | Audit the live codebase against `spec.md`, `plan.md`, and `tasks.md`, appending any unbuilt work as new tasks until complete |

### Choosing Between Spec Kit, Gemini Conductor, and Superpowers
- Use **`spec-kit`** when the user wants GitHub Spec Kit's `.specify/` artifact layout, extensions/presets/workflows, or explicit `speckit-*` phases (`constitution → specify → clarify → plan → tasks → analyze → implement → converge`).
- Do **not** scaffold both `.specify/` (Spec Kit) and `conductor/` (Gemini Conductor) in the same repository unless the user explicitly asks for both.
