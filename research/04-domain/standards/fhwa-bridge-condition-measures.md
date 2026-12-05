---
title: FHWA Good/Fair/Poor and "structurally deficient" definitions
type: standard
domain: bridges
confidence: HIGH
sources: [https://www.congress.gov/crs_external_products/R/PDF/R44459/R44459.7.pdf, https://www.fhwa.dot.gov/bridge/snbi/snbi_march_2022_publication.pdf, https://bridgereportcard.com/guides/how-bridges-are-rated, https://ifactoryapp.com/industries/infrastructure-management/structurally-deficient-bridge-program-prioritization]
related: [./nbi-snbi.md, ./nbis-23-cfr-650.md, ./mapping-to-hackathon-data.md]
updated: 2026-12-05
---

# Good / Fair / Poor and structurally deficient

**Rule.** Each major component is rated 0-9 (9 excellent ... 0 failed; N not applicable). A bridge's classification is its **lowest** rating among deck, superstructure, substructure, and culvert:
| Lowest rating | Class | Our column value |
|---|---|---|
| 7-9 | Good | `BRIDGE_CONDITION = G` |
| 5-6 | Fair | `F` |
| 0-4 | Poor | `P` |
Source: CRS report R44459 and the SNBI definition of B.C.12 (lowest of B.C.01-04).

**Structurally deficient (SD).** Historical term for bridges with a major component rated 4 or less (or inadequate waterway opening). FHWA stopped using SD in public tables after the 2017 performance-measures rule and now says "Poor". Popular sources treat them as equivalent; a precise statement: SD was also triggered by appraisal items (Items 67/71), so the two are not strictly identical (unverified detail; check before claiming equality). Poor is not "unsafe".

**Discrepancy to resolve.** Our dictionary says `BRIDGE_CONDITION` is the lowest of "items 58-62" which would include Item 61 channel. The FHWA rule excludes channel (61). Test: count rows where `CHANNEL_COND_061` is the unique minimum and the class differs.

**Derivable rules for the agent layer (mark as derived):**
- `LOWEST_RATING` column already exists in `DERIVED_bridges.csv`.
- Poor bridges trigger interval cap 24 months (see [nbis-23-cfr-650](./nbis-23-cfr-650.md)).
- Component rating 2 or less = critical finding trigger.

## Machine-readable artifacts
None needed; it is a 3-line function.

## Use in a 1-day build
**Adopt now.** Implement as a documented function with citation in the audit trail.

## Open questions
- Whether SD and Poor differ for Massachusetts bridges in our 200-row set (appraisal items 67/71 involved).
