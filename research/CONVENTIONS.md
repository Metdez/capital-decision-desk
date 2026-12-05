---
title: Research vault conventions
type: meta
updated: 2026-12-05
---

# Research vault conventions

Every agent writing into `research/` follows these rules so the vault works as one memory layer.

## Layout

| Folder | Holds | Hub file |
|---|---|---|
| `00-context/` | The event itself: kickoff transcript, rules, judges | `00-context/README.md` |
| `01-data/schools/` | What every Schools file is, what it means, how it joins | `01-data/schools/README.md` |
| `01-data/bridges/` | Same for Bridges | `01-data/bridges/README.md` |
| `02-palantir/` | How Palantir Foundry/AIP works, and what it does with similar data | `02-palantir/README.md` |
| `03-open-source/` | Open-source repos to plug and play, by layer | `03-open-source/README.md` |
| `04-domain/` | Domain standards and ontologies, and extra public data | `04-domain/README.md` |
| `05-design/` | UI references (Mobbin + open-source UI kits) | `05-design/README.md` |
| `07-cloudflare/` | Every Cloudflare feature, product and AI model, and how it could host our stack | `07-cloudflare/README.md` |
| `06-council/` | Review agents' verdicts on all of the above | `06-council/README.md` |
| root | `README.md` (map of everything), `SUMMARY.md` (exec summary) | `README.md` |

## File rules

1. **Frontmatter on every file:**
   ```yaml
   ---
   title: <human title>
   type: dataset | document-set | concept | repo-eval | case-study | standard | design-ref | council | hub
   domain: schools | bridges | cross | platform
   confidence: HIGH | MEDIUM | LOW
   sources: [list of file paths or URLs]
   related: [relative paths to other vault files]
   updated: 2026-12-05
   ---
   ```
2. **Links are relative markdown links** (`[DERIVED_bridges](../bridges/DERIVED_bridges.md)`), so they click in VS Code, GitHub and Obsidian. Link to the raw data with paths relative to the vault, e.g. `../../Grokathon-main/data/bridges/DERIVED_bridges.csv`.
3. **Each folder has a `README.md` hub** that lists every file in the folder with one line on what it holds.
4. **One concept per file.** Prefer several small files to one giant file. Name files in kebab-case.
5. **Cite or flag.** Every external claim carries its URL. Anything from memory only is marked `(unverified)` and lowers `confidence`.
6. **Label data provenance** exactly as the hackathon does: `PUBLIC_` real, `DERIVED_` built from public, `SIMULATED_` synthetic. Never present simulated findings as real conditions.
7. **Ontology vocabulary:** describe data as *Object types* (things: Bridge, School, Inspection), *Properties* (columns), *Link types* (joins between objects) and *Actions* (decisions a human signs off: approve repair, fund project). This is the Palantir vocabulary and the one the whole vault uses.
8. **End every file with `## Open questions`** for anything unresolved.

## Project context (for every agent)

- Event: Grok Bot Hackathon, Massachusetts Infrastructure, 2026-12-05. Two tracks: **Schools** (Boston Public Schools capital planning) and **Bridges** (MassDOT bridge inspections and repairs). Brief: `../Grokathon-main/README.md`.
- Judging: owner impact 30%, works on real data 25%, creativity and execution 25%, adoptable in government 20% (human sign-off, auditability, privacy, procurement fit).
- Goal of this research: a Palantir Foundry/AIP-style **ontology + data layer + AI agent layer** built almost entirely from **well-known open-source projects**, plugged together, on top of this data.
