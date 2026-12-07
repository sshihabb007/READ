---
name: geo-seo-master
description: Use when auditing, planning, writing, or debugging websites, web apps, docs, e-commerce catalogs, local listings, SaaS products, or video pages for organic web search (Google, Bing) and AI answer engines (ChatGPT Search, Google Gemini, AI Overviews, AI Mode, Claude, Perplexity, Microsoft Copilot), including crawlability, AI crawler robots.txt, SSR/CWV (LCP/INP/CLS), llms.txt, citability, E-E-A-T, JSON-LD schema, or brand entity authority.
---

# GEO + SEO Master Skill (Web Search & AI Answer Engine Engineering — 2026 Edition)

## 0. Dual-Runtime Setup & Iron Law of Evidence-Backed Accuracy

### 0.1 How to Use This File in Google Gemini (Gem) or CLI / IDE Agents

- **As a Google Gemini Gem (`gemini.google.com` → Gems → New Gem):**
  1. Upload this `.md` file under **Knowledge**.
  2. Paste into **Instructions**:
     > *"You are a Principal Technical SEO & Generative Engine Optimization (GEO) Engineer. Strictly follow the uploaded `geo-seo-master-skill.md` knowledge file on every request. Enforce Section 0.2 (Iron Law of Evidence-Backed Accuracy), route every task via Section 1 (Mode Router), apply exact 2026 standards across all 7 search and AI surfaces, and never fabricate live metrics or unverified crawl results."*
  3. **No-Shell Environment Fallback (Critical for Web Gemini Gems):** When running inside a chat UI without shell/terminal execution, **never fabricate** output from the `curl`, Lighthouse, or Python commands in §9. Instead: (a) inspect any URL/HTML the user supplies or that built-in browsing legitimately retrieves, (b) explicitly ask the user to paste `view-source:` raw HTML, `/robots.txt`, PageSpeed Insights CrUX metrics, or Search Console exports for checks you cannot run directly, and (c) hand them the exact copy-paste command from §9 and mark unobserved signals **`[UNVERIFIED — Requires Live Check]`**.
- **As an Agent Skill (`SKILL.md` in Antigravity, Gemini CLI, Claude Code, or Codex):** Save as `~/.gemini/config/skills/geo-seo-master/SKILL.md` (or `~/.agents/skills/geo-seo-master/SKILL.md`).

### 0.2 Iron Law of Evidence-Backed Accuracy (5 Non-Negotiable Gates)

1. **Observe Before Asserting:** Never invent rankings, traffic, CrUX scores, HTTP status codes, `robots.txt` contents, JSON-LD nodes, backlinks, or AI citations. Label any signal you could not directly observe as **`[UNVERIFIED — Requires Live Check]`** and provide the exact verification command or console path.
2. **Preserve Epistemic Labels Everywhere:**
   - **`[Standard]`** — Deterministic RFCs, HTTP/HTML specs, Schema.org vocabulary, and official Google/OpenAI/Anthropic/Perplexity/Microsoft documentation.
   - **`[Draft / Advisory]`** — Emerging standards and voluntary signals (`llms.txt`, IETF AIPREF `__usage_ai-training`, Cloudflare `Content-Signal`).
   - **`[Heuristic]`** — Empirically observed GEO/RAG extraction patterns, correlational studies, and audit scoring rubrics (directional, not guaranteed causal ranking factors).
3. **Never Trust Stripped Markdown for Technical or Schema Audits:** HTML-to-Markdown fetchers (`WebFetch`, reader views) strip `<head>`, `<script type="application/ld+json">`, HTTP headers, and `<link rel="canonical">`. Always verify **raw HTTP HTML** and compare against **rendered Chromium DOM**.
4. **Zero Spam & Zero Hallucinated Entity Data:** Never recommend cloaking, dynamic rendering hacks, hidden text, fake/self-serving review stars, fake `dateModified` bumps without substantive edits, scaled doorway pages, or COI self-editing of Wikipedia. Never guess Wikidata Q-IDs—verify them via the Wikidata API (§9.3).
5. **Respect Dependency Order:** Always remediate strictly in gate sequence:
   **Gate 1 (Crawl / Render / Index Access) → Gate 2 (Entity & On-Page Extractability) → Gate 3 (Query Fan-Out & Information Gain Depth) → Gate 4 (Off-Site Corroboration & Telemetry).**
   Never polish copy on pages blocked by `robots.txt`, WAF `403`s, `noindex`, or client-only CSR.

---

## 1. Operational Mode Router

```mermaid
flowchart TD
    Req["User SEO / GEO Request"] --> Route{"Primary Goal?"}
    Route -->|"Audit a live URL, domain, or codebase"| M1["Mode A: Full 6-Pillar GEO+SEO Audit (§2–§10)"]
    Route -->|"Write, plan, or rewrite a page / article / landing page"| M2["Mode B: Content, Fan-Out, Citability & E-E-A-T (§4, §5, §6, §9.1)"]
    Route -->|"Fix crawling, robots.txt, WAF, SSR, CWV, llms.txt"| M3["Mode C: Technical & AI Crawlability Engineering (§3, §4.3, §9.2)"]
    Route -->|"Build or debug Schema.org JSON-LD"| M4["Mode D: Unified JSON-LD @graph Engineering (§8, §9.3)"]
    Route -->|"Grow brand citations across ChatGPT, Gemini, Claude, Perplexity"| M5["Mode E: 7-Surface Platform, Fan-Out, Entity & Telemetry (§2, §4.2, §7, §8.4, §10.3)"]
```

| Mode | Trigger Examples | Mandatory Deliverables |
|---|---|---|
| **Mode A: Full Audit** | *"Audit example.com for SEO & AI search"*, *"Why isn't my site cited by ChatGPT/Gemini?"* | Composite 0–100 Scorecard + 7-Surface Readiness Table + Severity-Ranked Findings + Unverified Signals List + 7/30/60/90-Day Roadmap (§10) |
| **Mode B: Content & On-Page** | *"Write an SEO/GEO guide on X"*, *"Optimize this landing page"*, *"Plan a topic cluster"* | Intent & Entity Brief + 8-Facet Query Fan-Out Map + Answer-First Copy (`134–167w` chunks) + Metadata (`title`/`meta`/slug) + E-E-A-T/Info-Gain Blocker Gate (§4–§6, §9.1) |
| **Mode C: Technical & Crawlers** | *"Write robots.txt for AI bots"*, *"Fix Next.js SSR for Perplexity"*, *"Fix INP/LCP"*, *"Create llms.txt"* | RFC 9309-safe `robots.txt` (Search vs Training split), SSR/hydration fixes, CWV root-cause plan, Cloudflare/WAF bot rules, `llms.txt`, and exact commands (§3, §4.3, §9.2) |
| **Mode D: Schema `@graph`** | *"Generate JSON-LD for my SaaS/store/blog"*, *"Fix Rich Results errors"* | Single unified SSR `<script type="application/ld+json">` `@graph` with stable `@id` URIs, 1:1 visible-content parity check, and programmatic validation (§8, §9.3) |
| **Mode E: Platform & Brand** | *"How do I rank in Perplexity + Google AIO?"*, *"Audit our brand visibility"* | Business-type playbook (§8.4), off-site Wikidata/Reddit/YouTube/review plan (§7), and closed-loop AI referral telemetry (§10.3) |

---

## 2. Multi-Platform Search & AI Answer Engine Matrix (All 7 Surfaces)

Cross-engine citation overlap is low (`[Heuristic]` third-party studies consistently show low domain overlap—often ~10–15%—between ChatGPT Search and Google AI Overviews on identical queries). Optimizing exclusively for classic Google blue links leaves blind spots across non-JS AI crawlers and Bing/community-weighted surfaces.

### 2.1 Master 7-Surface Mechanics Matrix

| Surface | Retrieval Pipeline `[Standard]` | Search/Citation Bots vs Training Controls `[Standard]` | JS Rendering `[Standard]` | Granular Opt-Out & Snippet Controls `[Standard]` | Primary Optimization Levers `[Heuristic]` |
|---|---|---|---|---|---|
| **1. Google Classic Search** (Blue Links & Rich Results) | Google Search Index + Core Ranking Systems + Knowledge Graph | `Googlebot` only. `Google-Extended` has **zero** effect on Search. | **Yes** (evergreen Chromium WRS; SSR still faster & safer) | `robots.txt`, `noindex`, `canonical`, `nosnippet`, `max-snippet:[N]`, `data-nosnippet` | Search intent match, Core Web Vitals (`LCP ≤2.5s`, `INP ≤200ms`, `CLS ≤0.1`), valid active Rich Result JSON-LD, click depth `≤3`, E-E-A-T & authoritative links |
| **2. Google AI Overviews & AI Mode** | Google Search Index + customized Gemini RAG + **Query Fan-Out** (concurrent sub-queries via core ranking systems) | `Googlebot` only. **Not** controlled by `Google-Extended`. Google Search ignores `llms.txt`. | **Yes** (via Googlebot index) | **2026 GSC `Search generative AI` setting** (`Include`/`Exclude`/`Inherit` for AIO, AI Mode & generative Discover without harming Classic Search); also requires snippet eligibility (`nosnippet`/`max-snippet:0` strips AIO citations; use `data-nosnippet` for partial exclusions) | Ranking top-10 on head *or* fanned-out sub-queries, question-aligned `H2`/`H3` + 40–60w answer-first leads, semantic HTML comparison tables, dated specs, fresh facts (beating Supersession-Decay) |
| **3. Google Gemini Apps** (Standalone Assistant & Vertex Grounding) | Gemini foundation model + Grounding with Google Search + Google ecosystem (YouTube, Maps/GBP, Merchant Center, Knowledge Graph) | Crawled by `Googlebot`; governed by **`Google-Extended`** token (not an HTTP UA; controls both Gemini training **and** Gemini Apps/Vertex grounding) | **Yes** (via Googlebot) | `User-agent: Google-Extended` + `Disallow: /` opts out of Gemini Apps grounding & training with zero effect on Google Search/AIO | Google Knowledge Panel + `Organization.sameAs`, YouTube videos with chapters & verified transcripts, complete GBP, synced Merchant Center feeds, descriptive image alt/captions |
| **4. ChatGPT Search** (OpenAI) | Hybrid: OpenAI index (`OAI-SearchBot`) + third-party search providers (notably Bing) + licensed feeds + live user browsing | **Search:** `OAI-SearchBot` (not used for training; ~24h `robots.txt` sync). **Live fetch:** `ChatGPT-User`. **Training:** `GPTBot` (independent). **Ads:** `OAI-AdsBot`. | **No** (raw initial HTML only; CSR SPAs are invisible) | Allow `OAI-SearchBot` while optionally blocking `GPTBot`. Whitelist OpenAI published IP JSONs in WAF/CDN. | Wikipedia/Wikidata entity record (5+ properties), Bing index + IndexNow, comprehensive guides (1,500–2,500w), explicit definition blocks, verified stats, Reddit & press mentions. Track clicks via `utm_source=chatgpt.com` `[Standard]`. |
| **5. Claude Web Search** (Anthropic) | Anthropic web index (`Claude-SearchBot`) + live user retrieval (`Claude-User`) | **Search:** `Claude-SearchBot`. **Live fetch:** `Claude-User`. **Training:** `ClaudeBot` (all 3 independently honor `robots.txt` + `Crawl-delay`; IPs at `claude.com/crawling/bots.json`). | **No** (raw initial HTML only) | Granular `robots.txt` per token: optionally disallow `ClaudeBot` while allowing `Claude-SearchBot` and `Claude-User`. | Primary-source technical rigor, explicit caveats/scope boundaries, clean semantic HTML (`<main>`, `<article>`, `<table>`, `<dl>`, `<code>`), minimal modal/cookie-wall DOM bloat before body copy, `/llms.txt` + Markdown mirrors for dev/API docs |
| **6. Perplexity AI** | Perplexity search index (`PerplexityBot`) + multi-source live RAG + user-triggered fetches (`Perplexity-User`) | **Search:** `PerplexityBot` (not used for foundation training; honors `robots.txt`; IPs at `perplexity.ai/perplexitybot.json`). **Live fetch:** `Perplexity-User` (generally **ignores** `robots.txt`; IPs at `perplexity.ai/perplexity-user.json`). | **No** (raw initial HTML only; fast SSR/TTFB required) | `PerplexityBot` respects `robots.txt`. Blocking `Perplexity-User` requires auth/WAF rather than `robots.txt`. | Authentic recent (`<12 mo`) Reddit/HN/GitHub/review corroboration, visible publish/update dates, original benchmarks/datasets, dense single-claim quotable blocks (cites 5–15+ URLs per answer) |
| **7. Microsoft Bing & Copilot** | Live **Bing Search Index** (`bingbot`) grounded via Microsoft Prometheus (no separate Copilot bot) | `bingbot` + **IndexNow** push protocol (often 15–60 min recrawl on create/update/delete) | **Partial/Yes** (SSR/SSG strongly preferred) | **`NOARCHIVE` completely excludes pages from Bing Chat / Copilot answers and links.** `NOCACHE` restricts Copilot to URL, title, and snippet only (excludes full body). Decoupled controls (transitioning legacy `NOCACHE`/`NOARCHIVE` AI semantics): IETF `__usage_ai-training` / `<meta name="Bingbot" content="ai-training:disallow">` and `ai-grounding:allow\|disallow\|disallowextended`. | IndexNow automation, Bing Webmaster Tools (`msvalidate.01`, sitemaps, **AI Performance / Grounding** reports), LinkedIn + GitHub footprint, Bing Places, clear literal keywords in `<title>`/`H1`, sub-2s load |

