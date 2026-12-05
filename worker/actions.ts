// Actions: the AI (or a person) PROPOSES; a different person with an approver role DECIDES; approve applies atomically.
import { checkMsba } from './rules'

export interface ProposeInput { action_type: string; object_type: string; object_id: string; params?: Record<string, unknown>; rationale?: string; evidence_ids?: string[]; on_behalf_of?: string; model_id?: string }
export interface CheckResult { check: string; passed: boolean; detail: string }
export interface ActionRun { run_id: number; action_type: string; object_type: string; object_id: string; params: Record<string, unknown>; rationale: string | null; evidence_ids: string[]; check_results: CheckResult[]; status: 'proposed' | 'approved' | 'rejected' | 'applied'; proposed_by: string; proposed_on_behalf_of: string | null; proposed_at: string; decided_by: string | null; decided_at: string | null; decision_note: string | null; model_id: string | null }

export class HttpError extends Error {
  status: number
  constructor(status: number, message: string) { super(message); this.status = status }
}

// Column names are interpolated into SQL, so only these may be corrected.
const EDITABLE: Record<string, string[]> = {
  building_system: ['install_year', 'expected_life_yrs', 'condition', 'condition_label', 'deficiency', 'repair_cost_usd', 'replacement_cost_usd', 'urgency'],
  building: ['year_built', 'msba_year_renovated', 'gsf', 'dese_code', 'dese_code_status', 'enrollment_sy2026', 'design_capacity_sim', 'building_status_sim', 'fci_sim'],
}

export function toRun(r: Record<string, unknown>): ActionRun {
  const { params_json, evidence_ids_json, check_results_json, ...rest } = r
  return { ...rest, params: JSON.parse(params_json as string), evidence_ids: JSON.parse(evidence_ids_json as string), check_results: JSON.parse(check_results_json as string) } as ActionRun
}

const cols = (ot: string) => (Object.hasOwn(EDITABLE, ot) ? EDITABLE[ot] : [])
const str = (v: unknown) => (typeof v === 'string' && v.trim() ? v : null)

async function runChecks(db: D1Database, p: ProposeInput): Promise<CheckResult[]> {
  const prm = p.params ?? {}
  const out: CheckResult[] = []
  const add = (check: string, passed: boolean, detail: string) => out.push({ check, passed, detail })
  const one = (sql: string, ...b: unknown[]) => db.prepare(sql).bind(...b).first<Record<string, unknown>>()

  switch (p.action_type) {
    case 'ConfirmDataCorrection': {
      const ot = str(prm.object_type) ?? p.object_type, oid = str(prm.object_id) ?? p.object_id
      const col = ot === 'building_system' ? str(prm.field) : str(prm.property)
      add('object_type is building or building_system', cols(ot).length > 0, ot)
      add('field is correctable', !!col && cols(ot).includes(col), String(col))
      add('new_value given', prm.new_value !== undefined && prm.new_value !== '', JSON.stringify(prm.new_value ?? null))
      const exists = ot === 'building_system'
        ? await one('SELECT 1 FROM building_system WHERE building_id = ? AND system = ?', oid, str(prm.system) ?? '')
        : await one('SELECT 1 FROM building WHERE building_id = ?', oid)
      add('object exists', !!exists, ot === 'building_system' ? `${oid} / ${prm.system}` : oid)
      const ids = p.evidence_ids ?? []
      const found = ids.length ? (await db.prepare(`SELECT COUNT(*) AS n FROM evidence WHERE evidence_id IN (${ids.map(() => '?').join(',')})`).bind(...ids).first<{ n: number }>())!.n : 0
      add('cites at least one evidence quote', ids.length > 0 && found === ids.length, `${found}/${ids.length} evidence ids found`)
      break
    }
    case 'AcceptFinding': {
      const f = await one('SELECT status, evidence_id FROM finding WHERE finding_id = ?', str(prm.finding_id) ?? p.object_id)
      add('finding exists', !!f, p.object_id)
      add('finding is awaiting review', f?.status === 'needs_review', String(f?.status ?? 'missing'))
      add('finding has an evidence quote', !!f?.evidence_id, String(f?.evidence_id ?? 'none'))
      break
    }
    case 'FlagForSOI': {
      const program = str(prm.program)
      add('program is Accelerated Repair or Core Program', program === 'Accelerated Repair' || program === 'Core Program', String(program))
      const b = await one('SELECT 1 FROM building WHERE building_id = ?', p.object_id)
      add('building exists', !!b, p.object_id)
      if (b && program) {
        const pw = (await checkMsba(db, p.object_id)).pathways.find(x => x.program === program)
        add('MSBA screen does not rule it out', !!pw && pw.verdict !== 'not_eligible', `${program}: ${pw?.verdict ?? 'n/a'}`)
      }
      break
    }
    case 'ApproveCommitteeBrief': {
      const id = Number(prm.brief_id ?? p.object_id)
      const br = await one('SELECT status, claims_json FROM brief WHERE brief_id = ?', id)
      add('brief exists', !!br, String(id))
      add('brief is a draft', br?.status === 'draft', String(br?.status ?? 'missing'))
      const claims = br ? (JSON.parse(br.claims_json as string) as { citations?: unknown[] }[]) : []
      const bare = claims.filter(c => !c.citations?.length).length
      add('every claim has a citation', !!br && claims.length > 0 && bare === 0, `${claims.length - bare}/${claims.length} claims cited`)
      break
    }
    case 'ImportDataset': {
      const j = await one("SELECT status, (SELECT COUNT(*) FROM import_row r WHERE r.job_id = j.job_id AND COALESCE(r.errors_json, '[]') = '[]') AS valid FROM import_job j WHERE job_id = ?", p.object_id)
      add('import job exists', !!j, p.object_id)
      add('import job is proposed', j?.status === 'proposed', String(j?.status ?? 'missing'))
      add('at least one valid row', Number(j?.valid ?? 0) > 0, `${j?.valid ?? 0} valid rows`)
      break
    }
    default:
      throw new HttpError(400, `unknown action_type ${p.action_type}`)
  }
  return out
}

