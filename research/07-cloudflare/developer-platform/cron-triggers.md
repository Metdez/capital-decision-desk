---
title: Cron Triggers
type: concept
domain: platform
confidence: HIGH
sources: [https://developers.cloudflare.com/workers/platform/limits/, https://developers.cloudflare.com/workers/configuration/cron-triggers/]
related: [workers.md, workflows.md, queues.md]
updated: 2026-12-05
---

# Cron Triggers

**What:** Schedule a Worker `scheduled()` handler by cron expression. GA. Limits: 5 triggers per account Free, 1,000 Paid; CPU 10 ms Free, up to 5 min (30 s default) for intervals under 1 hour and up to 15 min for intervals of 1 hour or more; wall 15 min. Billed as normal Workers requests/CPU.

## Use for us
Nightly refresh of derived tables (risk scores, inspection-overdue flags), re-pulling public MassDOT data. Start [workflows.md](workflows.md) from the cron for long jobs.

## Open questions
- None significant.
