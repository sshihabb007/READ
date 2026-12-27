---
name: remote-jobs
description: Search and filter the curated Remote In Tech directory of 876 remote-friendly tech companies by technology stack, hiring region, remote policy, and company size, then verify live openings on company careers URLs. Use when researching remote engineering jobs, building targeted remote-company shortlists, or inspecting a tech company's remote policy and careers link.
---

# Remote In Tech Directory

Use this skill to shortlist remote-friendly tech companies offline from the bundled **876-company** [`remoteintech/remote-jobs`](https://github.com/remoteintech/remote-jobs) catalog before spending web requests verifying current openings.

## Offline Search & Filtering CLI

Run `scripts/remote_jobs.mjs` from this plugin's directory (zero dependencies, instant JSON/text output):

```bash
# Filter by tech stack, region, remote policy, and company size
# Policies: fully-remote | remote-first | remote-friendly | hybrid
# Regions: worldwide | americas | europe | americas-europe | asia-pacific | other
node scripts/remote_jobs.mjs search --tech javascript,python --region worldwide --policy fully-remote --limit 20
node scripts/remote_jobs.mjs search "devtools" --has-careers --json

# Inspect full company metadata, blurb, remote status, and careers_url
node scripts/remote_jobs.mjs info 10up --json

# Inspect available regions, remote policies, company sizes, and top technologies
node scripts/remote_jobs.mjs stats
```

## Verification Workflow (Important)

Community directory profiles include an `updatedAt` timestamp and can drift over time:

1. **Shortlist offline first** with `remote_jobs.mjs search` (filtering by `--tech`, `--region`, `--policy`, `--size`, and `--has-careers`).
2. **Verify live roles & current policy** before recommending specific openings: scrape or inspect the returned `careers_url` (or `website`) using `firecrawl` (`firecrawl_scrape` / `firecrawl_search`) or `obscura`.
3. **Report freshness honestly:** Always show `updatedAt` from the catalog and clearly separate cached directory metadata from freshly verified live job postings.
