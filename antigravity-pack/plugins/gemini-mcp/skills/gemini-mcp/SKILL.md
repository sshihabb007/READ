---
name: gemini-mcp
description: Use the RLabs Gemini 3 MCP server (@rlabs-inc/gemini-mcp) for Gemini Deep Research with citations, 4K Nano Banana Pro image generation and multi-turn image editing, Veo 2.0 video generation, 30-voice text-to-speech and two-speaker dialogue, YouTube video analysis with timestamp clipping, PDF/DOCX/spreadsheet table extraction, URL comparison, Google Search grounding, sandboxed Python code execution, context caching, and token counting. Activate when a task calls for these Gemini API multimodal/research tools or when configuring the opt-in gemini-mcp server.
---

# Gemini MCP — RLabs Gemini 3 Multimodal & Research Toolkit

`@rlabs-inc/gemini-mcp` (`v0.8.1`) exposes **34 Gemini 3 tools across 18 groups** over local stdio MCP (Node.js >= 18).

## Prerequisite Check

`gemini-mcp` is an **opt-in MCP server** because upstream exits on startup when `GEMINI_API_KEY` is unset.

- If `gemini-*` MCP tools are already connected in this session, call them directly.
- If they are not connected yet, tell the user to:
  1. Set `GEMINI_API_KEY` in their OS environment variables (from https://aistudio.google.com/apikey).
  2. Preview and enable the plugin MCP config with a focused preset:
     ```bash
     node antigravity-pack/plugins/gemini-mcp/scripts/setup-mcp.mjs --dry-run --preset research
     node antigravity-pack/plugins/gemini-mcp/scripts/setup-mcp.mjs --enable --preset full
     ```
  3. Restart Antigravity.

## Choosing the Right Tool Group

| Need | Tools | Notes |
| :--- | :--- | :--- |
| **Deep Research** | `gemini-deep-research`, `gemini-check-research`, `gemini-research-followup` | Async multi-step research with citations; start with `gemini-deep-research`, poll via `gemini-check-research`, follow up via `gemini-research-followup`. |
| **Web Grounding & URLs** | `gemini-search`, `gemini-analyze-url`, `gemini-compare-urls`, `gemini-extract-from-url` | Real-time Google Search with inline citations and multi-URL comparison/extraction. |
| **4K Image Gen & Editing** | `gemini-generate-image`, `gemini-image-prompt`, `gemini-start-image-edit`, `gemini-continue-image-edit`, `gemini-end-image-edit`, `gemini-list-image-sessions`, `gemini-analyze-image` | Supports 1K/2K/4K and 10 aspect ratios; always close multi-turn edit sessions with `gemini-end-image-edit`. |
| **Veo Video Gen** | `gemini-generate-video`, `gemini-check-video` | Async (1–5 min); poll with `gemini-check-video` using the returned `operationId`. |
| **Speech / Dialogue TTS** | `gemini-speak`, `gemini-dialogue`, `gemini-list-voices` | 30 voices, single-speaker narration or two-speaker dialogue. |
| **YouTube & Documents** | `gemini-youtube`, `gemini-youtube-summary`, `gemini-analyze-document`, `gemini-summarize-pdf`, `gemini-extract-tables` | Timestamped YouTube inspection and PDF/DOCX/spreadsheet extraction. |
| **Code Exec, Structured & Cache** | `gemini-run-code`, `gemini-structured`, `gemini-extract`, `gemini-create-cache`, `gemini-query-cache`, `gemini-list-caches`, `gemini-delete-cache`, `gemini-count-tokens` | Run Python (pandas/numpy/matplotlib), extract schema-validated JSON, cache large documents before repeated queries, and estimate token costs first. |
| **Reasoning & Review** | `gemini-query`, `gemini-brainstorm`, `gemini-analyze-code`, `gemini-analyze-text`, `gemini-summarize` | Supports `thinkingLevel` (`low`, `medium`, `high`). |

## Context-Saving Tip

If the user does not need all 34 tools loaded into every conversation, recommend enabling a smaller preset via `--preset` (`minimal`, `text`, `image`, `research`, `media`) or `--enabled-tools <group1,group2>`.
