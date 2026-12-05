---
title: From bid tabulations to repair cost estimates (DERIVED_unit_costs.csv)
type: concept
domain: bridges
confidence: MEDIUM
sources:
  - ../../../../Grokathon-main/data/bridges/DERIVED_unit_costs.csv
  - ../../../../Grokathon-main/data/bridges/docs/PUBLIC_bid_tabulations/
  - ../../../../Grokathon-main/data/bridges/docs/SIMULATED_inspection_reports/
  - ../../../../Grokathon-main/data/bridges/SIMULATED_work_orders.csv
related:
  - ./public-bid-tabulations.md
  - ./simulated-inspection-reports.md
  - ./public-inspection-reports.md
  - ./inspection-extraction-schema.md
  - ../derived-unit-costs.md
  - ../simulated-work-orders.md
  - ../README.md
updated: 2026-12-05
---

# Bid tabulations to repair cost estimates

**Provenance.** The three bid-tab PDFs are PUBLIC. `DERIVED_unit_costs.csv` is a DERIVED parse of them (553 rows, row counts match the PDFs exactly; see [public-bid-tabulations](./public-bid-tabulations.md)). The deficiency descriptions that would be priced are SIMULATED. Any dollar figure produced by joining them is therefore an **order-of-magnitude planning number, not an estimate a DBE could sign**. Column details live in [derived-unit-costs](../derived-unit-costs.md).

## Columns that matter
`item_no, item_description, unit, quantity, office_estimate_unit, low_bid_unit, avg_other_bids_unit`, plus `project_id`, `district`, `bid_open_date`. Three prices per item: the MassDOT office estimate, the winning (low) bid, and the average of the other bidders.

## What the three contracts are
| Project | Type | Low bid total |
|---|---|---|
| Revere 136414 | replacement-scale | $17,867,504.50 |
| Bernardston 136484 | replacement-scale | $31,775,000 |
| Deerfield 608634-134590 | replacement-scale | $21,632,509 |
None is one of the 200 bridges. They price full structure replacement or large rehabilitation, so most pay items are not repair-scale.

## Cautions before using unit prices
- **Lump sum dominates.** Items with unit LS or A are 60 to 78 percent of the low-bid totals (Revere 60, Bernardston 64, Deerfield 78). A lump-sum row has no per-unit price to reuse.
- **Wide spread.** Median low-bid/estimate ratio is 1.0, but about 20 percent of rows are above 1.5x and about 18 percent below 0.67x. Use the range (estimate, low, average) rather than one number.
- **Thin overlap.** 133 items appear in more than one project; 59 appear in all three. Everything else has a single price point.
- **Geography and scale.** Contracts are in eastern and western Massachusetts at project scale; small-bridge repair crews pay differently. No escalation index is supplied.

## Repair-scale pay items found
Unit prices shown as estimate / low bid / average of others (Bernardston first, then Deerfield where present).
| Item | Description | Unit | Prices |
|---|---|---|---|
| 127.4 | Deck excavation, full depth | SY | 1300 / 600 / 875; 3720 / 800 / 575 |
| 127.41 | Deck excavation, partial depth | CY | 4700 / 2000 / 3650; 5142 / 3600 / 2625 |
| 107.97 | Structural steel repairs | LB | 60 / 50 / 59.5 |
| 960.904 | Miscellaneous steel repairs | LB | 40 / 69 / 47.5 |
| 913.21 | Anchor bolt corrective action at bearings | EA | 1000 / 2500 / 4284.5 |
| 983 | Dumped riprap | TON | 125 / 160 / 104; 120 / 120 / 120 |
| 983.12 | Bridge riprap | TON | 100 / 85 / 98.5 |
| 909.5 | Rapid hardening cementitious products | CY | 2800 / 5000 / 2775 |
| 961.201 | Clean and paint steel bridge | LS | 1.4M / 1.624M / 1.7M |

**Missing entirely:** bearing replacement, expansion joint replacement or seal, scour countermeasures, concrete spall repair per SF, crack sealing. For these the bid tabs give no price.

## Mapping deficiencies to pay items (proposed, not validated)
The simulated deficiency descriptions are templated (25 distinct strings), so a lookup table is feasible.
| Deficiency family (simulated) | Candidate pay item | Unit conversion needed | Status |
|---|---|---|---|
| Deck delamination or partial-depth repair (SF) | 127.41 | SF x depth to CY | needs assumed depth |
| Deck full-depth repair (SF or SY) | 127.4 | SF to SY (divide by 9) | direct |
| Section loss, steel repair | 107.97 / 960.904 | member weight to LB | needs member data |
| Bearing anchor bolts | 913.21 | count to EA | direct |
| Scour, riprap placement | 983 / 983.12 | area x thickness to TON | needs assumptions |
| Painting | 961.201 | LS only | not unit-priced |
| Joint seal, bearing replacement, spalled concrete, cracking | none | none | no price in the bid tabs |

**Planted link.** B-16-044 (page 1) reads "Partial-depth deck repair required over 240 SF ... full-depth repair at 35 SY". This is the one simulated finding that names both quantities and maps straight to items 127.41 and 127.4. Using the Deerfield low-bid prices as a floor and the estimate as a ceiling gives a range, but the partial-depth quantity must be converted from SF to CY with an assumed depth. I did not compute a dollar figure; the depth assumption would drive it.

## Simulated quantities do not reconcile with geometry
B-16-061 lists 596 LF of railing on a 19.2 m (about 63 ft) structure. Deficiency quantities in the simulated reports are not derived from DERIVED_elements (only 15 of 141 coincide). Pricing them multiplies an unreliable quantity by a coarse price.

## Link to work orders
SIMULATED_work_orders WORK_TYPEs are maintenance tasks (clean drains, sweep debris, patch potholes, remove graffiti, reseal deck joint, repair guardrail after collision, remove debris at piers, seal deck cracks, install signs, spot-paint, clean and lubricate bearings, emergency shoring). There is no structural steel repair type, and crews D6-BRG1 and D6-BRG2 cannot do structural steel repair, bearing replacement or scour countermeasures (contract required). So Severe findings of those kinds route to **contracted** work priced from bid-tab-like unit costs, while Minor findings route to in-house crews ([simulated-work-orders](../simulated-work-orders.md)).

## Owner decisions it informs
`ProgramProject` (repair in house vs bundle into a contract), `ApproveRepairWorkOrder`, and the repair-versus-replace question for borderline bridges. For a repair-versus-replace comparison, the only real worked example in the data is the Plymouth 2010 assessment ([public-inspection-reports](./public-inspection-reports.md)).

## Open questions
- What price escalation applies from 2026 bid dates to a different year and region? Not in the data.
- What depth should partial-depth deck repair assume to convert SF to CY?
- Are bid-tab items with unit `A` (allowance) usable as unit prices at all? I treated them as lump sums.
- Can the 200 bridges be sized by deck area (NBI items 49, 52) to scale lump-sum items? Not attempted here.
