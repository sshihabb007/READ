# Open Generative AI Companion Plugin

Packages the complete **674-model** catalog across 9 categories (`t2i`, `i2i`, `t2v`, `i2v`, `v2v`, `lipsync`, `recast`, `motion`, `audio`) from [`anil-matcha/open-generative-ai`](https://github.com/anil-matcha/open-generative-ai) (**v2.1.0**, MIT), paired with a zero-dependency model explorer & schema-validated request CLI, pre-installed `muapi-cli@0.2.8`, and self-hosting / local `sd.cpp` & `Wan2GP` guides.

## Quick Commands

```bash
node scripts/open_gen_ai.mjs stats
node scripts/open_gen_ai.mjs models "kling" --category t2v
node scripts/open_gen_ai.mjs info nano-banana --json
node scripts/open_gen_ai.mjs request nano-banana --prompt "cinematic skyline at dusk" --param aspect_ratio=16:9
```
