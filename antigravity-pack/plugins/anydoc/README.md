# Anydoc — Antigravity Companion Plugin

Bundles the official [`firecrawl/anydoc`](https://github.com/firecrawl/anydoc) (`@firecrawl/anydoc` v0.2.5, **MIT**) `convert-documents-to-markdown` skill for converting Word, PowerPoint, Excel, OpenDocument, RTF, EPUB, CSV, and PDF files into clean GitHub-Flavored Markdown.

## Quick Usage

```bash
npx -y @firecrawl/anydoc report.docx               # Markdown to stdout
npx -y @firecrawl/anydoc slides.pptx -o slides.md  # Write to file
npx -y @firecrawl/anydoc - --format csv < data.csv # Read from stdin
npx -y @firecrawl/anydoc scan.pdf --ocr hosted     # Scanned PDF via Firecrawl Parse
```

Installed alongside REA's companion pack by `npm run setup:antigravity-pack`, which also pre-installs `@firecrawl/anydoc` in `~/.gemini/config/mcp-runtimes`.
