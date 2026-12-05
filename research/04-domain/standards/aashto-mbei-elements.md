---
title: AASHTO Manual for Bridge Element Inspection (MBEI) - elements, condition states, defects
type: standard
domain: bridges
confidence: MEDIUM
sources: [https://www.fhwa.dot.gov/bridge/pubs/Side-by-Side-Comparison-NBIS-Regulations-2022_508.pdf, https://dot.nj.gov/transportation/eng/structeval/pdf/BridgeElInsManual.pdf, https://vdot.virginia.gov/media/vdotvirginiagov/doing-business/technical-guidance-and-support/structure-and-bridge/VDOT-Suppl.-to-the-AASHTO-Manual-for-Bridge-Element-Inspection-2026_acc02232026_PM.pdf, https://ifactoryapp.com/industries/infrastructure-management/element-level-bridge-inspection-mbei-condition-states, ../../../Grokathon-main/data/bridges/DATA_DICTIONARY.md]
related: [./nbi-snbi.md, ./aashtoware-brm-deterioration.md, ./massdot-conventions.md, ./mapping-to-hackathon-data.md]
updated: 2026-12-05
---

# AASHTO MBEI

**What it is.** The national element-level inspection standard. Each bridge is broken into **elements** (deck, girders, bearings, joints, railings, piers...). Each element has a number, a unit of measure, a total quantity, and that quantity is split across **four condition states**: CS1 Good, CS2 Fair, CS3 Poor, CS4 Severe. Quantities across CS1-4 sum to total quantity. Distress types are coded as **defect elements** in the 1000-series (1000 Corrosion, 1010 Cracking, 1020 Connection, 1080 Delamination/Spall/Patched Area, 1090 Exposed Rebar, 1120 Efflorescence, 1130 Cracking (other materials), 1140 Decay/Section Loss, 1190 Abrasion/Wear, 1900 Distortion; 3000-series protective-system/wearing-surface defects; 4000 Settlement and 6000 Scour for substructure/culvert). Code lists from the VDOT/NJ copies of MBEI.

**Authority / version.** AASHTO. **2nd Edition, 2019** is the edition incorporated into NBIS 2022 (side-by-side doc). A later edition may exist; not verified. Elements are classed **NBE** (National Bridge Elements, reportable to FHWA), **BME** (Bridge Management Elements) and **ADE** (Agency-Defined Elements). MassDOT's handbook says to collect NBE, BME and agency elements and requires element data to "mirror" NBI condition ratings.

## Hackathon mapping
`DERIVED_elements.csv`: `ELEMENT_NO`, `ELEMENT_NAME`, `PARENT_ELEMENT_NO` (defect codes 1000+ point to parent), `TOTAL_QTY`, `CS1_GOOD`..`CS4_SEVERE`. Top elements in our data (checked with sqlite): 515 Steel protective coating (254 rows), 510 Wearing surface (101), 12 RC deck (77), 331 RC railing (73), 215 RC abutment (70), 330 metal railing, 107 steel open girder, 313 fixed bearing, 311 movable bearing, 300 strip seal joint. These numbers match the MBEI scheme (e.g. 12, 107, 215, 300, 510, 515 per NJ/VDOT copies).

**Derived metric worth building:** Element Health Index = (CS1*1.0 + CS2*0.67 + CS3*0.33 + CS4*0)/total. The weights are the common BrM convention (unverified here). Label as derived.

**Gotcha:** element units differ (each, LF, SF, SY); never sum quantities across element types.

## Machine-readable artifacts
- No official open schema. The MBEI is a purchased PDF; state supplements (NJ, VDOT URLs above) are free. A reusable element lookup (number, name, unit, material) can be built from `DERIVED_elements.csv` itself plus `stretch/PUBLIC_elements_massachusetts_full_2025.csv`.

## Use in a 1-day build
**Adopt now.** It is already the data's native model. Object types: `BridgeElement(element_no, qty, cs1..cs4)` linked to `Bridge`. Show CS3+CS4 share per element as the "needs attention" signal.

## Open questions
- Latest MBEI edition and any 2024-2026 revisions: not verified.
- Which element numbers are NBE vs BME in our data: needs the MBEI appendix.
