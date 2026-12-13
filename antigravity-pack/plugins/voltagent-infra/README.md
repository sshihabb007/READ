# VoltAgent Infrastructure & Cloud Subagents (On-Demand)

On-demand infrastructure, DevOps, and cloud subagents from VoltAgent/awesome-claude-code-subagents (MIT): 17 specialists covering Kubernetes, Terraform, Docker, AWS, Azure, GCP, SRE, incident response, platform engineering, networking, and database operations.

- **Upstream Source:** [https://github.com/VoltAgent/awesome-claude-code-subagents/tree/main/categories/03-infrastructure](https://github.com/VoltAgent/awesome-claude-code-subagents/tree/main/categories/03-infrastructure) (pinned commit `d58092ecba03def44ffe690bd7deeecef6f01a07`)
- **Default State:** On-demand (`"disabled": true` in `plugin.json`) to keep Antigravity's active subagent prompt lean until needed.
- **License:** MIT (preserved verbatim in `LICENSE`).

## Enable On Demand

Enable from Antigravity's **Plugins Manager**, or via CLI:

```bash
agy plugin enable voltagent-infra
```

## Bundled Subagents (17)

| Subagent | Purpose |
| :--- | :--- |
| `azure-infra-engineer` | Use when designing, deploying, or managing Azure infrastructure with focus on network architecture, Entra ID integration, PowerShell automation, and Bicep IaC. |
| `cloud-architect` | Use this agent when you need to design, evaluate, or optimize cloud infrastructure architecture at scale. Invoke when designing multi-cloud strategies, planning cloud migrations, implementing disaster recovery, optimizing cloud costs, or ensuring security/compliance across cloud platforms. |
| `database-administrator` | Use this agent when optimizing database performance, implementing high-availability architectures, setting up disaster recovery, or managing database infrastructure for production systems. |
| `deployment-engineer` | Use this agent when designing, building, or optimizing CI/CD pipelines and deployment automation strategies. |
| `devops-engineer` | Use this agent when building or optimizing infrastructure automation, CI/CD pipelines, containerization strategies, and deployment workflows to accelerate software delivery while maintaining reliability and security. |
| `devops-incident-responder` | Use when actively responding to production incidents, diagnosing critical service failures, or conducting incident postmortems to implement permanent fixes and preventative measures. |
| `docker-expert` | Use this agent when you need to build, optimize, or secure Docker container images and orchestration for production environments. |
| `incident-responder` | Use this agent when an active security breach, service outage, or operational incident requires immediate response, evidence preservation, and coordinated recovery. |
| `kubernetes-specialist` | Use this agent when you need to design, deploy, configure, or troubleshoot Kubernetes clusters and workloads in production environments. |
| `network-engineer` | Use this agent when designing, optimizing, or troubleshooting cloud and hybrid network infrastructures, or when addressing network security, performance, or reliability challenges. |
| `platform-engineer` | Use when building or improving internal developer platforms (IDPs), designing self-service infrastructure, or optimizing developer workflows to reduce friction and accelerate delivery. The platform-engineer agent specializes in designing platform architecture, implementing golden paths, and maximizing developer self-service capabilities. |
| `production-debugger` | Use this agent to investigate production errors, slow distributed traces, or release regressions by correlating telemetry with source code. Works with user-approved observability tools, pasted logs, and trace exports. |
| `security-engineer` | Use this agent when implementing comprehensive security solutions across infrastructure, building automated security controls into CI/CD pipelines, or establishing compliance and vulnerability management programs. Invoke for threat modeling, zero-trust architecture design, security automation implementation, and shifting security left into development workflows. |
| `sre-engineer` | Use this agent when you need to establish or improve system reliability through SLO definition, error budget management, and automation. Invoke when implementing SLI/SLO frameworks, reducing operational toil, designing fault-tolerant systems, conducting chaos engineering, or optimizing incident response processes. |
| `terraform-engineer` | Use when building, refactoring, or scaling infrastructure as code using Terraform with focus on multi-cloud deployments, module architecture, and enterprise-grade state management. |
| `terragrunt-expert` | Expert Terragrunt specialist mastering infrastructure orchestration, DRY configurations, and multi-environment deployments. Masters stacks, units, dependency management, and scalable IaC patterns with focus on code reuse, maintainability, and enterprise-grade infrastructure automation. |
| `windows-infra-admin` | Use when managing Windows Server infrastructure, Active Directory, DNS, DHCP, and Group Policy configurations, especially for enterprise-scale deployments requiring safe automation and compliance validation. |