export async function proposeAction(db: D1Database, p: ProposeInput, actorId: string): Promise<ActionRun> {
  if (!p?.action_type || !p.object_id) throw new HttpError(400, 'action_type and object_id required')
  const checks = await runChecks(db, p)
  const failed = checks.filter(c => !c.passed)
  if (failed.length) throw new HttpError(400, 'checks failed: ' + failed.map(c => `${c.check} (${c.detail})`).join('; '))
  const row = await db.prepare(
    `INSERT INTO action_run (action_type, object_type, object_id, params_json, rationale, evidence_ids_json, check_results_json, status, proposed_by, proposed_on_behalf_of, model_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'proposed', ?, ?, ?) RETURNING *`,
  ).bind(p.action_type, p.object_type ?? 'building', p.object_id, JSON.stringify(p.params ?? {}), p.rationale ?? null,
    JSON.stringify(p.evidence_ids ?? []), JSON.stringify(checks), actorId, p.on_behalf_of ?? null, p.model_id ?? null).first<Record<string, unknown>>()
  return toRun(row!)
}

/** Returns why `user` may not decide `run`, or null if allowed. Pure so it is unit-tested. */
export function decisionBlock(run: Pick<ActionRun, 'status' | 'proposed_by' | 'proposed_on_behalf_of'>, user: { actor_id: string; role: string } | null, approverRoles: string): HttpError | null {
  if (!user) return new HttpError(403, 'unknown user')
  if (run.status !== 'proposed') return new HttpError(409, `run is already ${run.status}`)
  if (!approverRoles.split(',').map(s => s.trim()).includes(user.role)) return new HttpError(403, `role ${user.role} cannot approve; needs one of ${approverRoles}`)
  if (user.actor_id === run.proposed_by || user.actor_id === run.proposed_on_behalf_of) return new HttpError(403, 'the proposer (or the person it was proposed for) cannot decide their own action')
  return null
}