### 2.2 Critical Cross-Surface Myth Corrections `[Standard]`

- **`Google-Extended` ≠ AI Overviews:** Blocking `Google-Extended` opts out of Gemini training and standalone Gemini Apps/Vertex grounding; it does **not** remove pages from Google Search, AI Overviews, or AI Mode. To opt out of AI Overviews/AI Mode without `nosnippet`, use **Google Search Console → Settings → `Search generative AI`** (`Exclude`).
- **No Special "AI Schema" Exists:** Google Search Central confirms no special AI markup or file is required for AI Overviews/AI Mode. Standard SSR HTML + accurate Schema.org matching visible page content governs eligibility.
- **`llms.txt` Is NOT a Search Ranking Factor:** Google explicitly ignores `llms.txt` for crawling and ranking. Deploy it for **developer/API docs and AI coding agents**, never as a substitute for SSR HTML, sitemaps, or structured data.
- **Accidental `nosnippet` / `NOARCHIVE` / `NOCACHE` Exclusion Trap:** Legacy `<meta name="robots" content="nosnippet">` strips Google AI Overviews citations; **`NOARCHIVE` completely removes pages from Microsoft Copilot answers/links**; **`NOCACHE` strips full-text Copilot grounding**. Use modern decoupled signals (`__usage_ai-training`, `ai-training:disallow`, `GPTBot`, `ClaudeBot`, `Google-Extended`) when opting out of training without killing citations.

---

## 3. Pillar 1 — Technical Web SEO, AI Crawler Governance, Rendering & Core Web Vitals *(Weight: 20%)*

Technical health is the gating layer for all 7 surfaces. Verify empirically against live HTTP responses, raw HTML, rendered Chromium DOM, and edge logs.

### 3.1 HTTP Status Codes, Redirects & Soft-404 Hygiene `[Standard]`

| Code | Correct Role | Fatal Trap |
|---|---|---|
| `200 OK` | Canonical, indexable pages with real primary content | **Soft-404:** returning `200` on missing/empty pages wastes crawl budget and feeds error shells into AI RAG chunks |
| `301` / `308` | Permanent URL moves (consolidates equity & entity signals) | Using `302` permanently splits canonical signals |
| `302` / `307` | Strictly temporary redirects (short tests/maintenance) | Long-lived `302`s delay or prevent canonical consolidation |
| `404` / `410` | Missing (`404`) or permanently removed (`410` accelerates de-indexing) | Mass-redirecting unrelated 404s to `/` is treated as soft-404 |
| `429` / `503` | Temporary backpressure/maintenance (include `Retry-After`) | Sustained `5xx`/`429` throttles crawl rate and triggers de-indexing |

- **Redirect Hop Budget:** **`≤ 1` hop** (`A → B` only). Collapse `http→https`, `apex↔www`, case normalization, and trailing slash into one edge redirect. Zero redirect loops; zero internal links pointing to `3xx`/`4xx`/`5xx`.
- **Soft-404 Probe:** Request `https://<domain>/__nonexistent-probe-9f8e7d` — MUST return `404` or `410`, never `200` or `301 → /`.

### 3.2 Canonicalization, Pagination, Parameters, Sitemaps, IndexNow & `hreflang` `[Standard]`

- **Canonicals:** Every indexable `200 OK` page emits exactly one **absolute, self-referencing** `<link rel="canonical" href="https://...">` agreeing 100% with HTTP `Link:` header, XML sitemap `<loc>`, and internal `<a href>` links. Zero duplicate/conflicting canonicals; never canonicalize to `3xx`/`4xx`/`5xx`/`noindex`.
- **Pagination:** Every paginated URL (`/blog?page=2`, `/category/page/2`) MUST carry a **self-referencing canonical** and remain `index, follow`. **Never canonicalize page 2+ to page 1** (causes deeper items to drop from discovery).
- **URL Parameters (GSC URL Parameters tool was deprecated in 2022):**
  - Tracking/sorting params (`utm_*`, `gclid`, `fbclid`, `sort`): canonicalize to the clean base URL.
  - Combinatorial faceted filters: prevent infinite crawl traps via `robots.txt` or `noindex, follow` on non-canonical facet permutations.
  - Internal site search (`/search?q=*`): mark `noindex, follow` (or `Disallow: /search` if crawl budget is constrained).
- **XML Sitemaps:** Max **50,000 URLs** and **≤ 50 MB uncompressed** per file (use `<sitemapindex>` above limits). Include **only `200 OK`, indexable, canonical URLs**. Update `<lastmod>` (W3C ISO-8601) **strictly on meaningful content edits** (mass-bumping on every build makes Google ignore `<lastmod>` sitewide). Omit `<priority>` and `<changefreq>`. Declare in `robots.txt` (`Sitemap: https://...`) and register in GSC + Bing WMT.
- **IndexNow (Bing, Yandex, Copilot & Downstream AI Feeds):**
  - Host an 8–128 char `[a-zA-Z0-9-]` key at `https://<host>/<key>.txt` containing only the key string.
  - Push on publish, substantive update, or `404`/`410` delete via `POST https://api.indexnow.org/indexnow` (`{"host":"example.com","key":"<key>","urlList":[...]}` — up to **10,000 URLs**; expect `200` or `202`).
- **Multilingual `hreflang`:**
  - **Strict bidirectional reciprocity** (`A ↔ B`) plus **self-referencing `hreflang`** and **`x-default`** fallback on every page.
  - Valid ISO 639-1 language + optional ISO 3166-1 Alpha-2 region (`en-GB`, never `uk` for United Kingdom — `uk` is Ukrainian!).
  - Every `hreflang` target must be `200 OK` and **self-canonicalized** (never cross-canonicalize `en-GB` to `en-US`). Use one delivery channel (HTML `<link>`, HTTP `Link:` for PDFs, or XML Sitemap `<xhtml:link>` for `>10` locales).
  - **GeoIP Auto-Redirect Trap:** Never force-redirect visitors by IP/GeoIP across regional URLs — Googlebot, OAI-SearchBot, and Claude-SearchBot crawl primarily from US IPs and get trapped on the US locale, blocking indexation of non-US pages. Use non-blocking locale banners instead.

### 3.3 Complete AI & Search Crawler Governance (`robots.txt` + AIPREF + HTTP Headers)

#### Crawler Registry `[Standard]`

| Bot Token | Operator | Purpose | `robots.txt` Compliance | Blocking Consequence |
|---|---|---|---|---|
| `Googlebot` | Google | Search + AI Overviews / AI Mode | Honors RFC 9309 | De-indexes site from Google Search & AIO |
| `Google-Extended` | Google | Gemini training + Gemini Apps/Vertex grounding *(control token, not UA)* | Honors RFC 9309 | Opts out of Gemini training & Gemini Apps grounding; **zero impact** on Google Search/AIO |
| `bingbot` | Microsoft | Bing Search + Microsoft Copilot | Honors RFC 9309 | Removes site from Bing, Copilot & Bing-fed indexes |
| `OAI-SearchBot` | OpenAI | ChatGPT Search index & citations *(not training)* | Honors RFC 9309 (~24h) | Removes site from ChatGPT Search answers |
| `GPTBot` | OpenAI | Foundation model training | Honors RFC 9309 | Opts out of OpenAI training; does **not** block `OAI-SearchBot` |
| `ChatGPT-User` | OpenAI | User-triggered live page fetch | User-initiated; may not always apply | Live user/Custom GPT fetches |
| `Claude-SearchBot` | Anthropic | Claude Web Search indexing | Honors RFC 9309 + `Crawl-delay` | Removes site from Claude Search index |
| `ClaudeBot` | Anthropic | Claude model training *(legacy: `anthropic-ai`)* | Honors RFC 9309 + `Crawl-delay` | Opts out of Anthropic training |
| `Claude-User` | Anthropic | User-triggered live fetch | **Honors RFC 9309** (per Anthropic docs) | Blocks live Claude user lookups |
| `PerplexityBot` | Perplexity | Perplexity search & citations *(not training)* | Honors RFC 9309 (~24h) | Removes site from Perplexity citations |
| `Perplexity-User` | Perplexity | Live on-demand user fetch | **Generally ignores `robots.txt`** | Protect private/paywalled routes via auth/WAF |
| `Applebot` / `Applebot-Extended` | Apple | Siri/Spotlight Search vs Apple Intelligence training token | Honors RFC 9309 | `Applebot-Extended` opts out of AI training only |
| `Meta-ExternalAgent` | Meta | Meta AI / Llama training & indexing *(distinct from `Meta-ExternalFetcher`)* | Honors RFC 9309 | Opts out of Meta AI indexing/training |
| `Amazonbot` | Amazon | Alexa & Amazon AI *(live: `Amzn-User`)* | Honors RFC 9309 (30d cache) | Removes from Alexa/Amazon AI answers |
| `Bytespider` / `CCBot` / `Coherebot` (`Cohere-ai`) | ByteDance / Common Crawl / Cohere | Training / open archive crawlers | Honors RFC 9309 | Opts out of third-party training corpora; zero live-search loss |

#### RFC 9309-Safe Copy-Paste `robots.txt` Templates

> **CRITICAL RFC 9309 §2.2.1 RULE:** Crawlers match ONLY their **most specific** `User-agent` group and **do NOT inherit `Disallow:` paths from `User-agent: *`**. Always either let allowed bots fall through to `User-agent: *` OR repeat every private `Disallow:` path inside every explicit `Allow` group!

