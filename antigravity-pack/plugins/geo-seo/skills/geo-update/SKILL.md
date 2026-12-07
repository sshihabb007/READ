---
name: geo-update
description: Check for and review upstream GEO-SEO skill updates from zubair-trabzada/geo-seo-claude against the installed Antigravity plugin bundle. Compares installed files against upstream, shows what changed, and guides safe refresh via the Antigravity Companion Pack installer.
allowed-tools:
  - Bash
  - Read
  - Write
---

# GEO-SEO Update Skill (Antigravity Plugin)

## Purpose

Checks upstream [zubair-trabzada/geo-seo-claude](https://github.com/zubair-trabzada/geo-seo-claude) against the locally deployed Antigravity `geo-seo` plugin (`~/.gemini/config/plugins/geo-seo/`), summarizes what changed, and refreshes the isolated Python runtime safely.

## Update Workflow

### Step 1: Verify Installed Plugin & Runtime

Check that the Antigravity plugin and isolated venv exist:
- Plugin root: `~/.gemini/config/plugins/geo-seo/` (`plugin.json`, `skills/`, `agents/`, `scripts/`, `schema/`, `templates/`, `white-label/`)
- Isolated venv: `~/.gemini/config/mcp-runtimes/geo-seo/v1.0.0/`

### Step 2: Inspect Upstream Diff (Read-Only First)

Clone `https://github.com/zubair-trabzada/geo-seo-claude.git` (`--depth 1`) into a temporary directory, compare its `geo/`, `skills/`, `agents/`, `scripts/`, `schema/`, `templates/`, and `requirements.txt` against `~/.gemini/config/plugins/geo-seo/`, and present a concise summary of new, modified, and removed files before making changes.

### Step 3: Refresh via Companion Pack Installer

After updating `antigravity-pack/plugins/geo-seo/` (if managing from the REA Enhanced repository):

```bash
npm run setup:antigravity-pack -- --dry-run
npm run setup:antigravity-pack
node antigravity-pack/plugins/geo-seo/scripts/install-runtime.mjs --force
```

### Important Notes

- Never delete user prospect/proposal data stored in `~/.geo-prospects/`.
- Never modify unrelated Antigravity user configuration files (`~/.gemini/config/config.json`, `~/.gemini/config/mcp_config.json`).
- Restart Antigravity after refreshing plugin files so updated skills and subagents reload.
