# State

**Project:** Capital Decision Desk (Grok Bot Hackathon, Schools track)
**Status:** Deployed; demo path verified except step 8 (superintendent approve, kept for live demo)
**Deadline:** 2026-12-05 15:00 ET

Last activity: 2026-12-05 - Cloud agents finished extraction, Grok brief fix, Mobbin/open-source redesign, PDF quote highlighting, no-mock-data audit

### Blockers/Concerns
- MSBA rule PDFs have no extracted quotes: rule cites open the page without a highlight.
- Ask.tsx suggested questions are fixed prompt text (not data).

### Quick Tasks Completed

| # | Description | Date | Commit | Directory |
|---|-------------|------|--------|-----------|
| 1 | Capital Decision Desk (Schools track), live at capital-desk.zh-a16.workers.dev | 2026-12-05 | see git log | [261205-cdd](quick/261205-cdd-capital-decision-desk/) |
| 2 | Agent fix (portfolio tools), Mem0-port memory (D1+Vectorize), Mobbin agent panel + Memory page; eval 5/5 live | 2026-12-05 | bb79330 | [plan](../docs/superpowers/plans/2026-12-05-agent-memory-and-ui.md) |
| 3 | Import tab: PDF upload → Grok extraction with exact-quote check → findings; CSV wizard → ImportDataset (proposer ≠ approver); KV file store; verified live | 2026-12-05 | 280586a | [261205-imp](quick/261205-imp-import-tab/) |
