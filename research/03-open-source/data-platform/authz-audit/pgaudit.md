---
title: pgaudit (+ temporal tables / event log)
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/pgaudit/pgaudit', 'https://raw.githubusercontent.com/pgaudit/pgaudit/main/LICENSE', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# pgaudit (+ temporal tables / event log)

**Verdict: PICK** | Layer: authz audit | Foundry equivalent: Foundry audit log (who read or changed what)

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [pgaudit/pgaudit](https://github.com/pgaudit/pgaudit) | 1,738 | PostgreSQL License (permissive) | 2026-11-17 | C | no |

Numbers from `gh api repos/pgaudit/pgaudit` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
Postgres extension for session and object audit logging. For application-level audit (approvals, agent actions) use an append-only event table; temporal tables or Dolt history give row-versions.

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
A government-credible audit trail needs both: DB-level (pgaudit) and application-level (append-only `decision_events` with actor, action, object, before/after, hash chain optional). The Action sign-off log is the judged 'auditability' deliverable.

## Risks and gaps
GitHub reports NOASSERTION; the LICENSE file says PostgreSQL License (permissive). Requires superuser to install: not on all managed Postgres. Event sourcing is a pattern, not a library: we write the table.

## Sources
- https://github.com/pgaudit/pgaudit
- https://raw.githubusercontent.com/pgaudit/pgaudit/main/LICENSE

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
