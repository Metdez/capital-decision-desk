---
title: lakeFS
type: repo-eval
domain: platform
confidence: MEDIUM
sources: ['https://github.com/treeverse/lakeFS', 'https://raw.githubusercontent.com/treeverse/lakeFS/master/LICENSE', 'gh api verification run 2026-12-05']
related: [../comparison.md, ../recommendation.md, ../reference-architecture.md]
updated: 2026-12-05
---

# lakeFS

**Verdict: SKIP** | Layer: versioning | Foundry equivalent: Foundry dataset branching over object storage

> **LICENSE FLAG: not permissive/OSI-standard.** BSL 1.1. Procurement risk for government adoption.

| Repo | Stars | License | Last push | Language | Archived |
|---|---|---|---|---|---|
| [treeverse/lakeFS](https://github.com/treeverse/lakeFS) | 5,601 | BSL 1.1 | 2026-12-03 | Go | no |

Numbers from `gh api repos/treeverse/lakeFS` on 2026-12-05 (license column reconciled against the LICENSE file where GitHub showed NOASSERTION).

## What it is
Git-like branches, commits and merges over an object store (S3-compatible), with hooks and an S3 gateway.

## Fit for our data (about 330 MB of CSV, 2 SQLite DBs, about 170 PDFs; small data, government buyer)
Does the Foundry branch-and-merge job for file-based data lakes. But the repo LICENSE file reads Business Source License 1.1, and GitHub reports NOASSERTION. That is NOT permissive; it is a procurement red flag for government. Needs an object store and Postgres or KV backend: too heavy for 330 MB.

## Risks and gaps
BSL 1.1 (source-available, converts to Apache later per BSL terms; verify the change date in the LICENSE before any use). Overkill at this size.

## Sources
- https://github.com/treeverse/lakeFS
- https://raw.githubusercontent.com/treeverse/lakeFS/master/LICENSE

## Open questions
- Not verified by running it on our files; check install friction on the hackathon laptops.
- Confirm current license text and release status again before any procurement paperwork.
