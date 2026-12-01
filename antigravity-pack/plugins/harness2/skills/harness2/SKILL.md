---
name: harness2
description: >-
  Apply Google Research's Harness² recursive agent harnessing framework (arXiv:2610.14224) to
  design, audit, and iteratively refine coding-agent harnesses across 8 editable components
  (system prompt, guardrails, memory, tool guidance, subagents, skills, scripts, plugins) using
  contrastive Propose-Probe-Compose task recursion and harnessing-level experience reflection, or
  to set up and run google-research/harness2 demos and benchmarks (JobBench, LAB, WorkBuddy-Bench).
  Use when optimizing an agent's prompts/skills/tools/subagents without changing model weights,
  running harness ablation or recursive self-improvement loops, or working with the harness2 CLI.
license: Apache-2.0
metadata:
  author: google-research
  source: https://github.com/google-research/harness2
  paper: https://arxiv.org/pdf/2610.14224
---

# Harness² — Recursive Agent Harnessing

A **harness** is the system around a fixed-weight model that enables it to act as an agent. **Harnessing** is systematically optimizing that system from real execution evidence rather than guesswork.

Read the bundled upstream docs in `references/` when needed:
- `references/README.md` — architecture overview, quick start, CLI commands
- `references/SETUP.md` — Linux/Python 3.12/`uv`/Vertex AI/Codex prerequisites and `SCRUB_ENV` rules
- `references/BENCHMARKS.md` — JobBench (`jb`), LAB (`lab`), WorkBuddy-Bench (`wb`) setup & grading
- `references/EXPERIMENTS.md` — parallel vs sequential scaling (`--k`, `--mode`), cost control, reproducibility, web-access isolation
- `references/env.example` — environment template for Vertex AI / solver / improver / judge models
- `references/PINNED.md` — upstream pinned tool/benchmark revisions

---

## 1. The 8 Editable Harness Components

Audit and edit along clear functional boundaries (never dump everything into one giant prompt):

| Role | Components | What to Optimize |
| :--- | :--- | :--- |
| **Context construction** | `system prompt`, `guardrails`, `memory`, `skills` | Role clarity, hard invariants/checklists, cross-task lessons, progressive-disclosure domain playbooks |
| **Tool interface** | `tool guidance`, `scripts` | When/how to invoke tools safely, deterministic helper scripts for repeatable verification/parsing |
| **Delegation** | `subagents` | Scoped specialist prompts for isolated subtasks (research, review, verification) |
| **Middleware** | `plugins` | Lifecycle hooks, MCP servers, runtime adapters |

### Omitted-Is-Inherited Edit Contract
When proposing a harness revision, emit **only** the components that change; omitted files are inherited unchanged from the parent harness. Keep always-on prompt surfaces lean—push domain-specific procedures into on-demand `skills/` or deterministic `scripts/`.

---

## 2. Two-Level Recursive Optimization Method

Use this loop whenever improving an agent harness (Antigravity `.agents/`, OpenCode, Codex, Claude Code) on open-world tasks with **fixed model weights** and **no ground-truth answer key**:

### Level A — Task-Level Recursion (`Propose → Probe → Compose`)
1. **Baseline rollout:** Run the current harness on a representative task and capture full behavioral evidence (outputs, tool calls, failures, retries, latency/token waste).
2. **Propose (split general vs domain edits):**
   - **Invariant / general edits (`inv`):** Fix failure modes that generalize across tasks (verification checklists, guardrail clarity, error recovery, script reliability).
   - **Domain-specific edits (`dom`):** Add targeted skills, templates, or helper scripts for the specific task family.
   - Respect the **evidence boundary**: reason strictly from observed execution traces, never leak or hardcode test answers (`leak_globs`).
3. **Probe:** Execute candidate harnesses on the same task (or controlled slice):
   - **Parallel recursion (`--k K --mode parallel`):** Probe `K` invariant and `K` domain-specific candidates in parallel, then compose `K` refined harnesses from their shared behavioral contrasts (**explores wider**).
   - **Sequential recursion (`--k K --mode sequential`):** Carry the composed harness and accumulated evidence forward across `K` successive steps (**refines deeper**).
4. **Compose & Answer-Free Select:** Compare candidate rollouts by behavioral contrast (completeness, verification discipline, absence of regressions, adherence to constraints) and synthesize a single refined harness retaining only edits supported by observed gains. Fall back to the base harness if no candidate clearly improves on it.

### Level B — Harnessing-Level Recursion (Experience Reflection)
After each completed task:
1. Run an **experience reflection** summarizing what changed, which behavioral contrast proved the edit worked (or failed), and what invariant lesson transfers to unseen tasks.
2. Persist adopted harnesses and concise, evidence-supported lessons into the improvement harness/memory so future `Propose` stages start smarter rather than repeating failed edits.

---

## 3. Running Upstream `google-research/harness2` CLI

### Provision Locally
```bash
# Preview clone + uv Python 3.12 environment setup (no changes made)
node scripts/setup-harness2.mjs --dry-run

# Clone into ~/harness2 and install editable package via uv
node scripts/setup-harness2.mjs
```

### Deterministic Local Demo (No Model Credentials Required)
```bash
harness2-demo --output runs/demo --k 2
```
Exercises both parallel and sequential recursion with real Python executions and deterministic editors.

### Model-Backed Benchmark Workflow (Linux / WSL)
1. Configure `.env` from `references/env.example` (`GOOGLE_CLOUD_PROJECT`, `HARNESS2_SOLVER_MODEL`, `HARNESS2_IMPROVER_MODEL`, `HARNESS2_JUDGE_MODEL`, `HARNESS2_RUNS_DIR`) and authenticate (`gcloud auth application-default login`).
2. Install & preflight one benchmark (`jb`, `lab`, or `wb`):
   ```bash
   harness2-setup lab
   harness2-check --bench lab
   ```
3. Preview task selection without spending tokens:
   ```bash
   harness2 --bench lab --k 1 --mode parallel --only-domains antitrust-competition --max-tasks 1 --dry-run
   ```
4. Run refinement, judging, and reporting with matching flags (`--bench`, `--substrate`, `--subset`, `--k`, `--mode`, `--seed`, `HARNESS2_RUNS_DIR`):
   ```bash
   export HARNESS2_RUNS_DIR=runs/lab-parallel-k1
   harness2 --bench lab --k 1 --mode parallel --only-domains antitrust-competition --max-tasks 1
   harness2-judge --bench lab --k 1 --mode parallel
   harness2-report --bench lab --k 1 --mode parallel
   ```
   - Use `--substrate cx` to run the Codex executor instead of the default OpenCode executor.
   - For WorkBuddy-Bench, pass `--subset office`, `--subset web`, or `--subset code` on every command after `harness2-setup wb`.

### Safety & Cost Guardrails
- **API cost control:** `--max-tasks` caps tasks **per domain**, not total; always start with `--dry-run` and a single domain (`--only-domains`).
- **Web access / leakage:** Executors run with unrestricted network access by default (and Codex runs unsandboxed); configure network isolation per `references/EXPERIMENTS.md#web-access` before formal benchmark evaluation so agents cannot fetch public rubrics.
- **Credential scrubbing:** Harness² scrubs sensitive tokens listed in `SCRUB_ENV` (`harness2/config.py`) before launching solvers/judges—do not bypass token scrubbing.
- **Windows hosts:** Full model-backed benchmarks target POSIX/Linux (`Operating System :: POSIX`); run benchmark sweeps inside WSL2 or a Linux container.
