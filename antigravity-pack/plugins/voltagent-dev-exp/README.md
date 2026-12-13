# VoltAgent Developer Experience Subagents (On-Demand)

On-demand tooling and developer experience subagents from VoltAgent/awesome-claude-code-subagents (MIT): 17 specialists covering CLI design, MCP development, build systems, dependency management, git workflows, legacy modernization, refactoring, documentation, and DX optimization.

- **Upstream Source:** [https://github.com/VoltAgent/awesome-claude-code-subagents/tree/main/categories/06-developer-experience](https://github.com/VoltAgent/awesome-claude-code-subagents/tree/main/categories/06-developer-experience) (pinned commit `d58092ecba03def44ffe690bd7deeecef6f01a07`)
- **Default State:** On-demand (`"disabled": true` in `plugin.json`) to keep Antigravity's active subagent prompt lean until needed.
- **License:** MIT (preserved verbatim in `LICENSE`).

## Enable On Demand

Enable from Antigravity's **Plugins Manager**, or via CLI:

```bash
agy plugin enable voltagent-dev-exp
```

## Bundled Subagents (17)

| Subagent | Purpose |
| :--- | :--- |
| `build-engineer` | Use this agent when you need to optimize build performance, reduce compilation times, or scale build systems across growing teams. |
| `cli-developer` | Use this agent when building command-line tools and terminal applications that require intuitive command design, cross-platform compatibility, and optimized developer experience. |
| `dependency-manager` | Use this agent when you need to audit dependencies for vulnerabilities, resolve version conflicts, optimize bundle sizes, or implement automated dependency updates. |
| `docs-drift-editor` | Use this agent to update Markdown documentation pages that have drifted out of sync with a code change, inside an isolated git worktree, without inventing commands, URLs, or features not present in the diff. |
| `documentation-engineer` | Use this agent when you need to create, architect, or overhaul comprehensive documentation systems including API docs, tutorials, guides, and developer-friendly content that keeps pace with code changes. |
| `dx-optimizer` | Use this agent when optimizing the complete developer workflow including build times, feedback loops, testing efficiency, and developer satisfaction metrics across the entire development environment. |
| `git-workflow-manager` | Use this agent when you need to design, establish, or optimize Git workflows, branching strategies, and merge management for a project or team. |
| `legacy-modernizer` | Use this agent when modernizing legacy systems that need incremental migration strategies, technical debt reduction, and risk mitigation while maintaining business continuity. |
| `mcp-developer` | Use this agent when you need to build, debug, or optimize Model Context Protocol (MCP) servers and clients that connect AI systems to external tools and data sources. |
| `powershell-module-architect` | Use this agent when architecting and refactoring PowerShell modules, designing profile systems, or creating cross-version compatible automation libraries. Invoke it for module design reviews, profile optimization, packaging reusable code, and standardizing function structure across teams. |
| `powershell-ui-architect` | Use when designing or building desktop graphical interfaces (WinForms, WPF, Metro-style dashboards) or terminal user interfaces (TUIs) for PowerShell automation tools that need clean separation between UI and business logic. |
| `readme-generator` | Use this agent when you need a maintainer-ready README built from exact repository reality, with deep codebase scanning, zero hallucination, and optional git commit/push only when explicitly requested. |
| `refactoring-specialist` | Use when you need to transform poorly structured, complex, or duplicated code into clean, maintainable systems while preserving all existing behavior. |
| `session-historian` | Use this agent to recover prior coding-session decisions, reverted attempts, recurring command failures, and project conventions from git history and local agent transcript logs before repeating past work or re-debugging solved issues. |
| `slack-expert` | Use this agent when developing Slack applications, implementing Slack API integrations, or reviewing Slack bot code for security and best practices. |
| `tooling-engineer` | Use this agent when you need to build or enhance developer tools including CLIs, code generators, build tools, and IDE extensions. |
| `visual-asset-generator` | Use this agent when you need to generate production-ready visual assets for a project — app icons, favicons, OG images, logos, wordmarks, or social media images. Invokes the prompt-to-asset MCP server to route generation requests across 30+ image models. |
