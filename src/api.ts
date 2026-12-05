// Typed fetch helpers for the Worker API. Shapes copied from CONTRACT.md (no shared file by design).
import { useEffect, useState } from 'react'

export type Provenance = 'PUBLIC' | 'DERIVED' | 'SIMULATED'
export type DocCitation = { type: 'doc'; evidence_id: string; doc_id: string; page: number; quote: string; url: string }
export type RowCitation = { type: 'row'; table: string; pk: string; column: string; value: string | number | null; provenance: Provenance }
export type Citation = DocCitation | RowCitation

export interface MsbaRule { rule: string; passed: boolean | null; detail: string; cite: { doc_id: string; page: number | null; label: string } }
export interface MsbaPathway { program: string; verdict: 'eligible' | 'not_eligible' | 'needs_human'; rules: MsbaRule[] }
export interface MsbaCheck { building_id: string; pathways: MsbaPathway[]; caveat: string }

export interface ProposeInput { action_type: string; object_type: string; object_id: string; params?: Record<string, unknown>; rationale?: string; evidence_ids?: string[]; on_behalf_of?: string }
export interface CheckResult { check: string; passed: boolean; detail: string }
export interface ActionRun {
  run_id: number; action_type: string; object_type: string; object_id: string; params: Record<string, unknown>
  rationale: string | null; evidence_ids: string[]; check_results: CheckResult[]
  status: 'proposed' | 'approved' | 'rejected' | 'applied'; proposed_by: string; proposed_on_behalf_of: string | null
  proposed_at: string; decided_by: string | null; decided_at: string | null; decision_note: string | null; model_id: string | null
}

export interface Actor { actor_id: string; display_name: string; role: string; kind: 'person' | 'software'; model_id: string | null }
export interface ActionType { action_type: string; label: string; approver_roles: string; description: string | null }
export interface PropertyDef { object_type: string; property: string; label: string; provenance: Provenance; source_file: string | null; note: string | null }
export interface Meta { actors: Actor[]; action_types: ActionType[]; property_defs: PropertyDef[] }

type N = number | null
type S = string | null
export interface BuildingRow {
  building_id: string; name: S; neighborhood: S; typology: S; year_built: N; enrollment_sy2026: N; design_capacity_sim: N
  fci_sim: N; condition_2015: S; lat: N; lon: N; featured: number; conflict_count: N; critical_systems: N | string
  open_work_orders: N; capital_fy27_usd: N
}
export interface Building extends Partial<BuildingRow> { address?: S; grades?: S; gsf?: N; building_status_sim?: S; school_name_sy2026?: S; msba_year_renovated?: N; low_income_pct?: N }
export interface SystemRow {
  building_id: string; system: string; system_group: S; install_year: N; expected_life_yrs: N; condition: N; condition_label: S
  deficiency: S; repair_cost_usd: N; replacement_cost_usd: N; urgency: S; assessed_by: S; condition_basis: S; has_real_anchor: number
}
export interface FindingRow {
  finding_id: string; doc_id: string; kind: string; system: S; install_year: N; condition: N; rating_raw: S; life_remaining_pct: N
  deficiency: S; repair_cost_usd: N; priority: S; summary: S; provenance: Provenance; status: string; evidence: Citation | null
}
export interface Conflict { building_id: string; system: string; field: string; doc_value: S; table_value: S; kind: string; detail: string; citations: Citation[] }
export interface WorkOrderRow { wo_id: string; opened: S; trade: S; priority: S; description: S; status: S; closed: S }
export interface CapitalProjectRow { fiscal_year: number; project_number: string; title: S; location: S; total_budget_usd: N; expended_usd: N; publish_status: S; raw_rows: number }
export interface MsbaProjectRow { msba_id: string; soi: S; school_as_printed: S; phase: S; project_type: S; scope: S }
export interface CostOptionRow { option: string; cost_low_usd: N; cost_high_usd: N; years_low: N; years_high: N; msba_path: S; cost_basis: S }
export interface ExternalFact { building_id: string; source: string; label: string; value: S; provenance: Provenance; url: S; note: S }
export interface Claim { text: string; provenance: Provenance; citations: Citation[] }
export interface BriefRow { brief_id: number; audience: string; body_md: string; claims_json: string; status: string; run_id: N; model_id: S; created_at: string }
export interface BuildingDetail {
  building: Building; provenance: Record<string, Provenance>; systems: SystemRow[]; findings: FindingRow[]; conflicts: Conflict[]
  work_orders: { total: number; open: number; by_trade: { trade: string; n: number }[]; heating_lockouts_24mo: number; recent: WorkOrderRow[] }
  capital_projects: CapitalProjectRow[]; msba_projects: MsbaProjectRow[]
  enrollment: { sy: number; total: number }[]; projection: { school_year: string; projected: number }[]
  cost_options: CostOptionRow[]; external?: ExternalFact[]; msba: MsbaCheck; actions: ActionRun[]; briefs: BriefRow[]
}
export interface Fact { fact_id: string; label: string; value_num: N; value_text: S; provenance: Provenance; source: S; note: S }
export interface EditLog { edit_id: number; run_id: N; object_type: string; object_id: string; property: string; old_value: S; new_value: S; actor_id: string; edited_at: string }
export interface AiCall { call_id: number; at: string; model: S; purpose: S; input_tokens: N; output_tokens: N; latency_ms: N; ok: N }
export interface Audit { runs: ActionRun[]; edits: EditLog[]; ai_calls: AiCall[] }
export interface ChatReply { answer: string; citations: Citation[]; tool_calls: { name: string; args: unknown }[]; proposed_run_ids: number[]; model: string }
export interface BriefReply { brief_id: number; body_md: string; claims: Claim[]; run_id: number; model: string }

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) { super(message); this.status = status }
}

