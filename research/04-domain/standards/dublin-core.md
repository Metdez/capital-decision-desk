---
title: Dublin Core (DCMI Terms) for document metadata
type: standard
domain: cross
confidence: LOW
sources: [https://www.dublincore.org/specifications/dublin-core/dcmi-terms/]
related: [./prov-o.md, ./schema-org.md]
updated: 2026-12-05
---

# Dublin Core

**What it is (from memory, not re-verified this session).** DCMI metadata vocabulary: 15 classic elements (title, creator, subject, description, publisher, contributor, date, type, format, identifier, source, language, relation, coverage, rights) plus extended `dcterms:` properties (`dcterms:created`, `dcterms:modified`, `dcterms:isPartOf`, `dcterms:license`, `dcterms:source`). ISO 15836 (unverified). Namespace `http://purl.org/dc/terms/`. Spec page: https://www.dublincore.org/specifications/dublin-core/dcmi-terms/.

**Fit.** Describe each ingested **document** (inspection PDF, FCA, MSBA chart, meeting minutes): `dcterms:title`, `dcterms:source` (URL), `dcterms:created`, `dcterms:publisher`, `dcterms:license`. The data's `SOURCES.csv` already holds similar fields.

## Use in a 1-day build
**Use the term names for document fields** (free, zero cost). PROV-O covers who/what/when processing; Dublin Core covers what the document is.

## Open questions
- Not verified against the live DCMI page; terms list above is from memory.
- `SOURCES.csv` columns were not compared to DC.
