---
title: MSBA data, EJScreen and other sources checked
type: dataset
domain: cross
confidence: MEDIUM
sources: [https://www.massschoolbuildings.org/programs/school_survey, https://massschoolbuildings.org/projects/reporting-for-projects/, https://envirodatagov.org/epa-removes-ejscreen-from-its-website, https://www.screening-tools.com/epa-ejscreen]
related: [../README.md, ../../../../Grokathon-main/data/schools/DERIVED_msba_project_list.csv]
updated: 2026-12-05
---

# MSBA, EJScreen and sources that did not pay off

- **MSBA School Survey 2025:** site visits to 1,548 buildings across 1,446 campuses (MSBA page). It is the statewide building-condition source, but the hackathon already ships the PDF in `context/`; no machine-readable per-building file was found. A "Reporting for Projects" page gives general cost data for MSBA-funded projects (cost per square foot benchmarks; **page not read in detail**, so unverified). Worth 15 minutes to extract cost benchmarks for the SIMULATED cost options.
- **MSBA enrollment methodology:** the MSBA's modified grade-to-grade cohort survival method is documented on its site; use it as the *defensible* method behind any enrollment projection (government adoption angle).
- **EPA EJScreen:** public access was removed 2025-02-05; Public Environmental Data Partners hosts a reconstruction of v2.3 and a Harvard Dataverse copy. Procurement and trust problem for a government-adoptable tool, so prefer the Climate Ready Boston social vulnerability layer. Not tested.
- **Not found:** public per-school air conditioning inventory, lead-in-water results by school, or school-level roof age. These stay SIMULATED or need BPS internal data.

## Open questions
- MSBA reporting page cost figures and update date.
- Whether CDC EJI is still published (not checked).
