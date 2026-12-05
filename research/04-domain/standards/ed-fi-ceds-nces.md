---
title: Ed-Fi, CEDS and NCES school identifiers
type: standard
domain: schools
confidence: MEDIUM
sources: [https://nces.ed.gov/ccd/psadd.asp, https://nces.ed.gov/ccd/aadd.asp, https://docs.ed-fi.org/reference/data-exchange/data-standard/3/model-reference/education-organization-domain/overview, https://docs.ed-fi.org/reference/data-exchange/api-guidelines/design-and-implementation-guidelines/api-design-guidelines/resources, https://github.com/Ed-Fi-Alliance-OSS/Ed-Fi-Standard/releases, https://github.com/CEDStandards/CEDS-Elements]
related: [./schema-org.md, ./mapping-to-hackathon-data.md, ./msba-963-cmr-2.md]
updated: 2026-12-05
---

# Ed-Fi, CEDS, NCES IDs

## NCES IDs (verified, nces.ed.gov/ccd)
- **LEAID** (district): 7 digits, first 2 = state FIPS (Massachusetts 25). **NCES School ID**: 12 digits = 7-digit district + 5-digit school. Source: CCD name-and-address file docs.
- Our data uses **DESE codes** instead: `PUBLIC_schools_directory.SCHID`, `DIST_CODE`; `DERIVED_school_buildings.DESE_SCHOOL_CODE`; enrollment `org_code`, `dist_code` (8-digit MA codes, 8 digits is from memory/sample, unverified). NCES IDs are **not in the hackathon files**; a crosswalk would have to come from CCD (not fetched). Boston's DESE district code 00350000 (BPS) appears consistent with `DOE_ID 350302` in BuildBPS (`350` = Boston, `302` = school): partially verified from the dictionary example only.

## Ed-Fi
- Ed-Fi Data Standard: **v6.0.0** (released 2025; successor to v5.2; changes demographics/contacts and assessment models) and v5.x active through SY2027-28 (Ed-Fi docs / GitHub releases). Repos: [Ed-Fi-Standard](https://github.com/Ed-Fi-Alliance-OSS/Ed-Fi-Standard) (Apache-2.0, pushed 2026-12-04), [Ed-Fi-ODS](https://github.com/Ed-Fi-Alliance-OSS/Ed-Fi-ODS) (Apache-2.0).
- Key modelling idea we can borrow: abstract **EducationOrganization** with concrete **StateEducationAgency > LocalEducationAgency > School**, each with an `*Id` in one unique id space (`schoolId`, `localEducationAgencyId`). Map: BPS = LocalEducationAgency, each BuildBPS school = School.
- Ed-Fi is **student-centric**; we have only aggregate enrollment, so we use only the org hierarchy and enrollment counts by grade.

## CEDS
- NCES-led vocabulary; current version 13 per one secondary source (unverified; check). Repo [CEDStandards/CEDS-Elements](https://github.com/CEDStandards/CEDS-Elements) (Apache-2.0, pushed 2026-11-02). Data Group 529 = School identifier (NCES), 1 = LEA identifier (NCES), 531 = school operational status (CEDS Using-CEDS slides).
- Enrollment columns `pk_cnt, k_cnt, g1_cnt..g12_cnt, sp_cnt, li_cnt (low income), el_cnt, swd_cnt` correspond to CEDS grade level and subgroup concepts; no direct need to adopt.

## Use in a 1-day build
**Borrow Ed-Fi's org hierarchy and id naming only.** Carry both DESE code and (later) NCES ID on `School`. Skip student-level standards: no student data, and privacy is a plus.

## Open questions
- NCES school-ID crosswalk for BPS (CCD file) not fetched.
- CEDS current version not verified on ceds.ed.gov.
