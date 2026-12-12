# Conductor — Spec-Driven Development (Antigravity Companion Plugin)

Official **Conductor** Spec-Driven Development (SDD) plugin packaged from [`gemini-cli-extensions/conductor`](https://github.com/gemini-cli-extensions/conductor) (`v0.3.0`, Apache-2.0). Packaged under the plugin directory `gemini-conductor` so it coexists cleanly alongside [`conductor-oss`](../conductor-oss/README.md) (durable workflow & AI agent orchestration).

## What Is Included

- **Antigravity UX Rule (`rules/conductor_antigravity.md`):** Model-decision rule instructing the agent to use Antigravity's native interactive `ask_question` modal when Conductor skills gather user decisions.
- **6 Spec-Driven Development Skills:**
  - `conductor-setup` — Scaffolds `conductor/product.md`, `product-guidelines.md`, `tech-stack.md`, `workflow.md`, and language code styleguides (includes `scripts/resume.py` and 10 language styleguides).
  - `conductor-new-track` — Plans a feature, bug fix, or chore track (`spec.md`, `plan.md`, `tracks.md`).
  - `conductor-implement` — Executes the planned track tasks with TDD/verification discipline.
  - `conductor-status` — Summarizes progress across the Conductor Tracks Registry and track plans.
  - `conductor-review` — Reviews completed track work against project guidelines and the original plan.
  - `conductor-revert` — Git-aware logical revert of Conductor tracks, phases, or tasks.

## Verification

```bash
node antigravity-pack/plugins/gemini-conductor/tests/test_gemini_conductor_bundle.mjs
```
