# GitHub Spec Kit Plugin (`spec-kit` v1.5.0)

Official **GitHub Spec Kit** (`github/spec-kit`, `specify-cli v1.5.0`, MIT) packaged for the **REA Enhanced Antigravity Companion Pack**.

## What Is Included

- **Isolated SHA-256-Verified CLI Runtime (`specify-cli v1.5.0`):** Installed into `~/.gemini/config/mcp-runtimes/spec-kit/v1.5.0/` via `scripts/install-runtime.mjs`.
- **Official Stdio MCP Server (`spec-kit`):** Launches `specify mcp` exposing 7 tools (`specify_version`, `specify_list_commands`, `specify_describe_command`, `specify_run_command`, `specify_artifact_list`, `specify_artifact_info`, `specify_workflow_list`).
- **10 Progressive-Disclosure Skills:**
  - `spec-kit` — Master hub skill + bundled upstream `references/spec-driven.md` methodology guide
  - `speckit-constitution`, `speckit-specify`, `speckit-clarify`, `speckit-plan`, `speckit-tasks`, `speckit-analyze`, `speckit-checklist`, `speckit-implement`, `speckit-converge` — Generated directly from `specify-cli v1.5.0`'s official Antigravity (`agy`) integration (`--script py`).

## Quick Usage

```bash
# Preview or install runtime standalone
node antigravity-pack/plugins/spec-kit/scripts/install-runtime.mjs --dry-run
node antigravity-pack/plugins/spec-kit/scripts/install-runtime.mjs

# Initialize Spec Kit in any project for Antigravity
specify init . --here --force --integration agy --script py --ignore-agent-tools --non-interactive
```

## License

MIT License — Copyright GitHub, Inc. See [LICENSE](LICENSE).
