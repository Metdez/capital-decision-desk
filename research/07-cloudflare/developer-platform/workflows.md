---
title: Workflows (durable execution)
type: concept
domain: platform
confidence: HIGH
sources: [https://developers.cloudflare.com/workflows/reference/limits/, https://developers.cloudflare.com/workers/platform/pricing/, https://blog.cloudflare.com/agents-week-in-review]
related: [durable-objects.md, queues.md, cron-triggers.md]
updated: 2026-12-05
---

# Workflows

**What:** Durable multi-step execution on Workers: `step.do`, `step.sleep` (up to 365 days), retries, waits for external events. GA. Control plane rearchitected in Agents Week 2026 for 50,000 concurrent instances and 300 creations/s.

## Limits (docs)
| | Free | Paid |
|---|---|---|
| Steps per workflow | 1,024 | 10,000 (configurable to 25,000) |
| Concurrent instances | 100 | 50,000 |
| Creation rate | 100/s | 300/s per account, 100/s per workflow |
| Queued instances | 100,000 | 2,000,000 |
| Completed state retention | 3 days | 30 days |
Scheduled workflows: up to 100 cron schedules per account.

## Pricing
Requests/CPU as Workers; storage 1 GB-month incl. then $0.20/GB-month; steps 500,000/month incl. then $0.80 per 100k. Step and storage billing not charged until a date in the Workflows billing changelog (pricing page).

## Use for us
Human-in-the-loop pipelines: ingest PDF -> extract -> validate -> pause for human approval (`waitForEvent`) -> write Action result. Matches "human sign-off" criterion.

## Open questions
- Exact `waitForEvent` timeout max.
