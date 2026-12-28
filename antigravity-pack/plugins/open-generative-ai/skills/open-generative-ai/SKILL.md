---
name: open-generative-ai
description: Search and orchestrate all 674 generative image, video, audio, lip-sync, recast, and motion-control models from Open Generative AI (anil-matcha/open-generative-ai v2.1.0), validate MuAPI REST payloads and muapi-cli commands, design Cinema Studio camera prompts, or self-host the Next.js/Electron/Docker studio with local sd.cpp and Wan2GP GPU inference.
---

# Open Generative AI Studio Companion

Use this skill to select exact models, validate request schemas, build `muapi-cli` or REST API workflows across all **674** models in [`anil-matcha/open-generative-ai`](https://github.com/anil-matcha/open-generative-ai), or set up local `sd.cpp` / `Wan2GP` self-hosted inference.

## Offline 674-Model Search & Request Builder CLI

Run `scripts/open_gen_ai.mjs` from this plugin's directory (zero dependencies):

```bash
# 1. Inspect category counts (t2i: 94, i2i: 98, t2v: 127, i2v: 211, v2v: 92, lipsync: 17, recast: 3, motion: 4, audio: 28)
node scripts/open_gen_ai.mjs stats

# 2. Search models offline by keyword, category, or provider
node scripts/open_gen_ai.mjs models "seedance" --category t2v --json
node scripts/open_gen_ai.mjs models "nano-banana" --category i2i
node scripts/open_gen_ai.mjs models --category lipsync

# 3. Inspect exact endpoint, required fields, enums, and multi-image limits
node scripts/open_gen_ai.mjs info nano-banana --json

# 4. Validate and dry-run a MuAPI API request (never calls API without --execute)
node scripts/open_gen_ai.mjs request nano-banana --prompt "studio portrait, 85mm f/1.4" --param aspect_ratio=3:4

# 5. List all 16 studios + local sd.cpp / Wan2GP engines
node scripts/open_gen_ai.mjs studios
```

## Operating Rules

1. **Always verify model IDs & enums offline first:** Run `models` and `info` before constructing a `muapi` CLI or REST payload so aspect ratios, durations, resolutions, and `images_list` counts match the model's exact contract.
2. **Dry-run before paid API execution:** Run `request ...` without `--execute` first and confirm cost/parameters with the user before submitting live jobs with `MUAPI_API_KEY`.
3. **Never hardcode API keys:** Read `MUAPI_API_KEY` strictly from the OS environment or `muapi auth login`.
4. **Pick local vs cloud cleanly:** For offline/free generation, recommend the desktop app's bundled `sd.cpp` (image models) or BYO `Wan2GP` (video/Flux/Qwen on CUDA/ROCm); for instant cloud breadth across 674 models, use `muapi-cli` or the two-step MuAPI REST API.

## References

- [Studios, Self-Hosting, Cinema Controls & Local Inference (sd.cpp / Wan2GP)](references/studios-and-local-inference.md)
- [MuAPI REST API, Pre-Installed muapi-cli & Optional Remote MCP](references/muapi-api-and-mcp.md)
