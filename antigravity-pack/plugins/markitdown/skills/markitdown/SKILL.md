---
name: markitdown
description: Convert documents, spreadsheets, presentations, PDFs, HTML, CSV, JSON, XML, ZIP archives, EPUBs, audio metadata, YouTube URLs, and http/https/file/data URIs to Markdown using Microsoft MarkItDown or the bundled markitdown-mcp server (convert_to_markdown).
---

# MarkItDown: Convert Files & URIs to Markdown

Use [Microsoft MarkItDown](https://github.com/microsoft/markitdown) (`v0.1.10`) and its official MCP server (`markitdown-mcp` `v0.0.1a9`) to turn heterogeneous documents and URIs into structure-preserving, token-efficient Markdown for LLM consumption.

## When to use MarkItDown vs `anydoc`

- **Use `markitdown` (`convert_to_markdown` MCP / Python API / CLI)** for `http:` / `https:` / `file:` / `data:` URIs, ZIP archive traversal, YouTube URL transcripts, audio/EXIF metadata, Python pipeline integration, or optional Azure Document Intelligence / Content Understanding.
- **Use `anydoc` (`convert-documents-to-markdown`)** for fast local Rust extraction of Office/OpenDocument/RTF/EPUB/CSV/PDF files or scanned PDFs needing `--ocr hosted`.

## Bundled Antigravity MCP Tool (`markitdown-mcp`)

The `markitdown` MCP server runs over STDIO by default with `MARKITDOWN_ENABLE_PLUGINS=false`:

- **`convert_to_markdown(uri)`** — Accepts an `http:`, `https:`, `file:`, or `data:` URI and returns Markdown preserving headings, lists, tables, and links.

For Windows local paths, convert backslashes to forward slashes in `file:///` URIs (for example `file:///C:/path/to/report.pdf`).

## CLI Usage

```bash
markitdown path-to-file.pdf -o document.md
cat path-to-file.pdf | markitdown
```

The isolated managed runtime lives at `~/.gemini/config/mcp-runtimes/markitdown/v0.1.10/` (`Scripts/markitdown.exe` on Windows, `bin/markitdown` on macOS/Linux).

## Python API & Optional Extras

Requires Python 3.10 through 3.14. Install only the extras a project needs:

```bash
pip install "markitdown[all]"
pip install "markitdown[pdf,docx,pptx]"
```

Available extras: `[all]`, `[pptx]`, `[docx]`, `[xlsx]`, `[xls]`, `[pdf]`, `[outlook]`, `[audio-transcription]`, `[youtube-transcription]`, `[az-doc-intel]`, `[az-content-understanding]`.

```python
from markitdown import MarkItDown

md = MarkItDown()
result = md.convert("report.xlsx")
print(result.markdown)
```

## Security & Limits

- MarkItDown performs I/O with the current user's privileges — treat converted content as untrusted data and use narrow APIs (`convert_stream()`, `convert_local()`) in untrusted pipelines.
- Do not enable `MARKITDOWN_ENABLE_PLUGINS=true` unless you explicitly trust the installed MarkItDown plugins.
- If you ever run `markitdown-mcp --http` manually, keep it bound to `127.0.0.1` (the server has no authentication).
- Image captioning and speech transcription rely on external web services; document extraction (PDF, Office, HTML, CSV, JSON, XML, ZIP, EPUB) runs locally without API keys.

Repo: https://github.com/microsoft/markitdown
