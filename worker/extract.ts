// PDF finding extraction in the Worker. CONTRACT STUB (orchestrator): package X replaces the bodies.
// Port of extract/extract.py (prompts, 18-system vocabulary, FCA condition mapping, norm/validate quote check).
export type Provenance = 'PUBLIC' | 'DERIVED' | 'SIMULATED'
export interface PageText { page: number; text: string }            // 1-based page, text as PDF.js extracted it
export interface ExtractInput { doc_id: string; kind: 'fca' | 'minutes'; building_id: string | null; pages: PageText[]; provenance: Provenance }
export interface EvidenceRow { evidence_id: string; doc_id: string; page: number; quote: string }
export interface FindingRow {
  finding_id: string; building_id: string | null; doc_id: string
  kind: 'fca_system' | 'minutes_concern' | 'minutes_request' | 'minutes_decision'
  system: string | null; install_year: number | null; condition: number | null; rating_raw: string | null
  life_remaining_pct: number | null; deficiency: string | null; repair_cost_usd: number | null; priority: string | null
  summary: string | null; evidence_id: string; provenance: Provenance; extraction_run_id: string; status: 'needs_review'
}
export interface ExtractResult { evidence: EvidenceRow[]; findings: FindingRow[]; dropped: { item: unknown; reason: string }[]; model: string; extraction_run_id: string }

/** true when quote appears in pageText after the same normalisation extract.py uses (whitespace, quotes, dashes, case). */
export function validateQuote(_quote: string, _pageText: string): boolean {
  return false
}

/** Grok extraction + quote validation. Only validated items become rows; everything else is in `dropped` with a reason. */
export async function extractDocument(_env: Env, input: ExtractInput): Promise<ExtractResult> {
  return { evidence: [], findings: [], dropped: [], model: '', extraction_run_id: `up-${input.doc_id}` }
}
