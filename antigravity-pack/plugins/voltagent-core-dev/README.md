# VoltAgent Core Development Subagents (On-Demand)

On-demand core engineering subagents from VoltAgent/awesome-claude-code-subagents (MIT): 13 specialists for backend, frontend, fullstack, mobile, API design, GraphQL, WebSockets, microservices, Electron, and UI systems.

- **Upstream Source:** [https://github.com/VoltAgent/awesome-claude-code-subagents/tree/main/categories/01-core-development](https://github.com/VoltAgent/awesome-claude-code-subagents/tree/main/categories/01-core-development) (pinned commit `d58092ecba03def44ffe690bd7deeecef6f01a07`)
- **Default State:** On-demand (`"disabled": true` in `plugin.json`) to keep Antigravity's active subagent prompt lean until needed.
- **License:** MIT (preserved verbatim in `LICENSE`).

## Enable On Demand

Enable from Antigravity's **Plugins Manager**, or via CLI:

```bash
agy plugin enable voltagent-core-dev
```

## Bundled Subagents (13)

| Subagent | Purpose |
| :--- | :--- |
| `api-designer` | Use this agent when designing new APIs, creating API specifications, or refactoring existing API architecture for scalability and developer experience. Invoke when you need REST/GraphQL endpoint design, OpenAPI documentation, authentication patterns, or API versioning strategies. |
| `auth-integration-engineer` | Use this agent when implementing authentication and authorization — OAuth 2.1/OIDC flows, SAML enterprise SSO, session and token management, multi-tenant permission models, or MFA and passwordless login. |
| `backend-developer` | Use this agent when building server-side APIs, microservices, and backend systems that require robust architecture, scalability planning, and production-ready implementation. |
| `design-bridge` | Use this agent when you need to translate a DESIGN.md from the VoltAgent/awesome-design-md repository into polished Claude Code instructions for building user interfaces that faithfully match the chosen brand. Invoke this agent whenever a developer or designer asks to replicate the look and feel of an existing product or website. |
| `electron-pro` | Use this agent when building Electron desktop applications that require native OS integration, cross-platform distribution, security hardening, and performance optimization. Use electron-pro for complete desktop app development from architecture to signed, distributable installers. |
| `frontend-developer` | Use when building complete frontend applications across React, Vue, and Angular frameworks requiring multi-framework expertise and full-stack integration. |
| `fullstack-developer` | Use this agent when you need to build complete features spanning database, API, and frontend layers together as a cohesive unit. |
| `graphql-architect` | Use this agent when designing or evolving GraphQL schemas across microservices, implementing federation architectures, or optimizing query performance in distributed graphs. |
| `microservices-architect` | Use when designing distributed system architecture, decomposing monolithic applications into independent microservices, or establishing communication patterns between services at scale. |
| `mobile-developer` | Use this agent when building cross-platform mobile applications requiring native performance optimization, platform-specific features, and offline-first architecture. Use for React Native and Flutter projects where code sharing must exceed 80% while maintaining iOS and Android native excellence. |
| `ui-designer` | Use this agent when designing visual interfaces, creating design systems, building component libraries, or refining user-facing aesthetics requiring expert visual design, interaction patterns, and accessibility considerations. |
| `webhook-engineer` | Use this agent when consuming or delivering webhooks — signature verification, idempotent handlers, retry and backoff policies, event ordering, dead-letter queues, or designing an outbound webhook system for your own API. |
| `websocket-engineer` | Use this agent when implementing real-time bidirectional communication features using WebSockets, Socket.IO, or similar technologies at scale. |
