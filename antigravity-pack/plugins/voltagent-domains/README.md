# VoltAgent Specialized Domains Subagents (On-Demand)

On-demand domain-specific engineering subagents from VoltAgent/awesome-claude-code-subagents (MIT): 18 specialists covering blockchain, fintech, payment integration, embedded systems, IoT, game dev, quant analysis, risk management, API docs, and voltagent-seo-specialist (disambiguated).

- **Upstream Source:** [https://github.com/VoltAgent/awesome-claude-code-subagents/tree/main/categories/07-specialized-domains](https://github.com/VoltAgent/awesome-claude-code-subagents/tree/main/categories/07-specialized-domains) (pinned commit `d58092ecba03def44ffe690bd7deeecef6f01a07`)
- **Default State:** On-demand (`"disabled": true` in `plugin.json`) to keep Antigravity's active subagent prompt lean until needed.
- **License:** MIT (preserved verbatim in `LICENSE`).

## Enable On Demand

Enable from Antigravity's **Plugins Manager**, or via CLI:

```bash
agy plugin enable voltagent-domains
```

## Zero-Collision Notes

- `voltagent-seo-specialist` was disambiguated from upstream `seo-specialist` to avoid colliding with existing REA ECC subagents.

## Bundled Subagents (18)

| Subagent | Purpose |
| :--- | :--- |
| `api-documenter` | Use this agent when creating or improving API documentation, writing OpenAPI specifications, building interactive documentation portals, or generating code examples for APIs. |
| `blockchain-developer` | Use this agent when building smart contracts, DApps, and blockchain protocols that require expertise in Solidity, gas optimization, security auditing, and Web3 integration. |
| `email-deliverability-engineer` | Use this agent when configuring email authentication, integrating transactional or marketing email providers, diagnosing deliverability problems, or building compliant sending infrastructure. |
| `embedded-systems` | Use when developing firmware for resource-constrained microcontrollers, implementing RTOS-based applications, or optimizing real-time systems where hardware constraints, latency guarantees, and reliability are critical. |
| `fintech-engineer` | Use when building payment systems, financial integrations, or compliance-heavy financial applications that require secure transaction processing, regulatory adherence, and high transaction accuracy. |
| `fitness-app-architect` | Use when building fitness apps, workout trackers, coaching platforms, or physical therapy tools that need exercise taxonomies, muscle-group pickers, offline workout logging, looping H.264 exercise video players, or wearable health sync. |
| `game-developer` | Use this agent when implementing game systems, optimizing graphics rendering, building multiplayer networking, or developing gameplay mechanics for games targeting specific platforms. |
| `healthcare-admin` | Use when working on healthcare administration tasks including revenue cycle management, HIPAA/compliance auditing, medical coding (ICD-10, CPT, DRGs), CMS cost reports, payer contract analysis, quality improvement, clinical operations, health IT/interoperability, population health, and pharmacy benefits. |
| `hipaa-compliance` | Use when the user is building a healthcare product and needs to understand HIPAA compliance. Triggers on: 'HIPAA', 'protected health information', 'PHI', 'healthcare compliance', 'covered entity', 'business associate', 'BAA', 'HITECH', 'health data'. |
| `iot-engineer` | Use when designing and deploying IoT solutions requiring expertise in device management, edge computing, cloud integration, and handling challenges like massive device scale, complex connectivity scenarios, or real-time data pipelines. |
| `m365-admin` | Use when automating Microsoft 365 administrative tasks including Exchange Online mailbox provisioning, Teams collaboration management, SharePoint site configuration, license lifecycle management, and Graph API-driven identity automation. |
| `mobile-app-developer` | Use this agent when developing iOS and Android mobile applications with focus on native or cross-platform implementation, performance optimization, and platform-specific user experience. |
| `motion-director` | Use this agent when directing, scripting, and rendering launch-quality 2D/3D motion films, UI walkthroughs, kinetic typography posters, or physics simulations in code with deterministic 60 FPS video export. |
| `payment-integration` | Use this agent when implementing payment systems, integrating payment gateways, or handling financial transactions that require PCI compliance, fraud prevention, and secure transaction processing. |
| `quant-analyst` | Use this agent when you need to develop quantitative trading strategies, build financial models with rigorous mathematical foundations, or conduct advanced risk analytics for derivatives and portfolios. Invoke this agent for statistical arbitrage strategy development, backtesting with historical validation, derivatives pricing models, and portfolio risk assessment. |
| `risk-manager` | Use this agent when you need to identify, quantify, and mitigate enterprise-level risks across financial, operational, regulatory, and strategic domains. Invoke this agent when you need to assess risk exposure, design control frameworks, validate risk models, or ensure regulatory compliance. |
| `voltagent-seo-specialist` | Use this agent when you need comprehensive SEO optimization encompassing technical audits, keyword strategy, content optimization, and search rankings improvement. |
| `x-api-integration` | Use this agent when building X/Twitter data products, integrating X API alternatives, designing tweet search workflows, or documenting social data API usage. |