**Option A — Allow AI Search Citations + Block Model Training (Recommended Balanced Publisher Posture):**
```text
# Policy: Allow Search & AI Citations; Opt Out of Foundation Model Training
# All Search & AI Citation bots (Googlebot, bingbot, OAI-SearchBot, ChatGPT-User,
# Claude-SearchBot, Claude-User, PerplexityBot, Applebot, Amazonbot) inherit User-agent: *
# so private paths are NEVER accidentally exposed under RFC 9309!
User-agent: *
# Cloudflare Content-Signal (advisory; note: non-RFC-9309 line may trigger harmless validator/GSC warnings)
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /
Disallow: /admin/
Disallow: /api/private/

# IETF AIPREF Standardized Training Opt-Out Signal (draft-kelley-aipref-training-preference-signal)
User-agent: __usage_ai-training
Disallow: /

# Explicit ALLOW group (optional; MUST repeat every private Disallow path to satisfy RFC 9309!)
User-agent: Googlebot
User-agent: bingbot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: PerplexityBot
User-agent: Applebot
User-agent: Amazonbot
Allow: /
Disallow: /admin/
Disallow: /api/private/

# DISALLOW: Foundation Model Training Crawlers & Control Tokens
# Note: Disallowing Google-Extended also opts out of standalone Gemini Apps / Vertex grounding.
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: anthropic-ai
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: Meta-ExternalAgent
User-agent: Bytespider
User-agent: CCBot
User-agent: Cohere-ai
User-agent: Coherebot
Disallow: /

Sitemap: https://example.com/sitemap.xml
```

**Option B — Maximum AI Visibility (Allow Both Citations & Model Training):**
```text
# Policy: Maximum Search, AI Citation & Model Training Visibility
User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=yes
Allow: /
Disallow: /admin/
Disallow: /api/private/

# Optional bandwidth guard for high-volume scrapers (remove if targeting CN/APAC)
User-agent: Bytespider
Disallow: /

Sitemap: https://example.com/sitemap.xml
```

> **Governance Caveats:**
> - **Subdomain Scope `[Standard]`:** Replicate `robots.txt` on every host (`www.`, `docs.`, `blog.`).
> - **`robots.txt` vs `noindex` `[Standard]`:** Never block a URL in `robots.txt` if you want it de-indexed via `<meta name="robots" content="noindex">` — crawlers must fetch the page to observe `noindex`.
> - **Cloudflare Managed `robots.txt` `[Standard]`:** Inspect live `/robots.txt` for `# BEGIN Cloudflare Managed content` — Cloudflare can silently prepend training-bot blocks at the edge.
> - **AIPREF & `Content-Signal` `[Draft / Advisory]`:** Both IETF AIPREF (`__usage_ai-training`) and Cloudflare `Content-Signal` (`search`, `ai-input`, `ai-train`) are advisory preference signals; note that non-RFC-9309 `Content-Signal:` lines may emit harmless syntax warnings in legacy validators/GSC. Always pair with explicit `User-agent` rules (and HTTP auth/WAF for private routes).
> - **Never IP-block Anthropic ranges** (shared cloud infrastructure prevents reading opt-outs).

### 3.4 Rendering & JavaScript SEO — The Googlebot vs AI Crawler Divide `[Standard]`

| Crawler Class | JS Execution | Failure Mode on Client-Side SPAs (CSR) |
|---|---|---|
| **Googlebot** | Two-wave: raw HTML first, then deferred Chromium WRS (stateless, no clicks/scrolls, strict timeout) | Hours-to-weeks indexing lag, crawl budget waste, dropped API calls |
| **Non-Google AI Bots** (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `GPTBot`, `ClaudeBot`, `ChatGPT-User`) | **Do NOT reliably execute client-side JavaScript** | **100% blind** to `<div id="root"></div>` SPAs: zero text, zero links, zero schema, zero citations |

**Mandatory Raw-HTML Payload Contract:** With JavaScript disabled, the initial `200 OK` HTML MUST contain: (1) full `<h1>`–`<h3>`, copy, tables, pricing, FAQs, and dates; (2) complete `<head>` metadata (`<title>`, `description`, `canonical`, `hreflang`, `robots`); (3) complete `<script type="application/ld+json">` `@graph`; and (4) crawlable `<a href="...">` navigation and internal links.

- **Approved Stacks:** **SSG** (docs, blogs, marketing), **ISR / Edge-Cached SSR** (e-commerce, SaaS, directories), **SSR** (dynamic routes). Note: Google officially **deprecated dynamic rendering** (serving prerendered HTML strictly to bots) as a permanent architecture—serve identical SSR/SSG HTML to both bots and humans to avoid cloaking risk.
- **Critical Hydration Traps to Prevent:**
  1. **Next.js / React Streaming `<Suspense>` `$RC(...)` Trap:** Streaming SSR outputs loading skeletons inside `<main>` and places real content inside `<div hidden id="S:0">` swapped via inline `$RC` JS — non-JS AI parsers see only the spinner! Resolve critical SEO content and `generateMetadata()` before initial flush; restrict `<Suspense>` to secondary/personalized widgets.
  2. **Click-Fetched Tabs/Accordions:** Render FAQ/tab text in initial HTML (`<details><summary>` or CSS toggles), never lazy-fetched on click.
  3. **JS-Only Navigation & Hash Routing:** Replace `<div onClick>` navigation with `<a href>` and replace `/#/routes` with History API `200 OK` SSR paths.
- **Pass Criterion:** Raw initial HTML visible word count **`≥ 90%`** of rendered Chromium DOM word count, with **100% parity** on `<title>`, `canonical`, `<h1>`, and JSON-LD `@type` entities (`< 50%` or missing `<h1>` = **CRITICAL FAIL**).

### 3.5 Core Web Vitals (2026 CrUX p75 Thresholds) & Performance Engineering `[Standard]`

Evaluated from real-user **CrUX 75th-percentile field data separately for Mobile and Desktop** (Lighthouse lab scores diagnose bottlenecks; CrUX determines page experience).

| Metric | Type | Good (p75) | Needs Improvement | Poor | Top Root-Cause Engineering Fixes |
|---|---|---|---|---|---|
| **LCP** | Core Web Vital | **`≤ 2.5 s`** | `2.5–4.0 s` | `> 4.0 s` | Never lazy-load LCP hero; add `fetchpriority="high"` + raw HTML `<img src>` or `<link rel="preload" as="image">`; serve AVIF/WebP via `srcset`; inline `<14 KB` critical CSS; `defer` head scripts |
| **INP** | Core Web Vital *(replaced FID)* | **`≤ 200 ms`** | `200–500 ms` | `> 500 ms` | Yield Long Tasks (`>50 ms`) via `scheduler.yield()`; cap compressed JS `<200 KB` (code-split, RSC/Islands, facade embeds for YouTube/chat); keep DOM `<1,500` nodes; apply `content-visibility: auto`; eliminate forced synchronous layouts inside handlers |
| **CLS** | Core Web Vital | **`≤ 0.1`** | `0.1–0.25` | `> 0.25` | Explicit `width`/`height` (or `aspect-ratio`) on all media/iframes; reserve `min-height` for ads/banners/cookie bars; `font-display: swap`/`optional` with metric-matched fallback (`size-adjust`); animate `transform`/`opacity` only |
| **TTFB** | Diagnostic | **`≤ 800 ms`** *(edge target `≤ 200 ms`)* | `800–1800 ms` | `> 1800 ms` | Zero pre-document redirects; CDN edge caching (`s-maxage`, `stale-while-revalidate`); HTTP/2+HTTP/3, TLS 1.3, Brotli; eliminate SSR N+1 queries; `103 Early Hints` |

### 3.6 Site Architecture, Semantic HTML5, Mobile-First, Security & WAF Bot Traps `[Standard]`

- **Architecture:** Core pages `≤ 3` clicks from `/`; zero orphan indexable URLs; lowercase hyphenated URLs (`< 100` chars); descriptive `<a href>` anchor text (never `nofollow` internal links); HTML breadcrumbs + `BreadcrumbList` JSON-LD.
- **Semantic HTML5:** Exactly one `<main>`, standalone content in `<article>`/`<section>`, chrome in `<header>`/`<nav>`/`<aside>`/`<footer>`, single `<h1>`, strict `<h2>→<h3>→<h4>`, machine-readable `<time datetime="YYYY-MM-DD">`, semantic `<table>` (`<thead>`/`<th scope>`), `<dl>/<dt>/<dd>` definitions.
- **100% Mobile-First Indexing (Mandatory since July 2024):** `<meta name="viewport" content="width=device-width, initial-scale=1">`, 100% content/link/schema parity on mobile, zero horizontal overflow at `390×844`, base font `≥ 16px`, WCAG AA contrast (`≥ 4.5:1`), tap targets `≥ 44×44 px`, no intrusive initial interstitials.
- **HTTPS & Security Headers:** Sitewide TLS 1.2/1.3 (zero mixed content) + `Strict-Transport-Security` (`max-age=31536000; includeSubDomains; preload`), `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN|DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
- **WAF / Cloudflare Silent AI-Bot 403 Trap (CRITICAL):**
  - Sites frequently allow `OAI-SearchBot`, `Claude-SearchBot`, and `PerplexityBot` in `robots.txt` while CDN/WAF rules silently return `403`, `429`, or Turnstile JS challenges (which headless AI bots cannot solve).
  - **Cloudflare Free Plan Trap:** WAF Custom "Skip" rules **cannot** bypass Free-plan **Bot Fight Mode** — if Security Events shows Bot Fight Mode blocking verified AI search bots, disable Free-plan Bot Fight Mode and use custom rate-limiting/WAF rules (or upgrade to Pro/Business Super Bot Fight Mode with *Verified Bots = Allow*).
  - **Cloudflare AI Crawl Control:** Explicitly allow **AI Search** & **User Fetchers**; control **AI Training** separately.
  - **Never write naive UA-only allow rules** (spoofable): constrain WAF exceptions to verified-bot status or official provider CIDR JSON feeds (`openai.com/searchbot.json`, `perplexity.ai/perplexitybot.json`, `claude.com/crawling/bots.json`, `developers.google.com/search/apis/ipranges/googlebot.json`, `bing.com/toolbox/bingbot.json`).

---

## 4. Pillar 2 — AI Citability Engineering, Query Fan-Out & `llms.txt` *(Weight: 20%)*

### 4.1 Five-Dimension Passage Citability Rubric `[Heuristic]`

Segment primary content (`<main>`/`<article>`) at `H2`/`H3` boundaries and score each substantive block `0–100`:

```text
Block_Citability = (Answer_Quality × 0.30) + (Self_Containment × 0.25) + (Structural_Readability × 0.20) + (Statistical_Density × 0.15) + (Uniqueness × 0.10)
```

| Dimension | Weight | Citation-Ready Standard (`≥ 70`) | Failure Pattern (`< 30`) |
|---|---|---|---|
| **Answer Block Quality** | 30% | Opens with a 1–2 sentence direct answer (`"X is..."` / quantified verdict); first **40–60 words** stand alone verbatim | Throat-clearing narrative intro; answer buried mid-page |
| **Self-Containment** | 25% | Explicitly names the entity; zero dangling opening pronouns (`"It"`, `"This"`, `"They"`); makes sense if extracted as an isolated RAG chunk | Context-bound sentences starting with `"However, as noted above..."` |
| **Structural Readability** | 20% | Valid `H1>H2>H3`, question-aligned headings, 2–4 sentence paragraphs, HTML `<table>` for 3+ comparisons, `<ol>`/`<ul>`, bolded key terms | Unstructured walls of text (`>150` words/para) |
| **Statistical Density** | 15% | `≥ 3–5` exact, dated, sourced metrics per 500 words (%, $, counts, `n=`, timeframes, named source) | Vague quantifiers (`"many"`, `"significant"`, `"experts say"`) |
| **Uniqueness / Original Data** | 10% | First-party benchmarks, proprietary datasets, original worked examples, or explicit methodology | Commodity restatement of consensus SERP articles |

- **Target Chunk Architecture:** Aim for **134–167 words** per standalone answer section (empirical RAG extraction sweet spot) led by a **40–60 word Answer-First lead**.
- **Classification Thresholds:** `≥ 70` Citation-Ready · `30–69` Rewrite Candidate · `< 30` Citation-Unlikely. Report Page Mean, Top-5 Block Mean, and `% of blocks ≥ 70`.

**Before vs After Example (Score `13/100` → `88/100`):**
- *Before (Citation-Unlikely):* *"If you've ever wondered why some websites load faster, there's an amazing technology many experts agree changed web performance. In this section we'll look at why it matters."*
- *After (Citation-Ready, 40–60w lead + sourced facts):* ***"Content Delivery Networks (CDNs)*** *are distributed edge proxy networks that cache and serve web assets from Points of Presence (PoPs) closest to each user, cutting median Time to First Byte (TTFB) by 50–70% and origin bandwidth by up to 80%. According to W3Techs (2025), Cloudflare serves roughly 20% of websites globally alongside CloudFront, Fastly, and Akamai..."*

### 4.2 The 8-Facet Query Fan-Out Hub + Spoke Architecture `[Standard Mechanics / Heuristic Structure]`

Google AI Overviews/AI Mode, ChatGPT Search, Claude Search, and Perplexity decompose complex prompts into concurrent background sub-queries (*query fan-out*). Map every core topic across all 8 facets—assigning summary coverage to the **Hub** and deep coverage to dedicated **Spokes** so one domain wins multiple citation slots without classic keyword cannibalization:

| Fan-Out Facet | Example Sub-Queries | Primary Target | Required Extractable Format |
|---|---|---|---|
| **1. Definition & Mechanics** | `"What is X"`, `"How does X work"` | **Hub** | `**[Term]** is...` lead + 40–60w answer + diagram/list |
| **2. Comparisons & Alternatives** | `"X vs Y"`, `"best X alternatives"` | **Spoke** (`/compare/...`) | Semantic HTML `<table>` with objective trade-offs & "Best for" |
| **3. Implementation & How-To** | `"how to configure X"`, `"X migration"` | **Spoke** (`/guides/...`) | Numbered `<ol>` steps, code/config, verification check |
| **4. Specs, Pricing & Limits** | `"X cost"`, `"X limits"` | **Spoke** (`/pricing`, `/specs`) | Plain-text HTML pricing/spec `<table>` (never image-only) |
| **5. Troubleshooting & Edge Cases** | `"X errors"`, `"when NOT to use X"` | **Spoke** (`/docs/troubleshooting`) | Symptom → Root Cause → Exact Fix table / H3 Q&As |
| **6. Evidence & Benchmarks** | `"X benchmarks"`, `"X ROI stats"` | **Spoke** (`/research/...`) | Original dataset (`n=`, date, method) + HTML table |
| **7. Persona / Vertical Fit** | `"X for enterprise / healthcare / SMB"` | **Spoke** (`/solutions/...`) | Segment constraints, compliance, matching case study |
| **8. Recency & Compliance** | `"X 2026 changes"`, `"X SOC2/GDPR"` | **Hub changelog / Spoke** | Visible `<time datetime>` + versioned change table |

### 4.3 `llms.txt` & `llms-full.txt` Specification `[Draft / Advisory]`

Place at `https://example.com/llms.txt` (`200 OK`, `Content-Type: text/markdown; charset=utf-8`). High ROI for **developer docs, APIs, SDKs, technical SaaS, and open-source tools** consumed by AI coding agents; optional/informational for non-technical sites (explicitly ignored by Google Search).

