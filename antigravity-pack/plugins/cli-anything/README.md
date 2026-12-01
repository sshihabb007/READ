# CLI-Anything — Antigravity Companion Plugin

Bundles the canonical harness-builder methodology and CLI-Hub discovery skill from [`HKUDS/CLI-Anything`](https://github.com/HKUDS/CLI-Anything) (`v0.4.0`, **Apache-2.0**, arXiv:2606.03854, preserving upstream `LICENSE` and `CITATION.cff`).

## Bundled Skills (2)

- **`cli-anything`**: Self-contained CLI-Anything harness builder (`references/HARNESS.md`, all 5 command specs under `references/commands/`, all 8 technical guides under `references/guides/`, `references/docs/PREVIEW_PROTOCOL.md`, and canonical Python helper scripts `repl_skin.py`, `preview_bundle.py`, `skill_generator.py`, and `templates/SKILL.md.template`).
- **`cli-hub-meta-skill`**: Discover, preflight, and install community-built agent-native CLIs and workflow matrices via `pip install cli-anything-hub` (`cli-hub list`, `cli-hub search`, `cli-hub install <name>`, `cli-hub matrix preflight`).

## Quick Start

```bash
# Install the optional CLI-Hub package manager to browse/install prebuilt app CLIs
pip install cli-anything-hub
cli-hub list
cli-hub search "3d modeling"
```

Or ask Antigravity directly to build a new `cli-anything-<software>` harness from any local source path or GitHub repository URL.
