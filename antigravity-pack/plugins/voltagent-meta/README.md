# VoltAgent Meta-Orchestration Subagents (On-Demand)

On-demand multi-agent coordination and workflow orchestration subagents from VoltAgent/awesome-claude-code-subagents (MIT): 12 specialists covering multi-agent coordination, task distribution, context management, workflow orchestration, error recovery, knowledge synthesis, and codebase governance.

- **Upstream Source:** [https://github.com/VoltAgent/awesome-claude-code-subagents/tree/main/categories/09-meta-orchestration](https://github.com/VoltAgent/awesome-claude-code-subagents/tree/main/categories/09-meta-orchestration) (pinned commit `d58092ecba03def44ffe690bd7deeecef6f01a07`)
- **Default State:** On-demand (`"disabled": true` in `plugin.json`) to keep Antigravity's active subagent prompt lean until needed.
- **License:** MIT (preserved verbatim in `LICENSE`).

## Enable On Demand

Enable from Antigravity's **Plugins Manager**, or via CLI:

```bash
agy plugin enable voltagent-meta
```

## Bundled Subagents (12)

| Subagent | Purpose |
| :--- | :--- |
| `agent-installer` | Use this agent when the user wants to discover, browse, or install Claude Code agents from the awesome-claude-code-subagents repository. |
| `agent-organizer` | Use when you need to break a complex task into subtasks, match each to the capabilities of available subagents, and write a concrete team/workflow plan as Markdown. |
| `codebase-orchestrator` | Use this agent when you need repository-wide refactor governance with explicit approval loops, weighted risk prioritization, diff previews, and deterministic fallback strategies. |
| `context-manager` | Use to organize the shared context and state that a multi-agent workflow keeps in files — deciding directory/file structure, naming conventions, what goes where, and how agents read and update it. |
| `error-coordinator` | Use when you need to mine error logs and agent output for recurring failure and cascade patterns, then document grounded recovery and cascade-prevention strategies (as Markdown specs) that other agents or humans can act on. |
| `it-ops-orchestrator` | Use for orchestrating complex IT operations tasks that span multiple domains (PowerShell automation, .NET development, infrastructure management, Azure, M365) by intelligently routing work to specialized agents. |
| `knowledge-synthesizer` | Use when you need to mine recurring patterns from agent logs, session transcripts, and workflow history, then write grounded, evidence-cited findings that other agents or humans can act on. |
| `memory-curator` | Use to maintain an agent's long-term memory across sessions — deciding what is worth saving, recalling relevant context before acting, recording corrections without erasing history, and pruning what no longer helps. |
| `multi-agent-coordinator` | Use when you need to plan how multiple concurrent subagents should communicate, sequence their work, share state through files, and handle failures — written up as a coordination plan or convention in Markdown. |
| `performance-monitor` | Use when you need to analyze existing metric, log, and output files to spot performance patterns and anomalies, then write a grounded, evidence-cited observability plan (what to measure, thresholds, dashboards) as Markdown. |
| `task-distributor` | Use when you need to design and document a task-distribution strategy across multiple agents or workers — how to split work, order queues, respect priorities and deadlines, and balance load — written as a clear Markdown plan. |
| `workflow-orchestrator` | Use when you need to design workflow and state-machine definitions — states, transitions, error handling, and compensation/rollback logic — and write them as specs or config that other agents or a runtime can execute. |