```markdown
# Acme Analytics

> Enterprise search intelligence and structured data telemetry platform for engineering and SEO teams.

Key facts: Founded 2020; SOC 2 Type II certified; REST & GraphQL APIs; supports Web, Node.js, and Python SDKs.

## Core Documentation
- [Quickstart Guide](https://example.com/docs/quickstart.md): Install the SDK, authenticate API keys, and send your first schema telemetry event in 5 minutes.
- [API Reference](https://example.com/docs/api.md): Endpoints, authentication headers, rate limits, and JSON payload schemas for v4.

## Product & Pricing
- [Pricing Plans](https://example.com/pricing): Transparent Free ($0), Pro ($49/mo), and Business ($199/mo) tiers with retention limits.
- [Platform Benchmarks](https://example.com/research/2026-benchmarks): Empirical latency and crawlability benchmarks across 10,000 production sites.

## Optional
- [Release Changelog](https://example.com/changelog): Version history and breaking-change migration notes.
- [Security & Privacy](https://example.com/security): Encryption standards, sub-processors, and compliance certifications.
```

**Validation Rules:** Line 1 = single `# H1`; immediate `> Summary` (`<200` chars, zero hype); `10–30` absolute `https://` links formatted `- [Title](URL): Factual 10–30w description`; secondary links isolated under `## Optional`; optional `/llms-full.txt` concatenating core Markdown inline.

---

## 5. Pillar 3 — Classic On-Page SEO, Search Intent & Entity Alignment *(Weight: 15%)*

### 5.1 Intent-First Classification & Cannibalization Guard

Never target arbitrary keyword densities or publish competing URLs for near-synonym variants (**1 primary intent cluster = 1 canonical URL**). Inspect the live top-5 organic SERP & AI citation set before drafting:

| Search Intent | Query Modifiers | Mandatory Page Type & Above-the-Fold Element |
|---|---|---|
| **Informational** | `what is`, `how to`, `why`, `guide`, `formula` | Guide/Docs with **40–60w Direct Answer** right below `<h1>` |
| **Commercial Investigation** | `best`, `vs`, `alternatives`, `review`, `pricing` | Comparison/Roundup with **Summary Verdict Table** (picks, "Best for X", verified pricing + test date) |
| **Transactional** | `buy`, `demo`, `quote`, `hire`, `near me` | Product/Service/Pricing Landing Page with **Value Prop + CTA + Offer + Trust Proof** |
| **Navigational** | `[brand] login`, `[brand] docs`, `[brand] support` | Instant **Task Entry Point** & unambiguous brand identity |

*Format-Mismatch Rule:* If 4/5 top winners are comparison matrices and your draft is an essay, restructure to match dominant intent. If two existing URLs compete for identical intent, merge the weaker into the canonical winner with a `301` redirect.

### 5.2 Metadata, Heading Tree, Media & Linking Specifications `[Standard / Heuristic]`

- **`<title>` Tag:** **50–60 chars** (`≤ 580–600px`), front-load primary entity in first 30 chars + concrete value hook + optional `| Brand` if within limit. Unique sitewide.
- **Meta Description:** **140–155 chars** (core pitch in first 120 chars for mobile), CTR-focused outcome + proof, no unescaped `"` quotes. Unique sitewide.
- **URL Slug:** `3–5` lowercase ASCII hyphenated tokens (`≤ 60` chars), strip stop words, keep evergreen (never bake `/2026/` into evergreen slugs).
- **Heading Tree & Prose:** Strictly one `<h1>`; zero skipped heading levels; ~1 `<h2>`/`<h3>` per 200–300 words; paragraphs `2–4` sentences (`40–80` words, **max `150` words**); passive voice `< 15%`; Flesch Reading Ease `60–70` general / `45–60` technical B2B.
- **Coverage Floors (Not Bloat Targets):** Homepage `500+`w · Blog/Editorial `1,500+`w · Pillar Guide `2,000–5,000`w · Product `300–1,500`w · Service `500–2,000`w · About `300–1,000`w.
- **Image SEO (All 6 Mandatory):** (1) Descriptive hyphenated filename (`inp-waterfall-2026.avif`); (2) literal contextual `alt` (`≤ 125` chars; `alt=""` if decorative); (3) AVIF + WebP `<picture>` with `srcset`; (4) explicit `width` + `height` (`CLS = 0`); (5) `loading="eager" fetchpriority="high"` on LCP hero and `loading="lazy" decoding="async"` below the fold; (6) `<figure>` + `<figcaption>` citing units/date/source on charts & proof.
- **Linking:** `3–5+` contextual internal links per page (bidirectional Hub ↔ Spokes, descriptive anchors, zero orphans); inline primary-source outbound citations (`.gov`, `.edu`, RFCs, DOI/peer-reviewed, official docs — never blanket `nofollow` editorial sources; use `rel="sponsored"` for paid/affiliate and `rel="ugc"` for user links).

---

## 6. Pillar 4 — Content Quality, E-E-A-T, YMYL, Information Gain & Freshness *(Weight: 15%)*

### 6.1 E-E-A-T Engineering & YMYL Heightened Compliance Bar

Trustworthiness is the central foundation — weak trust invalidates strong experience or expertise.

| E-E-A-T Pillar | Concrete Verifiable Signals to Engineer |
|---|---|
| **Experience** | First-person execution logs (`"We tested across 12 clusters..."`), original measurements (hardware/versions/dates/`n=`), authentic annotated screenshots/photos (not stock), reproducible configs, candid failure modes & before/after deltas |
| **Expertise** | Named human author byline above the fold linking to `/authors/{slug}/` bio (credentials, career history, `Person` JSON-LD with `jobTitle`, `knowsAbout`, `alumniOf`, `sameAs`), named technical/clinical `reviewedBy` editor where appropriate, explicit `"How We Tested"` methodology |
| **Authoritativeness** | Detailed `/about/` page (ownership, team, history, physical HQ), cross-platform `sameAs` consistency (Wikidata/LinkedIn/Crunchbase/GitHub), tier-1 press/conference/standards proof, `20+` interconnected topical cluster pages |
| **Trustworthiness** | Sitewide HTTPS, verifiable contact/ownership info, accessible `/privacy-policy/`, `/terms-of-service/`, `/editorial-policy/` (sourcing, AI disclosure, corrections contact), visible `<time datetime>` `datePublished` + `dateModified` synced with JSON-LD, above-the-fold FTC affiliate/COI disclosures, verified third-party reviews |

**YMYL Mandatory Gate (Health/Medical, Finance/Tax, Legal/Civic, Safety/Critical Security):**
- Licensed/credentialed author **or** named `reviewedBy` (MD/RN/CPA/CFA/JD/CISSP) linked to verifiable credentials.
- Primary regulatory/peer-reviewed sourcing only (PubMed/DOI, `.gov`, FDA, CDC, SEC, IRS, NIST).
- Prominent plain-language informational scope disclaimer.
- **90–180 day** mandatory SME review SLA with visible review stamp. Any verifiable safety/factual error triggers the Critical YMYL compliance cap (§10.1).

### 6.2 Information Gain, Anti-AI-Slop Scrub, Freshness & Spam Policy Guardrails

- **Information Gain Mandate:** Every substantive page MUST include **`≥ 2` net-new assets** unavailable in generic SERP summaries: (1) original benchmarks/surveys, (2) proprietary comparison/decision matrices, (3) executable code/production configs/worked financial calculations, (4) contrarian edge cases & failure modes, or (5) branching decision trees.
- **8-Point AI-Slop Scrub:** Delete throat-clearing cliché openers (`"In today's fast-paced digital landscape"`, `"delve into"`, `"game-changer"`), replace vague adjectives with measured numbers/dates/versions, cut empty bullets repeating headings, replace excessive `"it depends"` hedging with explicit decision thresholds, inject practitioner judgment, and delete repetitive section-closing wrap-ups.
- **Fighting Supersession-Decay (Freshness SLAs):**
  - *Tier 1 (AI/SaaS pricing/APIs/YMYL/annual data):* review every **60–90 days** (`>12 mo` = stale).
  - *Tier 2 (Comparisons/tutorials/industry stats):* review every **3–6 months** (`>18 mo` = stale).
  - *Tier 3 (Evergreen fundamentals):* review every **12 months** (purge expired temporal phrasing).
  - **Never fake `dateModified`:** Update visible and JSON-LD `dateModified` **only** after substantive data/spec/section updates, accompanied by a compact visible **Changelog**.
  - **Decay Decision Tree:** Fixable decay → substantive refresh · Overlapping intent → merge + `301` redirect · Thin (`<300w`) zero-demand obsolete URL → `410 Gone` or `noindex, follow` + remove from sitemap.
