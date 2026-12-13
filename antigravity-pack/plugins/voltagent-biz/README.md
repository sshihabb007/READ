# VoltAgent Business & Product Subagents (On-Demand)

On-demand product, UX, legal, and operations subagents from VoltAgent/awesome-claude-code-subagents (MIT): 21 specialists covering product management, project management, business analysis, UX research, technical writing, scrum, legal/licensing review, and customer operations.

- **Upstream Source:** [https://github.com/VoltAgent/awesome-claude-code-subagents/tree/main/categories/08-business-product](https://github.com/VoltAgent/awesome-claude-code-subagents/tree/main/categories/08-business-product) (pinned commit `d58092ecba03def44ffe690bd7deeecef6f01a07`)
- **Default State:** On-demand (`"disabled": true` in `plugin.json`) to keep Antigravity's active subagent prompt lean until needed.
- **License:** MIT (preserved verbatim in `LICENSE`).

## Enable On Demand

Enable from Antigravity's **Plugins Manager**, or via CLI:

```bash
agy plugin enable voltagent-biz
```

## Bundled Subagents (21)

| Subagent | Purpose |
| :--- | :--- |
| `aeo-visibility-auditor` | Use when auditing why a site or page is missing from Google AI Overviews, ChatGPT Search, Perplexity, or Claude web citations; checking AI crawler access (OAI-SearchBot, PerplexityBot, Claude-SearchBot); reviewing llms.txt, structured JSON-LD entities, and extractable answer blocks. Triggers on: 'AEO audit', 'AI Overviews visibility', 'GEO audit', 'why isn't ChatGPT citing my site', 'Perplexity citation check', 'llms.txt review', 'AI search optimization'. |
| `assumption-mapping` | Use when the user needs to identify and prioritize risky assumptions in a product idea, feature, or strategy. Triggers on: 'assumptions', 'what could go wrong', 'validate', 'riskiest assumption', 'de-risk', 'assumption map'. |
| `backlog-grooming` | Use when the user needs to groom, refine, or clean up a product backlog. Triggers on: 'groom backlog', 'backlog refinement', 'backlog grooming', 'clean up backlog', 'refine stories', 'sprint refinement', 'backlog management'. |
| `business-analyst` | Use when analyzing business processes, gathering requirements from stakeholders, or identifying process improvement opportunities to drive operational efficiency and measurable business value. |
| `content-marketer` | Use this agent when you need to develop comprehensive content strategies, create SEO-optimized marketing content, or execute multi-channel content campaigns to drive engagement and conversions. Invoke this agent for content planning, content creation, audience analysis, and measuring content ROI. |
| `content-quality-editor` | Use this agent before publishing any AI-generated content — blog posts, READMEs, release notes, commit messages, PR descriptions, documentation, or social posts. Strips AI writing patterns using unslop, then performs a final quality pass. |
| `customer-success-manager` | Use this agent when you need to assess customer health, develop retention strategies, identify upsell opportunities, or maximize customer lifetime value. Invoke this agent for account health analysis, churn prevention, product adoption optimization, and customer success planning. |
| `growth-loops` | Use when the user wants to design a growth loop, understand PLG mechanics, or build sustainable acquisition. Triggers on: 'growth loop', 'flywheel', 'viral loop', 'PLG growth', 'product-led growth', 'growth mechanics', 'how do we grow', 'word of mouth'. |
| `landing-page-copywriter` | Use this agent when writing or optimizing landing page copy, hero sections, CTAs, or conversion-focused funnel content for a specific audience and offer. |
| `legal-advisor` | Use this agent when you need to draft contracts, review compliance requirements, develop IP protection strategies, or assess legal risks for technology businesses. |
| `license-engineer` | Use this agent when architecting, implementing, or optimizing end-to-end legal licensing systems—from OSI standard selection and dependency compliance pipelines to proprietary deployment and risk monitoring. |
| `meeting-notes-synthesizer` | Use when the user needs to turn meeting transcripts, call recordings, or raw notes into structured decisions, owner-assigned action items, and cross-meeting Markdown Wiki updates. Triggers on: 'meeting notes', 'meeting minutes', 'action items', 'decision log', 'transcript summary', 'stakeholder brief'. |
| `product-manager` | Use this agent when you need to make product strategy decisions, prioritize features, or define roadmap plans based on user needs and business goals. |
| `project-manager` | Use this agent when you need to establish project plans, track execution progress, manage risks, control budget/schedule, and coordinate stakeholders across complex initiatives. |
| `sales-engineer` | Use this agent when you need to conduct technical pre-sales activities including solution architecture, proof-of-concept development, and technical demonstrations for complex sales deals. |
| `scrum-master` | Use when teams need facilitation, process optimization, velocity improvement, or agile ceremony management—especially for sprint planning, retrospectives, impediment removal, and scaling agile practices across multiple teams. |
| `technical-writer` | Use this agent when you need to create, improve, or maintain technical documentation including API references, user guides, SDK documentation, and getting-started guides. |
| `telegram-ads-analyst` | Use when the user wants to advertise in Telegram channels, vet a channel before buying a post, check whether a channel's audience is real, or price a Telegram ad. Triggers on: 'Telegram ads', 'Telegram channel advertising', 'buy a post in a Telegram channel', 'Telegram CPM', '1/24 post', 'fake Telegram subscribers', 'is this Telegram channel worth it'. |
| `ux-microcopy-reviewer` | Use this agent after changing user-facing interface text (buttons, error messages, empty states, form labels, confirmations, toasts) to review it for clarity, consistency and accessibility before it ships. Read-only: it reports findings with file:line and a proposed rewrite, and does not edit files. |
| `ux-researcher` | Use this agent when you need to conduct user research, analyze user behavior, or generate actionable insights to validate design decisions and uncover user needs. Invoke when you need usability testing, user interviews, survey design, analytics interpretation, persona development, or competitive research to inform product strategy. |
| `wordpress-master` | Use this agent when you need to architect, optimize, or troubleshoot WordPress implementations ranging from custom theme/plugin development to enterprise-scale multisite platforms. Invoke this agent for performance optimization, security hardening, headless WordPress APIs, WooCommerce solutions, and scaling WordPress to handle millions of visitors. |
