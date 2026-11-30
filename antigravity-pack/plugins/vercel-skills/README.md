# Vercel Labs Skills CLI — Antigravity Companion Plugin

Bundles the official [`vercel-labs/skills`](https://github.com/vercel-labs/skills) (`skills` v1.9.1, **MIT**) `find-skills` discovery skill and pre-installs the `skills` CLI runtime in `~/.gemini/config/mcp-runtimes`.

## Quick Usage (Antigravity-Aware)

```bash
npx -y skills find <query>                              # Search skills.sh
npx -y skills add <owner/repo@skill> -a antigravity -g  # Install globally into ~/.gemini/config/skills
npx -y skills list -a antigravity -g                    # List installed skills
npx -y skills check                                     # Check for updates
npx -y skills init my-skill                             # Scaffold a new skill
```
