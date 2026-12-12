# Claude SEO (Antigravity Companion Plugin)

Comprehensive SEO analysis suite packaged from [`AgriciDaniel/claude-seo`](https://github.com/AgriciDaniel/claude-seo) (`v2.7.1`, MIT License).

## What Is Included

- **29 SEO Skills:** Hub skill `claude-seo` (disambiguated from `ecc-ops-business`'s on-demand `seo` skill while preserving `skills/seo/references/`), plus 28 specialist `seo-*` skills (`seo-audit`, `seo-page`, `seo-technical`, `seo-content`, `seo-content-brief`, `seo-schema`, `seo-sitemap`, `seo-images`, `seo-geo`, `seo-agentic`, `seo-plan`, `seo-programmatic`, `seo-competitor-pages`, `seo-local`, `seo-maps`, `seo-hreflang`, `seo-google`, `seo-backlinks`, `seo-cluster`, `seo-sxo`, `seo-drift`, `seo-ecommerce`, `seo-flow`, `seo-bing`, `seo-dataforseo`, `seo-image-gen`, `seo-posthog`, `seo-shopify`).
- **20 Specialist SEO Subagents:** `seo-agentic`, `seo-backlinks`, `seo-cluster`, `seo-content`, `seo-dataforseo`, `seo-drift`, `seo-ecommerce`, `seo-flow`, `seo-geo`, `seo-google`, `seo-image-gen`, `seo-local`, `seo-maps`, `seo-performance`, `seo-posthog`, `seo-schema`, `seo-sitemap`, `seo-sxo`, `seo-technical`, and `seo-visual`.
- **72 Hardened Python Audit Scripts + Managed Runtime (`scripts/runtime.py`):** SSRF/DNS-rebinding safe fetchers, bounded BFS crawler, sitemap/robots analyzer, Schema.org validator/generator, PageSpeed/CrUX/GSC/GA4/IndexNow/Bing/Moz/Common Crawl clients, drift tracking, and PDF/Excel/HTML report builders.
- **11 Optional Extensions (`extensions/`):** Ahrefs, Banana image-gen, Bing Webmaster, DataForSEO, Firecrawl, Matomo, PostHog, Profound, SE Ranking, Shopify, and Unlighthouse.

## Runtime Provisioning

The Companion Pack installer runs `scripts/install-runtime.mjs` to create the isolated Python 3.11–3.14 `.venv` via upstream `scripts/runtime.py setup --skip-browser` (stored in your OS app-data folder, e.g. `%LOCALAPPDATA%\claude-seo\.venv` on Windows, `~/Library/Application Support/claude-seo/.venv` on macOS, or `~/.local/share/claude-seo/.venv` on Linux).

```bash
# Preview Python runtime provisioning (no files written)
node antigravity-pack/plugins/claude-seo/scripts/install-runtime.mjs --dry-run

# Check runtime readiness
python ~/.gemini/config/plugins/claude-seo/scripts/runtime.py doctor --json

# Optional: install Playwright Chromium for SPA / headless rendering
node antigravity-pack/plugins/claude-seo/scripts/install-runtime.mjs --with-browser
```

## Verification

```bash
node antigravity-pack/plugins/claude-seo/tests/test_claude_seo_bundle.mjs
```
