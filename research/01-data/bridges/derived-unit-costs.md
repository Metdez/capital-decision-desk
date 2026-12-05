---
title: DERIVED_unit_costs.csv (MassDOT bid items and how to cost a repair)
type: dataset
domain: bridges
confidence: MEDIUM
sources: [../../../Grokathon-main/data/bridges/DERIVED_unit_costs.csv, ../../../Grokathon-main/data/bridges/SOURCES.csv, ../../../Grokathon-main/data/bridges/docs/PUBLIC_bid_tabulations]
related: [derived-elements.md, derived-projects.md, simulated-work-orders.md, entity-relationship.md, owner-questions.md, docs/README.md, README.md]
updated: 2026-12-05
---

# DERIVED_unit_costs.csv

**Provenance: DERIVED** (parsed from PDF) from three **real 2026 MassDOT board staff summaries** with bid tabulations. Parsing errors are possible: check the PDF in `docs/PUBLIC_bid_tabulations/` when a number matters (see [docs README](docs/README.md)). File: [DERIVED_unit_costs.csv](../../../Grokathon-main/data/bridges/DERIVED_unit_costs.csv).

- **Grain:** one pay item per contract. **Rows:** 553. **Contracts (3):** Deerfield D-06-001 (project 608634, District 2, bids opened 30 Jun 2026, 157 items), Revere R-05-015 (612184, District 4, 29 Sep 2026, 169 items), Bernardston B-10-001 + deck replacement B-10-018 (612159, District 2, 6 Oct 2026, 227 items). All three are **full bridge replacement** contracts.
- **Key:** (`project_id`, `item_no`) unique (0 duplicates). No bridge ID column, so there is **no key to any of the 200 bridges**.
- **Columns:** `source_pdf`, `project_id`, `project_description`, `district`, `bid_open_date`, `item_no` (MassDOT standard-specification pay item number as text with a trailing dot when there is no decimal, e.g. `101.`, `102.021`, `127.41`), `quantity`, `unit`, `item_description`, `office_estimate_unit` (engineer's estimate, $/unit), `low_bid_unit` (winning low bidder's $/unit), `avg_other_bids_unit` ($/unit average of the other bidders where reported; no blanks in this file).
- **Units (14):** EA 160, FT 133, CY 61, LS lump sum 48, TON 44, SY 36, SF 19, DAY 16, LB 12, HR 12, MO 3, MGL 3, GAL 3, A (acre, 3).
- Item numbers repeated across contracts: 56 item numbers (of 353 distinct) appear in all three, so a "same item, three prices" comparison covers about 16 percent of items.

## Computed price behaviour
- Low bid / office estimate per item: median **1.00**, 10th percentile 0.54, 90th percentile 2.0; 40% of items land within +/- 20%. Extremes exist: low bid 41x estimate (annual cover crop seeding), and 0.002x (Class B rock excavation, hazardous-waste disposal, flaggers at $1/unit against an estimate of $85-600).
- **Unbalanced bidding trap:** many "$1 per unit" bids on quantity-uncertain items (rock excavation, hazardous waste, flaggers) are strategic, not real prices. Do not use `low_bid_unit` below about 20 percent of the estimate as a cost.
- Extended totals computed as quantity x unit price: Deerfield low-bid items sum $21.6M vs estimate $23.7M; Bernardston $31.8M vs $33.3M; Revere $17.9M vs $17.2M. The big lump sums are the bridge structure itself (e.g. `BRIDGE STRUCTURE, BRIDGE NO. D-06-001` $8.56M estimate, $9.45M bid).
- The three contracts total 553 items but the **repair types in the work-order file are maintenance tasks** (clean drains, reseal joints, seal cracks). Almost none appear here. Matches exist only for guardrail, railing transitions, riprap, bearing anchor bolts, deck excavation and painting.

## How to cost a repair (worked method)
1. Pick the repair and the element it fixes (see [derived-elements.md](derived-elements.md)): e.g. collision guardrail repair (work order type "Repair guardrail / bridge railing after collision", est. 12 hours).
2. Map it to bid items by hand (no key exists): guardrail TL-2 single faced `620.12` ($/FT: estimate 36-40, low bid 32-35, other bids 34-48.5), tangent end treatment `627.82` ($/EA: 5,650-6,000 estimate, 5,500-6,000 low), transition to bridge rail `628.24` ($/EA: 6,100-7,000 estimate, 5,888-7,000 low).
3. Take the median of low bids per unit, multiply by quantity: 40 FT x $33.5 + 1 end treatment x $5,750 + 1 transition x $6,000 = about **$13,100** at 2026 replacement-contract unit prices.
4. Add allowances that are not in these items: traffic control, mobilization, police detail, contingency. These prices come from large contracts and probably understate small spot repairs. State the range (low, estimate, other bids), not a single point.
5. For work done by in-house crews (Closed work orders), cost is labour hours (`ACTUAL_HOURS`) not bid items; there is no labour rate or materials cost in the pack. A hybrid is needed: crew hours x assumed rate + materials from bid items. The hourly rate is **not in the data**.

Other mappings found in the file: deck partial-depth excavation `127.41` ($/CY 2,000-3,600 low), full-depth `127.4` ($/SY 600-800), bridge riprap `983.12` ($85-100/TON), dumped riprap `983.` ($120-160/TON), anchor bolt corrective action at bearings `913.21` ($1,000 estimate to $2,500 low to $4,284 other bids EA), jacking and shoring `106.88` ($10,000-18,000 EA), clean and paint steel bridge `961.201` (LS $1.4M-1.7M for one bridge).

## Owner questions
What does it cost to fix a joint, bearing or coating at a given bridge; are estimates in the project list ([derived-projects.md](derived-projects.md)) in line with bids; where do bidders differ most from the engineer's estimate (risk). See [owner-questions.md](owner-questions.md).

## Candidate object type
`BidItemPrice` (key project + item number) linked to a `CostCatalogItem` (item number, description, unit); `Project` for the contract. Link `RepairType -> CostCatalogItem` as a curated mapping (an Action-support table, not raw data).

## Open questions
- The pack has only three replacement contracts, so no price for joints, bearings or coatings as stand-alone repairs. Where can a larger MassDOT price-history file be found? (MassDOT publishes weighted-average bid price reports; location not verified here.)
- Are `avg_other_bids_unit` values averages of all other bidders, or of every bid including the winner? The data dictionary says "other bidders".
- Parsing quality: not verified against the PDFs row by row.
