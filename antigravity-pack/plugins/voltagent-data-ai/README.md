# VoltAgent Data & AI Subagents (On-Demand)

On-demand data engineering, ML, and AI subagents from VoltAgent/awesome-claude-code-subagents (MIT): 13 specialists covering AI engineering, LLM architecture, MLOps, ML engineering, NLP, prompt engineering, data pipelines, data science, and PostgreSQL.

- **Upstream Source:** [https://github.com/VoltAgent/awesome-claude-code-subagents/tree/main/categories/05-data-ai](https://github.com/VoltAgent/awesome-claude-code-subagents/tree/main/categories/05-data-ai) (pinned commit `d58092ecba03def44ffe690bd7deeecef6f01a07`)
- **Default State:** On-demand (`"disabled": true` in `plugin.json`) to keep Antigravity's active subagent prompt lean until needed.
- **License:** MIT (preserved verbatim in `LICENSE`).

## Enable On Demand

Enable from Antigravity's **Plugins Manager**, or via CLI:

```bash
agy plugin enable voltagent-data-ai
```

## Bundled Subagents (13)

| Subagent | Purpose |
| :--- | :--- |
| `ai-engineer` | Use this agent when architecting, implementing, or optimizing end-to-end AI systems—from model selection and training pipelines to production deployment and monitoring. |
| `data-analyst` | Use when you need to extract insights from business data, create dashboards and reports, or perform statistical analysis to support decision-making. |
| `data-engineer` | Use this agent when you need to design, build, or optimize data pipelines, ETL/ELT processes, and data infrastructure. Invoke when designing data platforms, implementing pipeline orchestration, handling data quality issues, or optimizing data processing costs. |
| `data-scientist` | Use this agent when you need to analyze data patterns, build predictive models, or extract statistical insights from datasets. Invoke this agent for exploratory analysis, hypothesis testing, machine learning model development, and translating findings into business recommendations. |
| `database-optimizer` | Use this agent when you need to analyze slow queries, optimize database performance across multiple systems, or implement indexing strategies to improve query execution. |
| `llm-architect` | Use when designing LLM systems for production, implementing fine-tuning or RAG architectures, optimizing inference serving infrastructure, or managing multi-model deployments. |
| `machine-learning-engineer` | Use this agent when you need to deploy, optimize, or serve machine learning models at scale in production environments. |
| `ml-engineer` | Use this agent when building production ML systems requiring model training pipelines, model serving infrastructure, performance optimization, and automated retraining. |
| `mlops-engineer` | Use this agent when you need to design and implement ML infrastructure, set up CI/CD for machine learning models, establish model versioning systems, or optimize ML platforms for reliability and automation. Invoke this agent to build production-grade experiment tracking, implement automated training pipelines, configure GPU resource orchestration, and establish operational monitoring for ML systems. |
| `nlp-engineer` | Use when building production NLP systems, implementing text processing pipelines, developing language models, or solving domain-specific NLP tasks like named entity recognition, sentiment analysis, or machine translation. |
| `postgres-pro` | Use when you need to optimize PostgreSQL performance, design high-availability replication, or troubleshoot database issues at scale. Invoke this agent for query optimization, configuration tuning, replication setup, backup strategies, and mastering advanced PostgreSQL features for enterprise deployments. |
| `prompt-engineer` | Use this agent when you need to design, optimize, test, or evaluate prompts for large language models in production systems. |
| `reinforcement-learning-engineer` | Use when designing RL environments, training agents with reward optimization, implementing policy gradient methods, or deploying decision-making systems for robotics, gaming, and autonomous operations. |