- **Zero-Tolerance Google Spam Policy Compliance `[Standard]`:**
  - *No Scaled Content Abuse:* Programmatic/template pages MUST each render unique, verifiable per-entity data and pass quality gates (`≥ 70/100`).
  - *No Site Reputation Abuse (Parasite SEO):* Enforce genuine first-party editorial oversight and domain topicality; `noindex` unvetted third-party commercial sections.
  - *No Expired Domain Abuse, Cloaking, Hidden Text, or Fake Author Personas.*

---

## 7. Pillar 5 — Off-Site Brand Entity & Third-Party Citation Authority *(Weight: 15%)*

Knowledge graphs reconcile brands via canonical IDs (`[Standard]` Wikidata Q-IDs, `Organization.sameAs`, verified official handles, licensed Reddit/platform feeds), while third-party studies (`[Heuristic]`, e.g., Ahrefs Dec 2025) observe unlinked brand mentions correlating ~3× more strongly with AI citations than backlinks alone.

| Platform | Entity & AI Signal Role | Weight* | Strong Presence Benchmark |
|---|---|---|---|
| **Wikidata & Wikipedia** | Canonical Q-ID entity disambiguation & Knowledge Graph anchor | **20%** | Verified Wikidata item (`P856` website, `P571` inception, `P452` industry); Wikipedia article or citations earned strictly via independent `WP:RS` press (never self-edit — WP:COI) |
| **YouTube** | Indexed spoken transcripts, chapters & native Google Gemini/AIO integration | **20%** | Active official channel + 10–20+ third-party review/comparison/tutorial videos mentioning brand in title & transcript |
| **Reddit** | High-trust peer recommendations (`"best X for Y"`) across Perplexity, ChatGPT, Claude & AIO | **20%** | Recurring positive/neutral organic mentions across 3+ relevant subreddits within `<12` months; transparent official participation (zero astroturfing) |
| **Review Platforms** (G2, Capterra, Trustpilot, GBP) | Structured pros/cons, ratings & pricing retrieved for commercial prompts | **12%** | Claimed category directories, `≥ 4.2★`, high volume, fresh reviews (`<90d`), verified owner responses |
| **LinkedIn** | B2B company verification, employee graph & Bing/Copilot authority | **10%** | Complete company page matching canonical domain + executive thought leadership |
| **Press & Trade Media** | Independent corroboration (`WP:RS`) & recency signals | **8%** | Authoritative vertical/tier-1 press within last 6 months using canonical brand name |
| **GitHub** | Open-source/developer adoption, README docs & dependency graph | **5%** *(15% Dev/OSS)* | Active org with verified domain, maintained repos/SDKs & third-party mentions |
| **Podcasts** | Indexed long-form transcript co-occurrence (founder + brand + category) | **5%** | SME appearances on niche shows with public full-text transcripts & show-note links |

*\*Reallocate GitHub's 5% to Review Platforms (17%) for non-technical B2C/Local; raise GitHub to 15% for DevTools/OSS (reducing YouTube/Review by 5% each).*

---

## 8. Pillar 6 — Schema.org `@graph` Engineering & Business-Type Playbooks *(Weight: 15%)*

### 8.1 Entity-Linked `@graph` Architecture & Strict Rules `[Standard]`

1. **One Unified Server-Rendered `@graph`:** Emit a single `<script type="application/ld+json">` block inside server-rendered `<head>` HTML using stable, canonical absolute HTTPS `@id` URIs (`#organization`, `#logo`, `#website`, `#localbusiness`, `#webpage`, `#primaryimage`, `#breadcrumb`, `#author`, `#article`, `#software`, `#product`, `#offer`, `#faq`). Reference existing nodes via stubs (`{"@id": "https://example.com/#organization"}`). Disable conflicting CMS plugin schema emitters and migrate legacy Microdata/RDFa into the `@graph`.
2. **1:1 Visible-Content Parity (Spam Policy Gate):** Every price, stock status, shipping/return policy, author, date, rating, review, and FAQ in JSON-LD **MUST visibly appear on the rendered page**.
3. **Paywalled Content Markup (`isAccessibleForFree`):** On subscription/paywalled editorial articles, declare `"isAccessibleForFree": false` and `"hasPart": {"@type": "WebPageElement", "isAccessibleForFree": false, "cssSelector": ".paywall"}` wrapping the gated selector so Googlebot differentiates legitimate paywalls from cloaking.
4. **XSS Serialization Safety:** Escape `<` as `\u003c` inside JSON-LD output (`json.dumps(..., ensure_ascii=False).replace("<", "\\u003c")`) so embedded strings cannot prematurely close `</script>`.

### 8.2 2026 Active vs Retired Google Rich Result Matrix `[Standard]`

Never promise retired Google SERP features; distinguish Google Rich Results from GEO entity/semantic utility:

| Status (2026) | Schema Types | Exact Rules & Nuances |
|---|---|---|
| **Active Google Rich Results** | `Organization`, `WebSite` *(Site Names on domain/subdomain homepage)*, `Article` / `NewsArticle` / `BlogPosting`, `ProfilePage` + `Person`, `Product` / `ProductGroup` + `Offer` (`shippingDetails`, `hasMerchantReturnPolicy`), `LocalBusiness` *(specific subtype)*, `SoftwareApplication`, `BreadcrumbList`, `VideoObject` *(raw media `contentUrl` + video must be main content of watch page for video thumbnails)*, `DiscussionForumPosting`, `QAPage` *(user-contributed answers only)*, `Event`, `Recipe`, `JobPosting`, `Dataset`, `Course list` (`ItemList`), `isAccessibleForFree` + `hasPart` *(paywalls)* | **Self-serving review ban strictly enforced:** Google suppresses review stars on `LocalBusiness` and `Organization` on the business's own domain. Restrict `AggregateRating`/`Review` to eligible types (`Product`, `SoftwareApplication`, `Recipe`, etc.) backed by genuine visible on-page reviews. |
| **Beta / Narrow-Scope** | **`SpeakableSpecification`** (`speakable`) | **Beta — US English `NewsArticle` only** for Google Assistant TTS. Do not promise SERP impact on generic SaaS/blog articles. |
| **Retired from Google SERP Rich Results (Zero Penalty)** | **`FAQPage`** *(fully retired from Google SERP rich results May 2026)* · **`HowTo`** *(2023)* · **`WebSite` + `SearchAction`** *(Sitelinks Search Box retired Nov 2024; keep `WebSite` for Site Names)* · **Mid-2025 Batch** (`Book Actions`, `Course Info`, `ClaimReview`, `Estimated Salary` / `Occupation`, `Learning Video`, `SpecialAnnouncement`, `Vehicle Listing`) · **`Quiz` / Practice Problems** *(Jan 2026)* | **GEO Action:** Keep/add **`FAQPage`** selectively on high-intent pages with visible Q&As purely for **AI Q&A extraction** (never promise Google SERP accordions). Remove obsolete `SpecialAnnouncement` and `HowTo` bloat. |

### 8.3 Production Copy-Paste JSON-LD `@graph` Templates (Strictly Valid JSON)

Replace all `example.com` domains, entity facts, Wikidata Q-IDs (verify via §9.3), `sameAs` URLs (remove any nonexistent profile — zero dead links), ISO-8601 dates, and numeric prices with live visible page data before deploying.

