---
title: 04-domain hub — standards to align with and extra public data
type: hub
domain: cross
confidence: MEDIUM
sources: []
related: [../01-data/README.md, ../06-council/unified-ontology.md]
updated: 2026-12-05
---

# 04-domain: standards and outside data

| Folder | Holds | Start with |
|---|---|---|
| [standards/README.md](standards/README.md) | 23 standards (NBI/SNBI, NBIS, AASHTO elements, MSBA 963 CMR 2, UNIFORMAT II, FCI, BERDO, PROV-O, Brick, IFC...) mapped to hackathon columns | [recommended-alignment.md](standards/recommended-alignment.md), [mapping-to-hackathon-data.md](standards/mapping-to-hackathon-data.md), [prov-o.md](standards/prov-o.md) |
| [external-data/README.md](external-data/README.md) | Extra public data, endpoints tested live, join rates measured | [top-10.md](external-data/top-10.md) |

## Headline findings
- **Adopt PROV-O for provenance:** every AI-extracted fact links to source document, extraction run, model, and approving human.
- **NBIS rules are agent guardrails:** critical finding (rating ≤ 2) → escalation; interval caps for poor/fair (from secondary sources: verify).
- **BERDO** turns school emissions into a dollar exposure (3.9 kgCO2e/sf/yr limit for education 2025–29; ACP $234/t: secondary source, verify).
- **Best extra data:** MassDOT live Bridges layer joins 200/200 (≈10 status mismatches vs NBI); Climate Ready Boston flood layer puts 12/141 schools in the 36" SLR zone; DESE E2C datasets join on the school code; Boston permits give real work history for 124/141 schools.

## Open questions
- Primary-source checks still needed for NBIS interval caps, BERDO limits and ACP.
