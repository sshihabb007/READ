# GEO-SEO — AI Search & Generative Engine Optimization Suite Plugin

Packages [zubair-trabzada/geo-seo-claude](https://github.com/zubair-trabzada/geo-seo-claude) (pinned commit `989cae01e8eb`, MIT) plus the standalone dual-runtime **`geo-seo-master`** 2026 Web + AI Search Engineering playbook as a standalone Google Antigravity plugin with 17 skills, 5 parallel audit subagents, JSON-LD & HTML/PDF report templates, white-label brand config, and an isolated Python helper virtual environment.

## What Is Included

- **17 Skills (`skills/geo`, `skills/geo-seo-master` + 15 `skills/geo-*`)**:
  - `geo` (main orchestrator router), `geo-seo-master` (standalone 6-pillar, 7-surface Web + AI master playbook — also directly uploadable as a Google Gemini Gem Knowledge file), `geo-audit`, `geo-citability`, `geo-crawlers`, `geo-llmstxt`, `geo-brand-mentions`, `geo-platform-optimizer`, `geo-schema`, `geo-technical`, `geo-content`, `geo-report`, `geo-report-pdf`, `geo-prospect`, `geo-proposal`, `geo-compare`, `geo-update`.
- **5 Parallel Audit Subagents (`agents/geo-*.md`)**:
  - `geo-ai-visibility`, `geo-platform-analysis`, `geo-technical`, `geo-content`, `geo-schema`.
- **Analysis Scripts, Schemas & Templates**:
  - `scripts/`: `fetch_page.py`, `citability_scorer.py`, `brand_scanner.py`, `llmstxt_generator.py`, `crm_dashboard.py`, `webapp/` (Flask CRM dashboard).
  - `schema/`: 6 JSON-LD templates (`organization.json`, `local-business.json`, `article-author.json`, `software-saas.json`, `product-ecommerce.json`, `website-searchaction.json`).
  - `templates/`: `geo-report-template.html` and `geo-report-style.css` (for `pandoc` + headless Chrome PDF generation).
  - `white-label/`: `brand.example.json`, `brand_config.py`, `README.md`.
- **Isolated Python Venv (`~/.gemini/config/mcp-runtimes/geo-seo/v1.0.0/`)**:
  - Provisioned automatically by `npm run setup:antigravity-pack` from `requirements.txt` (`beautifulsoup4`, `requests`, `lxml`, `playwright`, `Pillow`, `urllib3`, `validators`, `flask`, `rich`) with zero global Python pollution.

## Running Python Analysis Scripts

Use the isolated venv Python interpreter to run bundled utilities:

```bash
# Windows
~/.gemini/config/mcp-runtimes/geo-seo/v1.0.0/Scripts/python.exe ~/.gemini/config/plugins/geo-seo/scripts/fetch_page.py https://example.com page
~/.gemini/config/mcp-runtimes/geo-seo/v1.0.0/Scripts/python.exe ~/.gemini/config/plugins/geo-seo/scripts/citability_scorer.py https://example.com

# macOS / Linux
~/.gemini/config/mcp-runtimes/geo-seo/v1.0.0/bin/python ~/.gemini/config/plugins/geo-seo/scripts/fetch_page.py https://example.com page
```

Optional extras:
- **Playwright Chromium screenshots:** Run `<venv-python> -m playwright install chromium` if you want headless screenshot capture.
- **PDF report export (`geo-report-pdf`):** Requires `pandoc` and Google Chrome on your machine.

## Licensing

Upstream `zubair-trabzada/geo-seo-claude` is licensed under the **MIT License** (`LICENSE`). Packaged as a standalone companion plugin separate from REA's MIT core.
