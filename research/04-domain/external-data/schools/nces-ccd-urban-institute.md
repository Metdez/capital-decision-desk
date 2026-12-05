---
title: NCES Common Core of Data via Urban Institute Education Data Portal
type: dataset
domain: schools
confidence: MEDIUM
sources: [https://educationdata.urban.org/documentation/, https://educationdata.urban.org/api/v1/schools/ccd/directory/2022/?fips=25&city_location=BOSTON]
related: [../README.md, ../../../../Grokathon-main/data/schools/PUBLIC_schools_directory.csv]
updated: 2026-12-05
---

# NCES CCD (Urban Institute API)

- Endpoint tested, **no key**: `https://educationdata.urban.org/api/v1/schools/ccd/directory/2022/?fips=25&city_location=BOSTON`. The response was about 2 MB (the `limit` parameter did not shrink it, so paginate and filter client-side). Fields include `ncessch_num`, lat/lon, grade range, charter/magnet flags, `state_leg_district`, congressional district; many fields (enrollment, free lunch) were null for the first row.
- Join: NCES school ID is not in the hackathon data; DESE code is. A crosswalk by name and address is needed.
- Value: **low**. It duplicates DESE and MassGIS, and adds only legislative and congressional districts (useful for advocacy framing). Skip for a one-day build unless a NCES ID is required for another source (e.g. EDGE school locations).

## Open questions
- Whether CCD includes a state-ID crosswalk field for DESE codes.
