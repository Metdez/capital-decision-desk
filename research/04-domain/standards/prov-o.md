---
title: PROV-O (W3C provenance ontology) for audit trails of AI-extracted facts
type: standard
domain: cross
confidence: HIGH
sources: [https://www.w3.org/ns/prov-o.ttl, https://www.w3.org/ns/prov.ttl, https://casrai.org/dictionary/term/prov-o, https://github.com/trungdong/prov, https://github.com/w3c/prov]
related: [./recommended-alignment.md, ./dublin-core.md, ./nbis-23-cfr-650.md, ./mapping-to-hackathon-data.md]
updated: 2026-12-05
---

# PROV-O

**What it is.** W3C Recommendation (30 April 2013): OWL2 ontology for provenance. Three core classes: `prov:Entity` (a thing: a fact, a document, a dataset row), `prov:Activity` (something that happens: an extraction run, a human review), `prov:Agent` (who/what is responsible: a model, a person, a software). Key relations: `prov:wasGeneratedBy`, `prov:used`, `prov:wasAssociatedWith`, `prov:wasAttributedTo`, `prov:wasDerivedFrom`, `prov:actedOnBehalfOf`, plus time via `prov:startedAtTime`, `prov:endedAtTime`, `prov:generatedAtTime`.
**Artifacts (verified reachable 2026-12-05):** ontology Turtle at https://www.w3.org/ns/prov-o.ttl; Python `prov` library [trungdong/prov](https://github.com/trungdong/prov) (MIT, 149 stars, pushed 2026-12-04) reads/writes PROV-JSON/RDF/XML. rdflib ships a PROV namespace (from memory, verify).

## Why this is the most valuable standard for government adoption (20% rubric)
Every AI-extracted number (e.g. "bearing rated 4 in inspection report X, page 6") becomes an `Entity` (the fact) that `wasDerivedFrom` the source document `Entity` (the PDF in `docs/PUBLIC_inspection_reports`, or SIMULATED report), `wasGeneratedBy` an extraction `Activity` that `used` the PDF and `wasAssociatedWith` a model `Agent` (model id, prompt version). A human approval is another `Activity` with a person `Agent`, and the approved Action (e.g. schedule repair) `wasDerivedFrom` the approved fact. This directly answers "auditability" and "human sign-off".

## Minimal pattern (Turtle sketch, illustrative)
```turtle
:fact123 a prov:Entity ;
    :claim "B.C.07 bearings rating = 4" ;
    prov:wasDerivedFrom :report_ashfield_A-13-015_2025 ;      # source doc, page in :locator
    prov:wasGeneratedBy :extractRun_881 ;
    :confidence 0.82 .
:extractRun_881 a prov:Activity ; prov:used :report_ashfield_A-13-015_2025 ;
    prov:wasAssociatedWith :agent_model_x ; prov:startedAtTime "2026-12-05T10:00:00Z"^^xsd:dateTime .
:review_55 a prov:Activity ; prov:used :fact123 ; prov:wasAssociatedWith :person_engineer_7 ;
    :outcome "approved" .
```
`:claim`, `:confidence`, `:locator` are our own properties (PROV has no confidence term). Mark `SIMULATED_` sources with a `:provenanceClass` (PUBLIC/DERIVED/SIMULATED) so simulated facts never look real.

## Use in a 1-day build
**Adopt now, minimal.** Table `provenance(fact_id, source_doc, page, extraction_run, agent, confidence, reviewed_by, reviewed_at, outcome)` with PROV-O names in comments and an optional JSON-LD export. No triplestore needed.

## Open questions
- Granularity: per cell, per row, or per report-extraction record? Recommend per extracted claim.
- Whether to also record prompts/model versions (PROV Plan / `prov:Plan`) for reproducibility.
