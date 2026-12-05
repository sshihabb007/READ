---
name: serena
description: Use Serena's LSP-powered MCP server for semantic code navigation, symbol-level inspection, cross-file reference tracing, atomic refactoring (rename/replace/insert symbol), and project memory management. Activate when exploring unfamiliar codebases, tracing callers/references, or making symbol-aware refactors across multiple files.
---

# Serena: Semantic LSP Code Navigation & Refactoring

Serena (`oraios/serena` v2.1.0) adds IDE-grade language-server intelligence via MCP (`--context=antigravity`), letting you navigate, inspect, and refactor code at the **symbol level** instead of reading entire source files or doing fragile text replacements.

## 1. First Step: Activate the Workspace Project

Antigravity runs Serena as a global MCP server without passing `--project` at startup. Before calling symbol or memory tools in a workspace:

1. Call `activate_project` with the active workspace root path (e.g. `d:/xampp/htdocs/REA` or the current repo root).
2. If the project has not been onboarded yet, check `check_onboarding_performed` and run `onboarding` (or `list_memories` → `read_memory`) when working across a larger repository.
3. Once activated, Serena keeps the active project for subsequent turns in the same server session.

## 2. Token-Efficient Code Exploration (Symbol-First)

Avoid reading entire source files when you only need specific types, functions, or methods:

1. **Map structure first:** Call `get_symbols_overview` on a file or directory to inspect top-level classes, functions, and exports cheaply.
2. **Locate symbols without bodies:** Call `find_symbol` with `include_body=false` and `depth=1` to inspect signatures and children before pulling full code.
3. **Fetch only what you need:** Call `find_symbol` with `include_body=true` on the exact `name_path` (e.g. `ClassName/methodName`) once located.
4. **Trace callers & usages semantically:** Use `find_referencing_symbols` rather than regex grep when you need true language-server references, overrides, or cross-file call sites.
5. **Fall back to pattern search for non-code:** Use `search_for_pattern` (or native file tools) for config files, Markdown, templates, or literals that language servers do not index as symbols.

## 3. Atomic Symbol-Level Editing & Refactoring

Prefer Serena's semantic editing tools over line-based patching when changing whole definitions or renaming across files:

- **`replace_symbol_body`** — Replace an entire function, method, or class body cleanly without fragile line offsets.
- **`insert_after_symbol` / `insert_before_symbol`** — Add new methods, imports, or sibling declarations relative to an existing symbol.
- **`rename_symbol`** — Perform LSP-verified cross-file symbol renames in one atomic operation.

Keep Antigravity's native `edit_file` / `read_file` / `run_command` for small localized edits, non-code files, and running tests/builds (`--context=antigravity` intentionally hides Serena's duplicate file/shell tools).

## 4. Project Memories & Indexing

- Store durable repo conventions, build commands, and architecture notes with `write_memory` / `edit_memory`; retrieve them via `list_memories` and `read_memory`.
- For very large repositories, pre-warm the LSP symbol cache from the terminal once using:
  ```bash
  serena project index
  ```
- Inspect Serena's configuration or switch to Serena v2's Python REPL interface (`agent_interface: REPL`) via `~/.serena/serena_config.yml` or `serena config edit`.

## 5. Troubleshooting

- **Tools missing after install:** Restart or reload Antigravity's MCP servers so `~/.gemini/config/plugins/serena/mcp_config.json` is loaded.
- **Language server missing for a stack:** Serena uses SolidLSP (TypeScript, Python, Rust, Go, Java, C#, C/C++, PHP, Ruby, Swift, Kotlin, Dart, etc.) and auto-downloads many language servers, while some stacks require local toolchains (`rust-analyzer`, JDK, `.NET SDK`, `gopls`).
- **Untrusted project warning:** Serena v2 restricts project-local LS binaries and `activation_command` outside `trusted_project_path_patterns` in `~/.serena/serena_config.yml`.
- **Dashboard:** The web dashboard remains available locally when enabled, without auto-opening a browser tab (`--open-web-dashboard false`).
