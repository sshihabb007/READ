# Harness² — Antigravity Companion Plugin

Bundles the recursive agent harnessing methodology, upstream documentation, and safe setup helper for Google Research's [`google-research/harness2`](https://github.com/google-research/harness2) (`v0.1.0`, **Apache-2.0**, arXiv:2610.14224).

## Contents

- `skills/harness2/SKILL.md`: Practical guide to both:
  1. Applying Harness²'s **8-component** recursive harnessing loop (`Propose–Probe–Compose` + harnessing-level experience reflection) directly to any agent harness (Antigravity, OpenCode, Codex, Claude Code).
  2. Installing, preflighting, running, judging, and reporting upstream `harness2` demos and benchmarks (`JobBench`, `LAB`, `WorkBuddy-Bench`).
- `skills/harness2/references/`: Verbatim upstream `README.md`, `SETUP.md`, `BENCHMARKS.md`, `EXPERIMENTS.md`, `PINNED.md`, and `env.example`.
- `skills/harness2/scripts/setup-harness2.mjs`: Preview (`--dry-run`) or clone and provision a local `uv` Python 3.12 workspace for `google-research/harness2`.

## Quick Setup (Local Demo / Upstream Repo)

```bash
# Preview planned clone + uv Python 3.12 venv + editable install (no changes made)
node antigravity-pack/plugins/harness2/skills/harness2/scripts/setup-harness2.mjs --dry-run

# Clone into ~/harness2 and install with uv (Python 3.12)
node antigravity-pack/plugins/harness2/skills/harness2/scripts/setup-harness2.mjs
```

> **Platform note:** The deterministic local `harness2-demo` uses pure Python (`dependencies = []`), while full model-backed benchmark suites (`JobBench`, `LAB`, `WorkBuddy-Bench`) target **Linux / WSL** (`Operating System :: POSIX`) with Python 3.12+, `uv`, Node 20+, and benchmark-specific prerequisites (Pandoc/Poppler for LAB, Docker for WorkBuddy-Bench).