export const actorId = () => localStorage.getItem('actor_id') || 'director'

export async function api<T>(path: string, body?: unknown): Promise<T> {
  const post = body !== undefined
  const res = await fetch(path, {
    method: post ? 'POST' : 'GET',
    headers: { 'X-Demo-User': actorId(), ...(post ? { 'Content-Type': 'application/json' } : {}) },
    body: post ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(res.status, (data as { error?: string }).error || res.statusText)
  return data as T
}

export const decide = (runId: number, decision: 'approve' | 'reject', note?: string) =>
  api<ActionRun>(`/api/actions/${runId}/decide`, { decision, note })

export function useApi<T>(path: string | null) {
  const [state, setState] = useState<{ data?: T; error?: Error; loading: boolean }>({ loading: !!path })
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!path) return
    let live = true
    setState((s) => ({ ...s, loading: true }))
    api<T>(path).then(
      (data) => live && setState({ data, loading: false }),
      (error: Error) => live && setState({ error, loading: false }),
    )
    return () => { live = false }
  }, [path, n])
  return { ...state, reload: () => setN((x) => x + 1) }
}

// Briefs store claims as JSON text; tolerate bad rows instead of crashing the page.
export function parseClaims(json: string): Claim[] {
  try { const v = JSON.parse(json); return Array.isArray(v) ? v : [] } catch { return [] }
}

// Import tab (shapes copied from worker/imports.ts)
export interface ImportColumn { name: string; type: 'text' | 'integer' | 'real' | 'date'; required: boolean; enum?: string[]; label?: string }
export interface ImportTarget { target: 'work_order' | 'building_system'; label: string; columns: ImportColumn[] }
export interface ImportJob {
  job_id: string; kind: 'document' | 'dataset'; user_id: string; filename: string
  status: 'extracting' | 'done' | 'failed' | 'proposed' | 'applied' | 'rejected'
  doc_id: S; file_key: S; target: S; run_id: N; building_id: S
  provenance: Provenance; stats: Record<string, number> | null; error: S; created_at: string; updated_at: string
}
export interface ImportRow { row_no: number; data_json: string; errors_json: S }
export interface ImportJobDetail { job: ImportJob; findings: FindingRow[]; conflicts: Conflict[]; rows: ImportRow[] }
