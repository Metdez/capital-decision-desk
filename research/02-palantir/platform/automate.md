---
title: Automate (rules, alerts, scheduled and triggered effects)
type: concept
domain: platform
confidence: HIGH
sources: [https://www.palantir.com/docs/foundry/automate/overview/, https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm]
related: [action-types.md, aip-logic.md, aip-agent-studio.md, ontology-core.md]
updated: 2026-12-05
---

# Automate

Business-automation app (replaces Object Monitoring). Define **conditions** checked continuously or on a schedule, plus **effects** that fire when met ([overview](https://www.palantir.com/docs/foundry/automate/overview/)).
- Conditions: time ("every Monday 9 AM"), object data ("new Alert with priority high"), combined, or dataset updated; also aggregate thresholds on watched searches.
- Effects: Action (including via webhooks to external systems), Function (beta), AIP Logic function, Notification (email/platform, attachments), Fallback effects ([platform summary](https://palantir.com/docs/foundry/getting-started/foundry-platform-summary-llm)).
- Uses: digests and PDF reports, data alerting, workflow automation, auto-remediation of anomalies, applying suggested actions. Logic edits can be applied automatically or staged for human review.

## Open-source equivalent candidates
Temporal, Apache Airflow, Dagster sensors, Prefect, n8n, Windmill, Kestra, Apprise (notifications), Alertmanager, Debezium + Kafka triggers, Postgres LISTEN/NOTIFY, pg_cron.

## Open questions
- Evaluation cadence guarantees and dedup of repeated triggers not verified.
