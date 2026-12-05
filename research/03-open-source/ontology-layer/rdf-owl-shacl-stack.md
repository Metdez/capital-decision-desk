---
title: "Repo eval: RDF / OWL / SHACL stack (Jena, Oxigraph, RDFLib, pySHACL, Ontop, Protégé)"
type: repo-eval
domain: platform
confidence: MEDIUM
sources: [https://github.com/apache/jena, https://github.com/oxigraph/oxigraph, https://github.com/RDFLib/rdflib, https://github.com/RDFLib/pySHACL, https://github.com/ontop/ontop, https://github.com/protegeproject/protege, https://github.com/protegeproject/webprotege]
related: [comparison.md, linkml.md, recommendation.md, ../../04-domain/README.md]
updated: 2026-12-05
---

# The W3C semantic-web stack

| Repo | Stars | License | Last push | Lang | Role |
|---|---|---|---|---|---|
| apache/jena (includes Fuseki server) | 1,519 | Apache-2.0 | 2026-12-04 | Java | Triple store, SPARQL server (Fuseki), SHACL, reasoners |
| oxigraph/oxigraph | 2,087 | Apache-2.0 | 2026-12-04 | Rust | Fast embeddable SPARQL 1.1 store, Python/JS bindings, "heavy development, not optimized" per README |
| RDFLib/rdflib | 2,572 | BSD-3-Clause | 2026-12-04 | Python | In-memory RDF toolkit |
| RDFLib/pySHACL | 382 | Apache-2.0 | 2026-10-28 | Python | SHACL validator, works on rdflib graphs |
| ontop/ontop | 1,053 | Apache-2.0 | 2026-11-10 | Java | **Virtual knowledge graph**: SPARQL over SQL via R2RML mappings, data stays in the relational DB |
| protegeproject/protege | 1,669 | BSD-style (Stanford; license.txt, NOASSERTION on GitHub) | 2026-11-27 | Java | Desktop OWL editor |
| protegeproject/webprotege | 824 | BSD-style (same text) | 2026-07-28 | Java | Collaborative web OWL editor |

## Fit
- **Models Objects/Links/typing:** yes in OWL/RDFS terms; open-world, inference-oriented, and verbose for app developers.
- **Actions:** none. **Edit history:** none built in (named graphs and PROV-O are patterns, not features).
- **Validation:** SHACL (pySHACL, Jena SHACL) is the standards-based analogue to Action submission criteria and property constraints. Jena SHACL support is from memory (unverified this session).
- **Ontop** is the only one that leaves data in Postgres; setup is real work (R2RML or OBDA mappings, Java, JDBC driver) and queries need SPARQL, which LLMs write less reliably than SQL (unverified).
- **MCP:** none official found for these.
- Setup 1 day: poor. 3 months: good if government interchange (RDF/OWL/SHACL export) is a requirement.

## Verdict
Use as an **export and validation bridge**, not the runtime: generate SHACL from LinkML, validate with pySHACL in CI, publish a Turtle file of the ontology. Don't run Fuseki or Protégé in the demo path.

## Open questions
- Is there a real procurement preference for RDF/OWL in Massachusetts agencies? Unknown.
- Protégé license text should be read in full (visible portion is BSD 2-clause style).