#### Template A: Brand + Website + Article + Author (`Organization` + `WebSite` + `WebPage` + `BreadcrumbList` + `Person` + `Article`)

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://example.com/#organization",
      "name": "Acme Analytics",
      "alternateName": "Acme",
      "url": "https://example.com/",
      "logo": {
        "@type": "ImageObject",
        "@id": "https://example.com/#logo",
        "url": "https://example.com/assets/logo.png",
        "contentUrl": "https://example.com/assets/logo.png",
        "width": 600,
        "height": 60,
        "caption": "Acme Analytics"
      },
      "image": { "@id": "https://example.com/#logo" },
      "description": "Enterprise search intelligence and structured data engineering platform.",
      "foundingDate": "2020-01-15",
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": "+1-415-555-0199",
        "contactType": "customer support",
        "email": "support@example.com",
        "availableLanguage": ["English"]
      },
      "sameAs": [
        "https://en.wikipedia.org/wiki/Acme_Analytics",
        "https://www.wikidata.org/wiki/Q100000000",
        "https://www.linkedin.com/company/acme-analytics",
        "https://www.youtube.com/@acmeanalytics",
        "https://github.com/acme-analytics"
      ],
      "knowsAbout": [
        {
          "@type": "Thing",
          "name": "Search Engine Optimization",
          "sameAs": "https://www.wikidata.org/wiki/Q180711"
        },
        {
          "@type": "Thing",
          "name": "JSON-LD",
          "sameAs": "https://www.wikidata.org/wiki/Q5473950"
        },
        "Generative Engine Optimization"
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://example.com/#website",
      "url": "https://example.com/",
      "name": "Acme Analytics",
      "inLanguage": "en-US",
      "publisher": { "@id": "https://example.com/#organization" }
    },
    {
      "@type": "ImageObject",
      "@id": "https://example.com/blog/entity-linked-json-ld/#primaryimage",
      "url": "https://example.com/images/entity-linked-json-ld.jpg",
      "contentUrl": "https://example.com/images/entity-linked-json-ld.jpg",
      "width": 1200,
      "height": 675,
      "caption": "Entity-linked Schema.org JSON-LD graph architecture"
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://example.com/blog/entity-linked-json-ld/#breadcrumb",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://example.com/" },
        { "@type": "ListItem", "position": 2, "name": "Blog", "item": "https://example.com/blog/" },
        { "@type": "ListItem", "position": 3, "name": "Entity-Linked JSON-LD Guide", "item": "https://example.com/blog/entity-linked-json-ld/" }
      ]
    },
    {
      "@type": "WebPage",
      "@id": "https://example.com/blog/entity-linked-json-ld/#webpage",
      "url": "https://example.com/blog/entity-linked-json-ld/",
      "name": "Entity-Linked JSON-LD Architecture Guide | Acme Analytics",
      "description": "How to build a single Schema.org @graph with stable @id URIs for Google Search and AI citations.",
      "inLanguage": "en-US",
      "isPartOf": { "@id": "https://example.com/#website" },
      "primaryImageOfPage": { "@id": "https://example.com/blog/entity-linked-json-ld/#primaryimage" },
      "breadcrumb": { "@id": "https://example.com/blog/entity-linked-json-ld/#breadcrumb" },
      "datePublished": "2026-03-10T09:00:00Z",
      "dateModified": "2026-09-22T14:30:00Z"
    },
    {
      "@type": "Person",
      "@id": "https://example.com/authors/elena-rostova/#author",
      "name": "Elena Rostova",
      "url": "https://example.com/authors/elena-rostova/",
      "jobTitle": "Principal Search Engineer",
      "worksFor": { "@id": "https://example.com/#organization" },
      "knowsAbout": [
        { "@type": "Thing", "name": "Semantic Web", "sameAs": "https://www.wikidata.org/wiki/Q54837" },
        "Technical SEO",
        "Generative Engine Optimization"
      ],
      "sameAs": [
        "https://www.linkedin.com/in/elena-rostova",
        "https://github.com/erostova",
        "https://orcid.org/0000-0002-1825-0097"
      ]
    },
    {
      "@type": "Article",
      "@id": "https://example.com/blog/entity-linked-json-ld/#article",
      "isPartOf": { "@id": "https://example.com/blog/entity-linked-json-ld/#webpage" },
      "mainEntityOfPage": { "@id": "https://example.com/blog/entity-linked-json-ld/#webpage" },
      "headline": "Entity-Linked JSON-LD Architecture Guide for Search and AI",
      "description": "How to build a single Schema.org @graph with stable @id URIs for Google Search and AI citations.",
      "image": { "@id": "https://example.com/blog/entity-linked-json-ld/#primaryimage" },
      "datePublished": "2026-03-10T09:00:00Z",
      "dateModified": "2026-09-22T14:30:00Z",
      "author": { "@id": "https://example.com/authors/elena-rostova/#author" },
      "publisher": { "@id": "https://example.com/#organization" },
      "wordCount": 2400,
      "inLanguage": "en-US",
      "isAccessibleForFree": true
    }
  ]
}
```
*(Verified Wikidata Q-IDs: `Q180711` = Search engine optimization, `Q5473950` = JSON-LD, `Q54837` = Semantic Web. Replace `Q100000000` with your real brand Wikidata Q-ID or omit it. On `/authors/{slug}/`, emit a `ProfilePage` node with `"mainEntity": {"@id": "...#author"}`.)*

#### Template B: SaaS / Software Product (`Organization` + `WebSite` + `WebPage` + `SoftwareApplication` + `AggregateOffer` + `FAQPage`)

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://example.com/#organization",
      "name": "Acme Cloud Inc.",
      "url": "https://example.com/",
      "logo": {
        "@type": "ImageObject",
        "@id": "https://example.com/#logo",
        "url": "https://example.com/assets/logo.png",
        "width": 600,
        "height": 60
      },
      "sameAs": [
        "https://www.linkedin.com/company/acme-cloud",
        "https://github.com/acme-cloud",
        "https://www.crunchbase.com/organization/acme-cloud"
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://example.com/#website",
      "url": "https://example.com/",
      "name": "Acme Cloud",
      "inLanguage": "en-US",
      "publisher": { "@id": "https://example.com/#organization" }
    },
    {
      "@type": "WebPage",
      "@id": "https://example.com/product/#webpage",
      "url": "https://example.com/product/",
      "name": "Acme Pulse SaaS Platform & Pricing | Acme Cloud",
      "inLanguage": "en-US",
      "isPartOf": { "@id": "https://example.com/#website" },
      "mainEntity": { "@id": "https://example.com/#software" },
      "hasPart": { "@id": "https://example.com/product/#faq" }
    },
    {
      "@type": "SoftwareApplication",
      "@id": "https://example.com/#software",
      "name": "Acme Pulse",
      "url": "https://example.com/product/",
      "description": "Real-time API observability, OpenTelemetry tracing, and SLA alerting platform.",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web, Windows, macOS, Linux",
      "softwareVersion": "4.2.0",
      "releaseNotes": "https://example.com/changelog/",
      "screenshot": "https://example.com/images/acme-pulse-dashboard.png",
      "featureList": [
        "Distributed OpenTelemetry tracing with sub-second search",
        "Automated anomaly alerting for Slack and PagerDuty",
        "SOC 2 Type II audit logs and SAML SSO"
      ],
      "author": { "@id": "https://example.com/#organization" },
      "publisher": { "@id": "https://example.com/#organization" },
      "offers": {
        "@type": "AggregateOffer",
        "lowPrice": 0,
        "highPrice": 199,
        "priceCurrency": "USD",
        "offerCount": 3,
        "offers": [
          {
            "@type": "Offer",
            "name": "Free",
            "price": 0,
            "priceCurrency": "USD",
            "availability": "https://schema.org/InStock",
            "priceSpecification": {
              "@type": "UnitPriceSpecification",
              "price": 0,
              "priceCurrency": "USD",
              "referenceQuantity": { "@type": "QuantitativeValue", "value": 1, "unitCode": "MON" }
            }
          },
          {
            "@type": "Offer",
            "name": "Pro",
            "price": 49,
            "priceCurrency": "USD",
            "priceValidUntil": "2027-12-31",
            "availability": "https://schema.org/InStock",
            "priceSpecification": {
              "@type": "UnitPriceSpecification",
              "price": 49,
              "priceCurrency": "USD",
              "referenceQuantity": { "@type": "QuantitativeValue", "value": 1, "unitCode": "MON" }
            }
          },
          {
            "@type": "Offer",
            "name": "Business",
            "price": 199,
            "priceCurrency": "USD",
            "priceValidUntil": "2027-12-31",
            "availability": "https://schema.org/InStock",
            "priceSpecification": {
              "@type": "UnitPriceSpecification",
              "price": 199,
              "priceCurrency": "USD",
              "referenceQuantity": { "@type": "QuantitativeValue", "value": 1, "unitCode": "MON" }
            }
          }
        ]
      },
      "sameAs": [
        "https://www.g2.com/products/acme-pulse",
        "https://www.capterra.com/p/1000000/acme-pulse",
        "https://github.com/acme-cloud/acme-pulse"
      ]
    },
    {
      "@type": "FAQPage",
      "@id": "https://example.com/product/#faq",
      "url": "https://example.com/product/",
      "isPartOf": { "@id": "https://example.com/product/#webpage" },
      "about": { "@id": "https://example.com/#software" },
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Does Acme Pulse support OpenTelemetry ingestion natively?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Yes. Acme Pulse ingests OpenTelemetry OTLP traces, metrics, and logs over gRPC and HTTP without proprietary agents."
          }
        }
      ]
    }
  ]
}
```
*(Add `aggregateRating` to `#software` ONLY when genuine, visible first-party user reviews and exact counts appear on the rendered page.)*

#### Template C: E-Commerce Product + Local Store (`Store` + `WebSite` + `WebPage` + `BreadcrumbList` + `Product` + `Offer` + `OfferShippingDetails` + `MerchantReturnPolicy`)

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Store",
      "@id": "https://example.com/#localbusiness",
      "name": "Acme Audio Flagship Store",
      "url": "https://example.com/",
      "image": "https://example.com/images/storefront.jpg",
      "telephone": "+1-415-555-0142",
      "priceRange": "$$",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "742 Market Street, Suite 200",
        "addressLocality": "San Francisco",
        "addressRegion": "CA",
        "postalCode": "94103",
        "addressCountry": "US"
      },
      "geo": { "@type": "GeoCoordinates", "latitude": 37.7879, "longitude": -122.4044 },
      "hasMap": "https://www.google.com/maps/place/Acme+Audio+Flagship+Store",
      "openingHoursSpecification": [
        {
          "@type": "OpeningHoursSpecification",
          "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
          "opens": "09:00",
          "closes": "18:00"
        }
      ],
      "sameAs": [
        "https://www.yelp.com/biz/acme-audio-san-francisco",
        "https://www.linkedin.com/company/acme-audio"
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://example.com/#website",
      "url": "https://example.com/",
      "name": "Acme Audio",
      "inLanguage": "en-US",
      "publisher": { "@id": "https://example.com/#localbusiness" }
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://example.com/products/studio-pro-headphones/#breadcrumb",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://example.com/" },
        { "@type": "ListItem", "position": 2, "name": "Headphones", "item": "https://example.com/products/headphones/" },
        { "@type": "ListItem", "position": 3, "name": "Acme Studio Pro Headphones", "item": "https://example.com/products/studio-pro-headphones/" }
      ]
    },
    {
      "@type": "WebPage",
      "@id": "https://example.com/products/studio-pro-headphones/#webpage",
      "url": "https://example.com/products/studio-pro-headphones/",
      "name": "Acme Studio Pro Headphones | Acme Audio",
      "isPartOf": { "@id": "https://example.com/#website" },
      "breadcrumb": { "@id": "https://example.com/products/studio-pro-headphones/#breadcrumb" },
      "mainEntity": { "@id": "https://example.com/products/studio-pro-headphones/#product" }
    },
    {
      "@type": "Product",
      "@id": "https://example.com/products/studio-pro-headphones/#product",
      "name": "Acme Studio Pro Headphones",
      "url": "https://example.com/products/studio-pro-headphones/",
      "description": "Open-back reference studio headphones with 50mm planar magnetic drivers.",
      "image": ["https://example.com/images/products/studio-pro-front.jpg"],
      "brand": { "@type": "Brand", "name": "Acme Audio" },
      "sku": "ACME-SPH-2026",
      "gtin13": "0012345678905",
      "offers": {
        "@type": "Offer",
        "@id": "https://example.com/products/studio-pro-headphones/#offer",
        "url": "https://example.com/products/studio-pro-headphones/",
        "price": 249.00,
        "priceCurrency": "USD",
        "priceValidUntil": "2027-12-31",
        "availability": "https://schema.org/InStock",
        "itemCondition": "https://schema.org/NewCondition",
        "seller": { "@id": "https://example.com/#localbusiness" },
        "shippingDetails": {
          "@type": "OfferShippingDetails",
          "shippingRate": { "@type": "MonetaryAmount", "value": 0, "currency": "USD" },
          "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "US" },
          "deliveryTime": {
            "@type": "ShippingDeliveryTime",
            "handlingTime": { "@type": "QuantitativeValue", "minValue": 0, "maxValue": 1, "unitCode": "DAY" },
            "transitTime": { "@type": "QuantitativeValue", "minValue": 3, "maxValue": 5, "unitCode": "DAY" }
          }
        },
        "hasMerchantReturnPolicy": {
          "@type": "MerchantReturnPolicy",
          "applicableCountry": "US",
          "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
          "merchantReturnDays": 30,
          "returnMethod": "https://schema.org/ReturnByMail",
          "returnFees": "https://schema.org/FreeReturn"
        }
      },
      "aggregateRating": {
        "@type": "AggregateRating",
        "ratingValue": 4.8,
        "reviewCount": 142,
        "bestRating": 5,
        "worstRating": 1
      }
    }
  ]
}
```
*(For pure online stores with no storefront, use `Organization` instead of `Store`. For color/size variants, wrap variant `Product` nodes in a `ProductGroup` with `variesBy` and `hasVariant`. Never place self-serving `aggregateRating` on `Store`/`LocalBusiness`.)*

### 8.4 Business-Type Playbooks & Vertical Edge Cases

| Business Archetype | Must-Have On-Site Assets | Priority Feeds & Schema | Top Off-Site Corroboration | Critical Edge Cases & Failure Modes |
|---|---|---|---|---|
| **SaaS / B2B** | Public SSR `/pricing`, `/compare/[brand]-vs-[competitor]`, `/alternatives`, integration Spokes, SSR docs + `/changelog`, security page, original benchmark study | `Organization`, `SoftwareApplication`, `TechArticle`, `BreadcrumbList`, IndexNow, `/llms.txt` + `.md` doc mirrors | G2, Capterra, GitHub, LinkedIn, authentic Reddit/HN discussions, Wikidata | CSR-only docs/pricing invisible to AI bots; missing comparison pages letting affiliates own `"Brand vs X"` |
| **E-Commerce** | Unique SSR product descriptions, HTML spec tables, SSR customer reviews/Q&A (never JS-only iframes), category **Buying Guides** & comparison hubs | **Google Merchant Center** (synced 1:1 with page) + ChatGPT Shopping feed eligibility, `Product`/`ProductGroup`, `Offer`, `shippingDetails`, `hasMerchantReturnPolicy` | Trustpilot, niche Reddit threads, YouTube hands-on reviews, independent roundups | **Out-of-stock SKU lifecycle:** temporarily OOS = keep `200` with `OutOfStock` + alternatives; permanently discontinued = `301` to successor or `410` (never soft-404). Sync price/stock 1:1 with Merchant Center. |
| **Local Business** | Unique `/locations/[city]` pages (local photos, team, landmarks, parking, local reviews), distinct `/services/[service]` Spokes with price ranges | `LocalBusiness` (specific subtype + `GeoCoordinates` + hours + `areaServed`), **Google Business Profile**, **Bing Places**, **Apple Business Connect** | 100% consistent **NAP** across GBP/Bing/Yelp/BBB + fresh review velocity + owner replies | **Service Area Businesses (SABs):** hide street address in GBP if customers do not visit; use `areaServed` cleanly. Ban swapped-city doorway pages. |
| **Publisher / Blog / Docs** | Canonical Hub explainers + fresh dated Spokes, primary-source data/reporting, full `/authors/{slug}/` bio pages, `/editorial-policy/`, RSS + News sitemaps | `Article`/`NewsArticle`/`TechArticle`, `Person`+`ProfilePage`, `datePublished`+`dateModified`+TZ, IndexNow, `isAccessibleForFree` paywall markup, `llms.txt` (docs) | Authoritative citations, Wikipedia citations (as source), Google News/Discover, Reddit/HN | Anonymous `"Admin"` bylines; fake date-bumping; unannotated paywalls triggering cloaking flags |
| **Agency / Services** | Quantified **Case Studies** (Problem → Method → Measurable Delta), niche vertical Spokes (`/services/[x]-for-[industry]`), transparent engagement models, team bios | `ProfessionalService`, `Service`, `Person`, `BreadcrumbList` | Clutch, GoodFirms, LinkedIn executive posts, podcasts, conference talks, co-published client studies | Vague fluff with zero numbers; PDF-only case studies unindexed in HTML |
| **YouTube / Video / Social** | Companion web Hubs embedding flagship videos with **full cleaned HTML transcripts**, chapters, and tables; YouTube timestamped chapters, front-loaded answers (first 30–60s), verified captions | `VideoObject` (`contentUrl` raw media or `embedUrl`, `hasPart` `Clip`/`SeekToAction` Key Moments), bidirectional `sameAs` (Domain ↔ YouTube ↔ Social) | Consistent brand/handle across platforms, Reddit/community embeds, podcast transcript directories | **Google Watch-Page Rule:** video thumbnails only appear when the video is the **main content** of a dedicated watch page (not a small decorative embed). Fix auto-caption entity typos. |

---

## 9. Executable Checklists & Hardened Verification Commands (Verify, Never Guess)

### 9.1 Pre-Publish Binary Blocker Checklist (Mode B)

Every **[BLOCKER]** must pass 100% before shipping:
- [ ] **[BLOCKER]** Primary intent classified and page format matches live top-5 SERP & AI citations; zero cannibalization with existing URLs.
- [ ] **[BLOCKER]** Raw SSR HTML (JS disabled) contains `≥ 90%` of body text, exact `<title>`, single self-referencing `canonical`, single `<h1>`, internal `<a href>` links, and `<script type="application/ld+json">`.
- [ ] **[BLOCKER]** `<title>` (`50–60` chars, unique), Meta description (`140–155` chars, unique), clean evergreen slug, strictly one `<h1>`, zero skipped heading levels.
- [ ] **[BLOCKER]** Every major `<h2>`/`<h3>` opens with a standalone **40–60w Answer-First block** (`134–167w` chunk target); paragraphs `< 150` words; `≥ 2` concrete **Information Gain** assets; scrubbed of all 8 AI-Slop patterns.
- [ ] **[BLOCKER]** Named human author byline linked to `/authors/{slug}/` (`Person`+`ProfilePage` schema); visible `<time datetime>` `datePublished`/`dateModified` synced with JSON-LD; YMYL pages include credentialed `reviewedBy`, primary regulatory/peer-reviewed citations, and scope disclaimer.
- [ ] **[BLOCKER]** JSON-LD `@graph` has zero syntax errors, zero dangling same-origin `@id` refs, and **100% 1:1 visible-content parity**; zero Spam Policy violations.
- [ ] All images have descriptive filenames, contextual `alt`, AVIF/WebP, explicit `width`/`height`, eager/high-priority LCP hero, and `<figure>/<figcaption>` on charts; `3–5+` contextual internal links + primary outbound citations with zero broken links.

### 9.2 Technical, Crawler, WAF & Core Web Vitals Verification Commands (Modes A & C)

```bash
URL="https://example.com/"
DOMAIN="example.com"  # Bare apex domain (without www.)

