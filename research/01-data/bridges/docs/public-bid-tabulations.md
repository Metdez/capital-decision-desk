---
title: PUBLIC bid tabulations (3 MassDOT bridge contracts, 2026)
type: document-set
domain: bridges
confidence: HIGH
sources:
  - ../../../../Grokathon-main/data/bridges/docs/PUBLIC_bid_tabulations/
  - ../../../../Grokathon-main/data/bridges/DERIVED_unit_costs.csv
  - ../../../../Grokathon-main/data/bridges/SOURCES.csv
related:
  - ./README.md
  - ./bid-tabs-to-costs.md
  - ./public-inspection-reports.md
  - ../README.md
updated: 2026-12-05
---

# PUBLIC bid tabulations

**Provenance: PUBLIC.** MassDOT Board "Staff Summary" packets with the Highway Division bid reports attached (CMS reports). URLs in SOURCES.csv. The parsed table is [DERIVED_unit_costs.csv](../../../../Grokathon-main/data/bridges/DERIVED_unit_costs.csv); this note describes the source PDFs.

## The three contracts
| File | Contract and project | Awardee and amount | Facts |
|---|---|---|---|
| `revere_R-05-015_2026-10-21.pdf` (55 pp) | Contract 136414, project 612184, District 4; bridge R-05-015 Revere Beach Parkway over Broadway | MIG Corporation, $17,867,504.50, 1,302 days; 6 bids from $17.87M to $25.97M; **4.15% above** office estimate $17,155,893.40 (p1) | Built 1930, widened 1958. Budget add-ons: contingency 15%, construction engineering 5% (p1) |
| `bernardston_B-10-001_2026-10-21.pdf` (47 pp) | Contract 136484, project 612159, District 2; replace B-10-001 (Route 10 over Fall River), deck replacement B-10-018 (Route 10 over I-91) | New England Infrastructure Inc, $31,775,000.00, 1,958 days; 3 bidders ($31.8M, $36.0M, $40.4M); **4.6% below** estimate $33,314,870.00 | Contingency 10%, CE 5% |
| `deerfield_D-06-001_2026-07-15.pdf` (27 pp) | Contract 608634-134590, D-06-001 Upper Road over Deerfield River | Northern Construction Service LLC, $21,632,509.00, 1,799 days; **91.42%** of estimate $23,663,072 | 4-span, 371 ft, built 1949, posted 17/21/25 tons; staff summary cites the "July 11, 2024 Routine Inspection Report" for deck fair, superstructure satisfactory, substructure fair (p1) |

## Structure of each PDF
1. Staff summary (3 to 4 pages): purpose, program budget table (bid, contingency, construction engineering, specialty services, traffic police, trainees), discussion, procurement, recommendation, approvals (signature chain: Deputy Director Project Management, Deputy Chief Project Development, CFO, General Counsel, Secretary/CEO; Revere p3).
2. **Bid Average** pages (Revere pp. 4-10, Bernardston pp. 4-12, Deerfield pp. 19-27): per pay item, `Item #, Quantity, Units, Description, Office Estimate, Low Bid, Average 2 thru 5`. This is what DERIVED_unit_costs holds.
3. **Bids Opened** page: bidder names, addresses, totals, DBE/MWBE/SDVOB goals.
4. **Bid Tabulations** pages (Revere pp. 12-55): one column pair per bidder (unit price and amount) for every item. **Not in DERIVED_unit_costs**; only the low bid and the average of bids 2 through 5 are kept.
5. Deerfield only: "Bid assessment" block comparing office estimate, low bid and % of estimate, plus items the Construction Section flagged as low or high (staff summary).

## Integrity check I ran
Counting item rows on the Bid Average pages gives 169 (Revere), 227 (Bernardston) and 157 (Deerfield), exactly the CSV row counts per source (553 total). Summing quantity x low-bid unit price per source reproduces the contract amounts to the dollar ($17,867,504 / $31,775,000 / $21,632,509) and quantity x office-estimate reproduces the estimates for Revere ($17,155,893) and Bernardston ($33,314,870); Deerfield reproduces $23,663,072. The parse is complete and exact for these 3 files.

## Link to bridges
None of the 3 bridges (R-05-015, B-10-001/B-10-018, D-06-001) is in the 200: Revere, Bernardston and Deerfield have no rows in DERIVED_bridges. The pay-item prices apply by analogy (same state spec), not by structure number. The only identifier overlap is the bridge number printed inside item descriptions, for example "DEMOLITION OF SUPERSTRUCTURE OF BRIDGE NO. R-05-015 (4DD)" and "CONTROL OF WATER - STRUCTURE NO. R-05-015 (CPJ)" where the three-letter code in brackets is a BIN. Item 114.1 demolition: office estimate $430,000 vs low bid $1,120,000 (Revere) is a good example of how far a lump-sum estimate can miss.

## Owner decisions it informs
Capital budgeting and unit-cost estimating for replacement and repair; "bid vs estimate" risk (Revere +4.15%, Bernardston -4.6%, Deerfield -8.6%); contingency percentages (10 to 15%) and construction engineering (5%). Board approval is the Action (Staff Summary approval chain).

## Open questions
- The files carry 2026 dates and the data was downloaded 2026-12-03; I did not re-fetch the source URLs.
- Deerfield bidder count was not extracted.
- Whether the "Average 2 thru 5" column excludes the low bid and the highest bid only on contracts with 6 bids is not documented; with 3 bidders the "average" is of the other two.
