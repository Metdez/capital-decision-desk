---
title: AIP bootcamp examples and Document Intelligence relevant to inspections and work orders
type: case-study
domain: cross
confidence: MEDIUM
sources:
  - https://blog.palantir.com/deploying-full-spectrum-ai-in-days-how-aip-bootcamps-work-21829ec8d560
  - https://askpalantir.com/pages/what-is-a-palantir-aip-bootcamp.html
  - https://pal4c.com/palantir-document-intelligence
  - https://www.youtube.com/watch?v=tLRP3UhXH6Y
related:
  - ./patterns.md
  - ./README.md
updated: 2026-12-05
---

# AIP bootcamps and document extraction

## How a bootcamp works

1 to 5 days, customer SMEs plus Palantir forward-deployed engineers, working on the customer's real data to a working prototype. Typical stages: prep, connect data and build the Ontology, build the app, demo and decision ([Ask Palantir](https://askpalantir.com/pages/what-is-a-palantir-aip-bootcamp.html), secondary). Palantir's own post lists examples ([Palantir blog, Oct 2023](https://blog.palantir.com/deploying-full-spectrum-ai-in-days-how-aip-bootcamps-work-21829ec8d560)):

| Bootcamp use case | Relevance to us |
|---|---|
| Infrastructure projects and management: integrates design, engineering and operating assets into a dependency model | Capital planning sequencing |
| Quality and claims management: parses and connects claims and defects, "rapid triage, root cause, remediation" | Inspection report triage |
| Front-line engineers and operators: AIP in the hands of field technicians to diagnose and repair | Inspector field assistant |
| Dynamic scheduling (flights, trains, providers) | Crew calendars, inspection scheduling |
| Customer service with captured expert feedback loop | Human review that improves the system |

Named customers in that post are keynote speakers (J.D. Power, Jacobs, Eaton, HCA, Komatsu) with no numbers on the page.

## AIP Document Intelligence (the piece for scanned inspection reports)

Foundry app to extract text, tables and checkboxes from PDFs. Loop: **extract -> evaluate (VLM scoring) -> chunk -> deploy** as a Python transform or per-page function. Methods: raw text (digital PDFs), OCR, layout-aware OCR, generative AI ([pal4c](https://pal4c.com/palantir-document-intelligence)). A third-party tutorial on synthetic documents (manual, invoice, a noisy scanned move-out inspection report) found plain OCR failed silently on the scan and a vision-language model fixed it ([YouTube lesson](https://www.youtube.com/watch?v=tLRP3UhXH6Y)). Another part uses an LLM only to copy printed values into a 13-field struct while ordinary transforms do the arithmetic.

## What we can copy

- Cheapest-method-first extraction with a quality score, then a VLM fallback for scans. Do arithmetic in code, not in the LLM.
- Every extracted field links back to its page and bounding box for human review (Enlaye's "corroborate with sources" posture; see [competitors](./competitors.md)).

## Open questions

- Palantir-published bootcamp outcome metrics for field inspection: not found.