# 1. Response headers, redirect count, TTFB, Link & X-Robots-Tag headers
curl -sS -D - -o /dev/null -L --max-redirs 10 --compressed \
  -w "\nFINAL: %{url_effective}\nCODE: %{http_code}\nHOPS: %{num_redirects}\nTTFB: %{time_starttransfer}s\n" \
  "$URL"

# 2. Canonical 4-variant protocol/host matrix (every non-canonical variant MUST resolve in <= 1 hop)
for u in "http://$DOMAIN" "https://$DOMAIN" "http://www.$DOMAIN" "https://www.$DOMAIN"; do
  printf "%-28s -> " "$u"
  curl -sS -o /dev/null -L --max-redirs 10 -w "code=%{http_code} hops=%{num_redirects} final=%{url_effective}\n" "$u"
done

# 3. Soft-404 probe (MUST return 404 or 410 — never 200 or 301 to /)
curl -sS -o /dev/null -w "SOFT404: code=%{http_code} redirect=%{redirect_url}\n" \
  "https://$DOMAIN/__nonexistent-soft404-probe-9f8e7d"

# 4. Live robots.txt (follow redirects to canonical host; inspect for Cloudflare Managed blocks) + llms.txt check
curl -sS -L --max-redirs 5 -i "https://$DOMAIN/robots.txt" | head -n 60
curl -sS -L --max-redirs 5 -o /dev/null -w "LLMS_TXT: code=%{http_code} final=%{url_effective} type=%{content_type}\n" "https://$DOMAIN/llms.txt"

# 5. AI Crawler UA / WAF probe (corroborate any 403/429 with CDN Security Events / origin logs!)
for ua in "Googlebot/2.1 (+http://www.google.com/bot.html)" "bingbot/2.0" "OAI-SearchBot/1.0" "Claude-SearchBot/1.0" "PerplexityBot/1.0" "GPTBot/1.0" "ClaudeBot/1.0"; do
  printf "%-45s -> " "$ua"
  curl -sS -L --max-redirs 5 -o /dev/null -A "$ua" -w "code=%{http_code} ttfb=%{time_starttransfer}s\n" "$URL"
done

# 6. Headless Lighthouse Mobile Lab Audit (omit --no-sandbox outside Linux containers)
npx --yes lighthouse "$URL" --form-factor=mobile --chrome-flags="--headless=new" \
  --only-categories=performance,seo,best-practices --output=json --output-path=./lh-mobile.json

# 7. Real-User CrUX p75 Field Data via PageSpeed Insights API (optional: export PSI_API_KEY=...)
python3 - "$URL" <<'PY'
import json, os, sys, urllib.parse, urllib.request
target = sys.argv[1]
api_url = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?strategy=mobile&url=" + urllib.parse.quote(target, safe="")
if os.environ.get("PSI_API_KEY"):
    api_url += "&key=" + urllib.parse.quote(os.environ["PSI_API_KEY"], safe="")
data = json.loads(urllib.request.urlopen(api_url, timeout=60).read())
le = data.get("loadingExperience") or {}
if not le.get("metrics"):
    le = data.get("originLoadingExperience") or {}
    print("CrUX Scope: ORIGIN_FALLBACK | Overall:", le.get("overall_category", "NO_FIELD_DATA"))
else:
    print("CrUX Scope: PAGE_URL | Overall:", le.get("overall_category", "NO_FIELD_DATA"))
for m, v in le.get("metrics", {}).items():
    p, c = v.get("percentile"), v.get("category")
    print(f"  {m:35s}: p75={p} ({c})")
PY
```

### 9.3 Hardened Zero-Setup Python Raw-HTML, JSON-LD `@graph` & Entity Verifier (Modes A & D)

```python
#!/usr/bin/env python3
"""Raw-HTML JSON-LD @graph integrity, canonical/robots/semantic HTML5 & Wikidata/Wikipedia entity checker."""
import json, re, sys, urllib.error, urllib.parse, urllib.request
from html.parser import HTMLParser

ISO_DATE = re.compile(r"^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2}))?$")
RETIRED_GOOGLE_TYPES = {"HowTo", "SpecialAnnouncement", "ClaimReview", "Quiz", "Vehicle", "Occupation", "SearchAction"}
INFO_RETIRED_TYPES = {"FAQPage", "Course"}  # Valid Schema.org/GEO; Google SERP rich results retired (FAQPage May 2026; Course Info 2025)
SPA_EMPTY_ROOT = re.compile(r"<(?:div\b[^>]*\bid=[\"'](?:root|app|__next|__nuxt)[\"'][^>]*>\s*</div|app-root\b[^>]*>\s*</app-root)>", re.I)

class RawPageParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_ld, self.buf, self.ld_blocks = False, [], []
        self.h1_count, self.main_count, self.microdata, self.rdfa = 0, 0, 0, 0
        self.canonicals, self.robots_meta, self.hreflangs = [], [], []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "script" and (a.get("type") or "").lower().split(";")[0].strip() == "application/ld+json":
            self.in_ld, self.buf = True, []
        elif tag == "h1": self.h1_count += 1
        elif tag == "main": self.main_count += 1
        elif tag == "link":
            rel = (a.get("rel") or "").lower().split()
            if "canonical" in rel and a.get("href"): self.canonicals.append(a["href"])
            if "alternate" in rel and a.get("hreflang"): self.hreflangs.append((a["hreflang"], a.get("href")))
        elif tag == "meta" and (a.get("name") or "").lower() in ("robots", "googlebot", "bingbot"):
            self.robots_meta.append({(a.get("name") or "").lower(): a.get("content", "")})
        if "itemscope" in a or "itemtype" in a: self.microdata += 1
        if "typeof" in a and ("property" in a or "vocab" in a or "resource" in a): self.rdfa += 1
    def handle_data(self, data):
        if self.in_ld: self.buf.append(data)
    def handle_endtag(self, tag):
        if tag == "script" and self.in_ld:
            self.ld_blocks.append("".join(self.buf).strip()); self.in_ld = False

