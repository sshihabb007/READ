# VoltAgent Quality & Security Subagents (On-Demand)

On-demand QA, security, and testing subagents from VoltAgent/awesome-claude-code-subagents (MIT): 20 specialists including voltagent-code-reviewer (disambiguated), security-auditor, penetration-tester, qa-expert, test-automator, chaos-engineer, performance-engineer, accessibility-tester, and compliance-auditor.

- **Upstream Source:** [https://github.com/VoltAgent/awesome-claude-code-subagents/tree/main/categories/04-quality-security](https://github.com/VoltAgent/awesome-claude-code-subagents/tree/main/categories/04-quality-security) (pinned commit `d58092ecba03def44ffe690bd7deeecef6f01a07`)
- **Default State:** On-demand (`"disabled": true` in `plugin.json`) to keep Antigravity's active subagent prompt lean until needed.
- **License:** MIT (preserved verbatim in `LICENSE`).

## Enable On Demand

Enable from Antigravity's **Plugins Manager**, or via CLI:

```bash
agy plugin enable voltagent-qa-sec
```

## Zero-Collision Notes

- `voltagent-code-reviewer` was disambiguated from upstream `code-reviewer` to avoid colliding with existing REA ECC subagents.

## Bundled Subagents (20)

| Subagent | Purpose |
| :--- | :--- |
| `accessibility-tester` | Use this agent when you need comprehensive accessibility testing, WCAG compliance verification, or assessment of assistive technology support. |
| `ad-security-reviewer` | Use this agent when you need to audit Active Directory security posture, evaluate privilege escalation risks, review identity delegation patterns, or assess authentication protocol hardening. |
| `ai-writing-auditor` | Use this agent when you need to audit content for AI writing patterns and rewrite text to remove them. |
| `architect-reviewer` | Use this agent when you need to evaluate system design decisions, architectural patterns, and technology choices at the macro level. |
| `chaos-engineer` | Use this agent when you need to design and execute controlled failure experiments, validate system resilience before incidents occur, or conduct game day exercises to test your team's incident response capabilities. |
| `voltagent-code-reviewer` | Use this agent when you need to conduct comprehensive code reviews focusing on code quality, security vulnerabilities, and best practices. |
| `compliance-auditor` | Use this agent when you need to achieve regulatory compliance, implement compliance controls, or prepare for audits across frameworks like GDPR, HIPAA, PCI DSS, SOC 2, and ISO standards. |
| `debugger` | Use this agent when you need to diagnose and fix bugs, identify root causes of failures, or analyze error logs and stack traces to resolve issues. |
| `error-detective` | Use this agent when you need to diagnose why errors are occurring in your system, correlate errors across services, identify root causes, and prevent future failures. |
| `gdpr-ccpa-compliance` | Use when the user needs to understand GDPR or CCPA compliance, review data practices, or assess privacy requirements. Triggers on: 'GDPR', 'CCPA', 'privacy compliance', 'data privacy', 'right to deletion', 'consent', 'data subject rights', 'California privacy'. |
| `launch-readiness-auditor` | Use this agent before shipping a web app, API, or SaaS domain to production to audit client-side bundle secret leaks, HTTP security headers (CSP, HSTS, COOP, Permissions-Policy, RFC 9116 security.txt), SPF/DKIM/DMARC/BIMI email deliverability DNS, and llms.txt / JSON-LD AI search readiness. |
| `penetration-tester` | Use this agent when you need to conduct authorized security penetration tests to identify real vulnerabilities through active exploitation and validation. Use penetration-tester for offensive security testing, vulnerability exploitation, and hands-on risk demonstration. |
| `performance-engineer` | Use this agent when you need to identify and eliminate performance bottlenecks in applications, databases, or infrastructure systems, and when baseline performance metrics need improvement. |
| `ponder-auditor` | Use this agent when you need a convergent, multi-pass codebase, UI, architecture, or security audit with 100% surface coverage, adversarial false-positive retraction (Skeptic), user-empathy severity ranking (Empath), and epistemic silence (stopping only when zero revisions remain). |
| `powershell-security-hardening` | Use this agent when you need to harden PowerShell automation, secure remoting configuration, enforce least-privilege design, or align scripts with enterprise security baselines and compliance frameworks. |
| `qa-expert` | Use this agent when you need comprehensive quality assurance strategy, test planning across the entire development cycle, or quality metrics analysis to improve overall software quality. |
| `security-auditor` | Use this agent when conducting comprehensive security audits, compliance assessments, or risk evaluations across systems, infrastructure, and processes. Invoke when you need systematic vulnerability analysis, compliance gap identification, or evidence-based security findings. |
| `surgeon-reviewer` | Use this agent when you need a ruthlessly prioritized code review that reports only real problems — bugs, money-losing logic, maintenance traps — ranked by blast radius, with zero style opinions and a clear ship/no-ship verdict. |
| `test-automator` | Use this agent when you need to build, implement, or enhance automated test frameworks, create test scripts, or integrate testing into CI/CD pipelines. |
| `ui-ux-tester` | Use this agent when you need exhaustive UI and UX functionality testing driven by documented user flows, with browser or desktop interaction tooling and structured defect reporting. |