export async function decideAction(db: D1Database, runId: number, decision: 'approve' | 'reject', userId: string, note?: string, onApplied?: (run: ActionRun) => Promise<void>): Promise<ActionRun> {
  if (decision !== 'approve' && decision !== 'reject') throw new HttpError(400, "decision must be 'approve' or 'reject'")
  const r = await db.prepare('SELECT * FROM action_run WHERE run_id = ?').bind(runId).first<Record<string, unknown>>()
  if (!r) throw new HttpError(404, `run ${runId} not found`)
  const run = toRun(r)
  const user = await db.prepare('SELECT actor_id, role FROM actor WHERE actor_id = ?').bind(userId).first<{ actor_id: string; role: string }>()
  const at = await db.prepare('SELECT approver_roles FROM action_type WHERE action_type = ?').bind(run.action_type).first<{ approver_roles: string }>()
  const block = decisionBlock(run, user, at?.approver_roles ?? '')
  if (block) throw block

  const done = (status: string) => db.prepare("UPDATE action_run SET status = ?, decided_by = ?, decided_at = datetime('now'), decision_note = ? WHERE run_id = ? AND status = 'proposed'")
    .bind(status, userId, note ?? null, runId)
  const jobStatus = (s: string) => db.prepare("UPDATE import_job SET status = ?, updated_at = datetime('now') WHERE job_id = ?").bind(s, run.object_id)
  if (decision === 'reject') {
    await db.batch([done('rejected'), ...(run.action_type === 'ImportDataset' ? [jobStatus('rejected')] : [])])
    return getRun(db, runId)
  }

  // shortcut: old values are read before the batch, not inside it; fine for a demo with one approver at a time.
  const prm = run.params
  const log = (object_type: string, object_id: string, property: string, oldV: unknown, newV: unknown) =>
    db.prepare('INSERT INTO edit_log (run_id, object_type, object_id, property, old_value, new_value, actor_id) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .bind(runId, object_type, object_id, property, oldV == null ? null : String(oldV), newV == null ? null : String(newV), userId)
  const stmts: D1PreparedStatement[] = []
  switch (run.action_type) {
    case 'ConfirmDataCorrection': {
      const ot = (str(prm.object_type) ?? run.object_type), oid = str(prm.object_id) ?? run.object_id
      const col = (ot === 'building_system' ? str(prm.field) : str(prm.property))!
      if (!cols(ot).includes(col)) throw new HttpError(400, `field ${col} not correctable`)
      if (ot === 'building_system') {
        const old = await db.prepare(`SELECT ${col} AS v FROM building_system WHERE building_id = ? AND system = ?`).bind(oid, prm.system).first<{ v: unknown }>()
        stmts.push(db.prepare(`UPDATE building_system SET ${col} = ? WHERE building_id = ? AND system = ?`).bind(prm.new_value, oid, prm.system),
          log(ot, `${oid}/${prm.system}`, col, old?.v, prm.new_value))
      } else {
        const old = await db.prepare(`SELECT ${col} AS v FROM building WHERE building_id = ?`).bind(oid).first<{ v: unknown }>()
        stmts.push(db.prepare(`UPDATE building SET ${col} = ? WHERE building_id = ?`).bind(prm.new_value, oid), log(ot, oid, col, old?.v, prm.new_value))
      }
      break
    }
    case 'AcceptFinding': {
      const fid = str(prm.finding_id) ?? run.object_id
      const old = await db.prepare('SELECT status FROM finding WHERE finding_id = ?').bind(fid).first<{ status: string }>()
      stmts.push(db.prepare("UPDATE finding SET status = 'accepted' WHERE finding_id = ?").bind(fid), log('finding', fid, 'status', old?.status, 'accepted'))
      break
    }
    case 'FlagForSOI':
      stmts.push(log('building', run.object_id, 'soi_draft', null, prm.program))
      break
    case 'ApproveCommitteeBrief': {
      const bid = Number(prm.brief_id ?? run.object_id)
      const old = await db.prepare('SELECT status FROM brief WHERE brief_id = ?').bind(bid).first<{ status: string }>()
      stmts.push(db.prepare("UPDATE brief SET status = 'approved' WHERE brief_id = ?").bind(bid), log('brief', String(bid), 'status', old?.status, 'approved'))
      break
    }
    case 'ImportDataset': {
      const job = await db.prepare("SELECT target FROM import_job WHERE job_id = ? AND status = 'proposed'").bind(run.object_id).first<{ target: string }>()
      if (job?.target !== 'work_order' && job?.target !== 'building_system') throw new HttpError(409, `import job ${run.object_id} is not a proposed dataset import`)
      const first = await db.prepare("SELECT data_json FROM import_row WHERE job_id = ? AND COALESCE(errors_json, '[]') = '[]' LIMIT 1").bind(run.object_id).first<{ data_json: string }>()
      // Staged rows were written server-side from the imports.ts whitelist; the regex is a second guard since names go into SQL.
      const c = Object.keys(JSON.parse(first?.data_json ?? '{}')).filter(k => /^[a-z_]+$/.test(k))
      const woId = "'imp-' || substr(job_id, 1, 8) || '-' || row_no"
      const pk = job.target === 'work_order' ? woId : "json_extract(data_json, '$.building_id') || '/' || json_extract(data_json, '$.system')"
      const valid = `FROM import_row WHERE job_id = ? AND COALESCE(errors_json, '[]') = '[]'`
      stmts.push(
        db.prepare(`INSERT INTO ${job.target} (${[...(job.target === 'work_order' ? ['wo_id'] : []), ...c].join(', ')})
          SELECT ${[...(job.target === 'work_order' ? [woId] : []), ...c.map(k => `json_extract(data_json, '$.${k}')`)].join(', ')} ${valid}`).bind(run.object_id),
        db.prepare(`INSERT INTO edit_log (run_id, object_type, object_id, property, old_value, new_value, actor_id)
          SELECT ?, ?, ${pk}, '*import*', NULL, substr(data_json, 1, 500), ? ${valid}`).bind(runId, job.target, userId, run.object_id),
        jobStatus('applied'))
      break
    }
  }
  await db.batch([...stmts, done('applied')])
  const applied = await getRun(db, runId)
  await onApplied?.(applied) // memory: becomes an org decision memory; never throws
  return applied
}

export async function getRun(db: D1Database, runId: number): Promise<ActionRun> {
  const r = await db.prepare('SELECT * FROM action_run WHERE run_id = ?').bind(runId).first<Record<string, unknown>>()
  if (!r) throw new HttpError(404, `run ${runId} not found`)
  return toRun(r)
}