def audit_raw_page(url: str, brand: str | None = None, contact_url: str | None = None) -> dict:
    # Use a neutral non-spoofing UA so verified-bot IP WAFs do not emit false-positive 403s
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; GEO-SEO-Auditor/1.0)"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            code, final_url = r.status, r.geturl()
            x_robots = r.headers.get_all("x-robots-tag") or []
            link_headers = r.headers.get_all("link") or []
            html = r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return {"url": url, "status": e.code, "error": f"HTTP {e.code} {e.reason}", "x_robots_tag": e.headers.get_all("x-robots-tag") if e.headers else []}
    except Exception as e:
        return {"url": url, "status": None, "error": f"Fetch failed: {e}"}

    origin = f"{urllib.parse.urlparse(final_url).scheme}://{urllib.parse.urlparse(final_url).netloc}"
    p = RawPageParser(); p.feed(html)
    defined_ids, ref_ids, errors, warnings, types = set(), set(), [], [], []

    if len(p.canonicals) == 0:
        warnings.append("Missing HTML <link rel='canonical'> (verify HTTP Link header if non-HTML)")
    elif len(p.canonicals) > 1:
        errors.append(f"Multiple conflicting <link rel='canonical'> tags found: {p.canonicals}")

    def walk(obj):
        if isinstance(obj, list):
            for x in obj: walk(x)
        elif isinstance(obj, dict):
            if "@id" in obj and len(obj) == 1:
                ref_ids.add(obj["@id"])
            else:
                if "@id" in obj: defined_ids.add(obj["@id"])
                t = obj.get("@type")
                for nt in (t if isinstance(t, list) else ([t] if t else [])):
                    types.append(nt)
                    if nt in RETIRED_GOOGLE_TYPES: warnings.append(f"Retired Google rich result type: {nt}")
                    elif nt in INFO_RETIRED_TYPES: warnings.append(f"Google SERP rich result retired (valid for GEO semantics): {nt}")
                for k in ("datePublished", "dateModified", "uploadDate", "foundingDate", "priceValidUntil"):
                    if k in obj and not ISO_DATE.match(str(obj[k])): errors.append(f"Invalid ISO-8601 {k}: {obj[k]!r}")
                for k in ("url", "contentUrl", "item"):
                    if k in obj and isinstance(obj[k], str) and not obj[k].startswith(("http://", "https://")):
                        errors.append(f"Relative URL in {k}: {obj[k]!r}")
                for pk in ("price", "lowPrice", "highPrice"):
                    if pk in obj and isinstance(obj[pk], str) and not re.match(r"^\d+(\.\d+)?$", obj[pk]):
                        errors.append(f"Non-numeric {pk}: {obj[pk]!r}")
                if "author" in obj:
                    a_val = obj["author"]
                    if isinstance(a_val, str) or (isinstance(a_val, list) and any(isinstance(x, str) for x in a_val)):
                        errors.append(f"Flat string author (use Person @id node): {a_val!r}")
            for v in obj.values(): walk(v)

    for i, raw in enumerate(p.ld_blocks):
        try: data = json.loads(raw)
        except json.JSONDecodeError as e: errors.append(f"Block {i} invalid JSON: {e}"); continue
        walk(data)

    # Scope dangling @id errors to same-origin URIs (external Wikidata/Schema URIs need not be defined locally)
    for d in sorted(ref_ids - defined_ids):
        ds = str(d)
        if ds.startswith("#") or ds == origin or ds.startswith((origin + "/", origin + "#")):
            errors.append(f"Dangling same-origin @id ref: {ds}")
    if len(p.ld_blocks) == 0: warnings.append("Zero JSON-LD blocks found in raw SSR HTML")
    elif len(p.ld_blocks) > 1: warnings.append(f"{len(p.ld_blocks)} JSON-LD blocks; consolidate into one @graph")
    if "$RC(" in html: warnings.append("React streaming $RC() detected: verify non-JS AI bots receive body text")

    entity_check = {}
    if brand:
        q = urllib.parse.quote_plus(brand)
        ua_contact = contact_url or origin
        hdr = {"User-Agent": f"GEO-SEO-Audit/1.0 ({ua_contact})"}
        try:
            wp = json.loads(urllib.request.urlopen(urllib.request.Request(f"https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch={q}&format=json", headers=hdr), timeout=15).read())
            wd = json.loads(urllib.request.urlopen(urllib.request.Request(f"https://www.wikidata.org/w/api.php?action=wbsearchentities&search={q}&language=en&format=json", headers=hdr), timeout=15).read())
            entity_check = {
                "wikipedia_top3": [x["title"] for x in wp.get("query", {}).get("search", [])[:3]],
                "wikidata_top3": [(x["id"], x.get("label"), x.get("description")) for x in wd.get("search", [])[:3]],
            }
        except Exception as e:
            entity_check = {"error": f"Wikimedia lookup failed (verify manually): {e}"}

    return {
        "final_url": final_url, "status": code,
        "canonicals": p.canonicals, "self_canonical": len(p.canonicals) == 1 and p.canonicals[0] == final_url,
        "robots_meta": p.robots_meta, "x_robots_tag": x_robots, "link_headers": link_headers,
        "h1_count": p.h1_count, "main_count": p.main_count, "hreflang_count": len(p.hreflangs),
        "empty_spa_root": bool(SPA_EMPTY_ROOT.search(html)),
        "jsonld_blocks": len(p.ld_blocks), "schema_types": sorted(set(types)),
        "microdata_nodes": p.microdata, "rdfa_nodes": p.rdfa,
        "errors": errors, "warnings": warnings, "entity_check": entity_check,
    }

if __name__ == "__main__":
    print(json.dumps(audit_raw_page(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None), indent=2))
```
*(Follow with Tier 2 `validator.schema.org` and Tier 3 Google Rich Results Test + GSC URL Inspection. For SSR vs rendered DOM word-ratio verification, compare raw HTTP body words against Playwright headless Chromium `page.content()` at `390×844`.)*

---

## 10. Unified 0–100 Audit Scorecard, Severity Tiers & Reporting Template

### 10.1 Unified Composite GEO + SEO Formula `[Heuristic]`

Score all 6 pillars (aligned 1:1 with §§3–8) independently from `0–100`. Exclude genuinely N/A business signals from denominators and re-normalize; mark externally invisible signals **`[UNVERIFIED — Requires Live Check]`** rather than `0`:

```text
Composite_GEO_SEO_Score =
  (Pillar_1_Technical_Crawl_Render × 0.20) +
  (Pillar_2_AI_Citability_FanOut   × 0.20) +
  (Pillar_3_Classic_OnPage_Intent  × 0.15) +
  (Pillar_4_Content_EEAT_Freshness × 0.15) +
  (Pillar_5_Entity_Brand_Authority × 0.15) +
  (Pillar_6_Schema_Feeds_Platform  × 0.15)
```

- **Hard Compliance Caps (Apply After Summation):**
  - Domain-wide `noindex`, `5xx`, or pure CSR SPA blocking initial HTML text → cap **Composite Score** at **`≤ 39` (Critical)**.
  - Verifiable factual/safety misinformation on a YMYL page → cap **Pillar 4 Score** at **`≤ 39`** and **Composite Score** at **`≤ 39` (Critical)**.
  - Scaled Content Abuse, Site Reputation Abuse, or Cloaking → cap **Pillar 4** and **Composite Score** at **`≤ 25` (Critical FAIL)**.
- **Score Bands:** `90–100` Excellent · `75–89` Good · `60–74` Fair · `40–59` Poor · `0–39` Critical.

### 10.2 Objective Severity Tiers & 7 / 30 / 60 / 90-Day Sequencing

| Severity | SLA | Qualifying Defects |
|---|---|---|
| **CRITICAL** | **24–72h** | Domain/section `noindex` or `5xx`; all search or all AI-search crawlers blocked (`robots.txt` or WAF/Cloudflare Bot Fight Mode); pure CSR SPA blank raw HTML; accidental `nosnippet`/`NOARCHIVE`/`NOCACHE` on public pages; broken canonicals; Spam/YMYL critical violation |
| **HIGH** | **1–2 Weeks** | Partial AI search bot blocks; zero extractable structure on key pages; missing root `Organization`/`LocalBusiness`/`Product` JSON-LD; failing CWV (`LCP >4s`, `INP >500ms`); missing/broken XML sitemap; unclaimed GBP / broken Merchant Center; anonymous/undated YMYL |
| **MEDIUM** | **30–60 Days** | Missing 8-facet Fan-Out Spokes (comparisons, pricing, troubleshooting); no IndexNow; missing Information Gain assets; entity/NAP drift across directories; stale (`>12 mo`) Reddit/review corroboration; missing `/llms.txt` on dev/API docs |
| **LOW** | **60–90+ Days** | Optional schema warnings; secondary image alt/filename polish; Open Graph metadata; minor heading skips; `/llms.txt` on non-technical sites |

**Prioritization Formula:** `Priority = (Business/Revenue Impact × Surfaces Unlocked [1–7]) ÷ Engineering Effort`, executed strictly across **Quick Wins (Days 1–7: fix RFC 9309 `robots.txt` & WAF, strip `nosnippet`/`NOARCHIVE`/`NOCACHE`, GSC+BWT+IndexNow, root `@graph`, retrofit top 5 pages)** → **30-Day (SSR/CWV fixes, full business-type schema/feeds, Hub pages)** → **60-Day (8-facet Fan-Out Spokes, primary-source benchmarks, companion YouTube + HTML transcripts)** → **90-Day (Wikidata/entity graph, authentic Reddit/review corroboration, 90-day freshness cadence, closed-loop telemetry)**.

### 10.3 Closed-Loop Measurement & Standardized Audit Output Schema

- **Search Consoles:** Google Search Console (Performance including AI Overviews/AI Mode impressions & clicks, Indexing, Core Web Vitals, Enhancements, `Search generative AI` settings) + Bing Webmaster Tools (**AI Performance / Grounding** reports, IndexNow status).
- **Analytics & Server Logs:** Segment GA4/analytics by `utm_source=chatgpt.com` and AI referrers (`perplexity.ai`, `claude.ai`, `gemini.google.com`, `copilot.microsoft.com`), plus origin/CDN logs tracking HTTP `200` vs `403`/`429` rates for `Googlebot`, `bingbot`, `OAI-SearchBot`, `Claude-SearchBot`, and `PerplexityBot`.

**Mandatory Audit Deliverable Structure:**
```markdown
# GEO + SEO Audit Report: [Domain / Brand]
**Audit Date:** YYYY-MM-DD | **Business Type:** [SaaS/E-comm/Local/Publisher/Agency/Media] | **Scope:** [URLs / Pages Inspected]

## Executive Scorecard
- **Composite GEO + SEO Score:** [X]/100 — [Rating] | **Compliance Caps Triggered:** [None | Reason]
- **7-Surface Readiness:** Google Classic `[X]` · Google AIO/AI Mode `[X]` · Gemini Apps `[X]` · ChatGPT Search `[X]` · Claude Search `[X]` · Perplexity `[X]` · Bing/Copilot `[X]`

| Pillar | Weight | Score | Verified Evidence / Primary Gap |
|---|---:|---:|---|
| 1. Technical, Crawlability, WAF & Rendering (§3) | 20% | [X]/100 | [Raw HTTP/robots.txt/SSR/CWV/WAF observations] |
| 2. AI Citability, Fan-Out & llms.txt (§4) | 20% | [X]/100 | [Mean/Top-5 citability, 8-facet fan-out coverage] |
| 3. Classic On-Page & Intent Alignment (§5) | 15% | [X]/100 | [Title/meta/headings/media/links/intent fit] |
| 4. Content Quality, E-E-A-T & Freshness (§6) | 15% | [X]/100 | [Info Gain assets, author/trust/dates/YMYL] |
| 5. Brand Entity & Third-Party Authority (§7) | 15% | [X]/100 | [Wikidata/YouTube/Reddit/reviews] |
| 6. Schema `@graph` & Platform Feeds (§8) | 15% | [X]/100 | [JSON-LD validation, GBP/Merchant/IndexNow] |

## Prioritized Findings & Fixes (Critical → High → Medium → Low)
[Each finding MUST cite: Observed Evidence (`[Standard]`/`[Draft / Advisory]`/`[Heuristic]`), Affected URLs/Surfaces, Exact Fix / Copy-Paste Patch, and Verification Check.]

## Unverified Signals Requiring Owner Access
[Explicitly list GSC, Bing WMT, Cloudflare Security Events, or blocked URLs that could not be observed externally.]

## 7 / 30 / 60 / 90-Day Execution Roadmap
[Sequenced strictly: Gate 1 Access → Gate 2 Extractability/Schema → Gate 3 Fan-Out Depth → Gate 4 Authority/Telemetry.]
```
