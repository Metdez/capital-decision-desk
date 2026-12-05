---
title: schema.org (School, Bridge, Place)
type: standard
domain: cross
confidence: HIGH
sources: [https://schema.org/School, https://schema.org/Bridge, https://schema.org/EducationalOrganization, https://schema.org/docs/full.html, https://github.com/schemaorg/schemaorg]
related: [./ed-fi-ceds-nces.md, ./geosparql.md, ./dublin-core.md]
updated: 2026-12-05
---

# schema.org

- `School` is in two hierarchies: Thing > Place > CivicStructure > EducationalOrganization > School, and Thing > Organization > EducationalOrganization > School. Subtypes include ElementarySchool, MiddleSchool, HighSchool, Preschool. `SchoolDistrict` is an AdministrativeArea (full hierarchy page).
- `Bridge` exists under CivicStructure (Thing > Place > CivicStructure > Bridge); schema.org page shows only inherited CivicStructure/Place properties (e.g. `geo`, `address`, `openingHours`), nothing bridge-specific, and usage is under 1K domains.
- Repo [schemaorg/schemaorg](https://github.com/schemaorg/schemaorg): Apache-2.0, 6,329 stars, pushed 2026-12-03. JSON-LD vocabulary download available at schema.org (HTTP 200 checked for the current JSON-LD file).

## Fit
Good for **exported JSON-LD** of public pages (School: `name`, `address`, `geo`, `identifier`, `parentOrganization`, `numberOfEmployees`; Bridge: `geo`, `name`, `address`). Cheap, widely understood. Not an engineering model.

## Use in a 1-day build
**Cheap "interop badge":** an API endpoint that emits `application/ld+json` with `@type: School`/`Bridge`, `identifier` = DESE code or Item 8 structure number, and `geo` as WGS84 (convert Item 16/17 first). Optional.

## Open questions
- `PropertyValue` conventions for carrying `STRUCTURE_NUMBER_008` as `identifier` (propertyID) not decided.
