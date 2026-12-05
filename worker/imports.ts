// Import tab API. CONTRACT STUB (orchestrator): package I replaces the bodies. Routes (see docs/superpowers/plans/2026-12-05-import-tab.md):
//   POST   /api/import/document      multipart: file (PDF), pages (JSON PageText[]), kind, building_id?, title?, doc_date?, provenance
//   POST   /api/import/dataset       JSON { target, filename, provenance, rows: Record<string,string>[] } (rows already mapped to target columns)
//   GET    /api/import/targets       ImportTarget[]
//   GET    /api/import/jobs          ImportJob[] newest first
//   GET    /api/import/jobs/:id      { job, findings, conflicts, rows }
//   DELETE /api/import/jobs/:id      undo a job that is not applied (removes its document/evidence/findings/rows/file)
//   GET    /api/files/:key           the uploaded PDF from KV
export interface ImportColumn { name: string; type: 'text' | 'integer' | 'real' | 'date'; required: boolean; enum?: string[]; label?: string }
export interface ImportTarget { target: 'work_order' | 'building_system'; label: string; columns: ImportColumn[] }
export interface ImportJob {
  job_id: string; kind: 'document' | 'dataset'; user_id: string; filename: string
  status: 'extracting' | 'done' | 'failed' | 'proposed' | 'applied' | 'rejected'
  doc_id: string | null; file_key: string | null; target: string | null; run_id: number | null; building_id: string | null
  provenance: 'PUBLIC' | 'DERIVED' | 'SIMULATED'; stats: Record<string, number> | null; error: string | null; created_at: string; updated_at: string
}

export async function handleImport(_req: Request, _env: Env, _url: URL, _ctx?: ExecutionContext): Promise<Response> {
  return Response.json({ error: 'import not built yet' }, { status: 501 })
}
