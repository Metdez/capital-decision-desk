---
title: IFC 4.3 (ISO 16739-1:2024) and IfcBridge
type: standard
domain: bridges
confidence: MEDIUM
sources: [https://www.buildingsmart.org/ifc-4-3-approved-as-a-final-standard, https://www.bimdeutschland.de/fileadmin/media/Downloads/Online-Veranstaltungen/2026/16.04.2026_-_Open-BIM_im_Regelwerk/OVa03_Open-BIM_buildingSMART_Liebich.pdf, https://osm2cdr.com/en/blog/format-ifc-deep-dive, https://github.com/buildingSMART/IFC4.3.x-development]
related: [./bot-building-topology-ontology.md, ./ogc-citygml-cityjson.md, ./iso-55000-19650.md]
updated: 2026-12-05
---

# IFC 4.3 / IfcBridge

**What it is.** buildingSMART's open BIM schema. IFC 4.3 added infrastructure domains: `IfcBridge`, `IfcBridgePart`, `IfcRoad`, `IfcRailway`, `IfcMarineFacility` (tunnels deferred to IFC 4.4). Approved by ISO January 2024; published as **ISO 16739-1:2024**. IfcBridge is a spatial structure element that decomposes into `IfcBridgePart` (deck, superstructure, substructure, etc.) and contains physical elements.

**Relevance.** It is a geometry/BIM exchange standard. Our data has no geometry, only inventory and condition. The useful part is **vocabulary for bridge parts** (abutment, pier, deck, girder, bearing) and a future target if MassDOT shares models.

**Machine-readable artifacts (verified):**
- [buildingSMART/IFC4.3.x-development](https://github.com/buildingSMART/IFC4.3.x-development) (pushed 2026-12-04, license NOASSERTION): EXPRESS schema sources and docs. [IFC4.3.x-output](https://github.com/buildingSMART/IFC4.3.x-output) built outputs.
- Tooling: IfcOpenShell (Python); one 2026 source says IfcOpenShell's IfcBridge support is still incomplete (osm2cdr, secondary).
- OWL form: ifcOWL exists for IFC4 (via BOT paper); an IFC 4.3 OWL was not verified.

## Use in a 1-day build
**Skip for implementation. Cite for alignment.** Name our `BridgePart` classes after IFC (deck, superstructure, substructure) and store an optional `ifc_class` string on `Element`. Real IFC import is "later" and only if a model appears.

## Open questions
- Is there a maintained IFC 4.3 RDF/OWL? Not verified.
- Does MassDOT produce IFC for bridges? No evidence found.
