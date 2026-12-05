---
title: Versioning, branching and transactions (data platform sub-layer)
type: hub
domain: platform
confidence: MEDIUM
sources: [gh api verification 2026-12-05]
related: [../README.md, ../comparison.md]
updated: 2026-12-05
---

# Versioning, branching and transactions

- [Apache Iceberg + Project Nessie](iceberg-nessie.md): **SKIP**. Foundry equivalent: Foundry dataset branches (Nessie) + open table format (Iceberg)
- [Dolt](dolt.md): **PICK**. Foundry equivalent: Foundry dataset branching + transactions (closest functional match)
- [lakeFS](lakefs.md): **SKIP**. Foundry equivalent: Foundry dataset branching over object storage

## Open questions
- See each file; none were load-tested on the real files.
