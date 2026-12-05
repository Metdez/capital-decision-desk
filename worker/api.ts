// Package C: read API + action endpoints. Hand router, no deps.
import { checkMsba, checkMsbaAll, isArpBoilerRequest } from './rules'
import { decideAction, getRun, HttpError, proposeAction, toRun, type ActionRun, type ProposeInput } from './actions'
import { rememberDecision } from './memory'

type Provenance = 'PUBLIC' | 'DERIVED' | 'SIMULATED'
type Citation =
  | { type: 'doc'; evidence_id: string; doc_id: string; page: number; quote: string; url: string }
  | { type: 'row'; table: string; pk: string; column: string; value: string | number | null; provenance: Provenance }
interface Conflict { building_id: string; system: string; field: string; doc_value: string | null; table_value: string | null; kind: 'doc_vs_table' | 'workorders_vs_doc' | 'request_vs_rules'; detail: string; citations: Citation[] }
type Row = Record<string, unknown>

const BOILER = 'Boiler / heating plant'
// boiler failures: lockouts, flame failures, "boiler down"; not tickets that merely happen in the boiler room
const LOCKOUT_SQL = "(description LIKE '%boiler%' AND description NOT LIKE '%boiler room%')"
const RECENT_SQL = "opened >= date('now', '-24 months')"

const all = async <T = Row>(db: D1Database, sql: string, ...b: unknown[]) => (await db.prepare(sql).bind(...b).all<T>()).results
const json = (data: unknown, status = 200) => Response.json(data, { status })

function docCite(r: Row): Citation | null {
  if (!r.evidence_id || r.page == null) return null
  return { type: 'doc', evidence_id: r.evidence_id as string, doc_id: r.doc_id as string, page: r.page as number, quote: r.quote as string, url: `${r.url ?? ''}#page=${r.page}` }
}
const EV_JOIN = 'LEFT JOIN evidence e ON e.evidence_id = x.evidence_id LEFT JOIN document d ON d.doc_id = e.doc_id'
const EV_COLS = 'e.evidence_id AS evidence_id, e.doc_id AS doc_id, e.page AS page, e.quote AS quote, d.url AS url'

async function conflicts(db: D1Database, buildingId?: string): Promise<Conflict[]> {
  const where = buildingId ? 'WHERE x.building_id = ?' : ''
  const b = buildingId ? [buildingId] : []
  const out: Conflict[] = []

  for (const r of await all(db, `SELECT x.building_id, x.system, x.field, x.doc_value, x.table_value, ${EV_COLS} FROM conflict_v x ${EV_JOIN} ${where}`, ...b)) {
    const doc = docCite(r)
    out.push({
      building_id: r.building_id as string, system: r.system as string, field: r.field as string, doc_value: r.doc_value as string, table_value: r.table_value as string,
      kind: 'doc_vs_table', detail: `${r.system} ${r.field}: FCA PDF says ${r.doc_value}, systems table says ${r.table_value}`,
      citations: [...(doc ? [doc] : []), { type: 'row', table: 'building_system', pk: `${r.building_id}/${r.system}`, column: r.field as string, value: r.table_value as string, provenance: 'SIMULATED' }],
    })
  }

  // FCA says the boiler is fine, yet the building keeps logging boiler lockouts.
  for (const r of await all(db, `SELECT x.building_id, x.condition, x.life_remaining_pct, wo.n, ${EV_COLS}
      FROM finding x JOIN (SELECT building_id, COUNT(*) AS n FROM work_order WHERE ${LOCKOUT_SQL} AND ${RECENT_SQL} GROUP BY building_id) wo ON wo.building_id = x.building_id
      ${EV_JOIN} WHERE x.kind = 'fca_system' AND x.system = '${BOILER}' AND wo.n >= 5 AND (x.condition <= 2 OR x.life_remaining_pct >= 50) ${buildingId ? 'AND x.building_id = ?' : ''}`, ...b)) {
    const doc = docCite(r)
    const fca = [r.condition != null && `rated ${r.condition}`, r.life_remaining_pct != null && `${r.life_remaining_pct}% life remaining`].filter(Boolean).join(', ')
    out.push({
      building_id: r.building_id as string, system: BOILER, field: 'reliability', doc_value: fca, table_value: `${r.n} boiler failure work orders in 24 months`,
      kind: 'workorders_vs_doc', detail: `FCA says boiler ${fca}, but ${r.n} boiler failure work orders (lockouts, flame failures, boiler down) were logged in the last 24 months (SIMULATED work orders)`,
      citations: [...(doc ? [doc] : []), { type: 'row', table: 'work_order', pk: r.building_id as string, column: 'heating_lockouts_24mo', value: r.n as number, provenance: 'SIMULATED' }],
    })
  }

  // Minutes ask for a program the MSBA rules exclude.
  const rule = await db.prepare(`SELECT ${EV_COLS} FROM evidence e LEFT JOIN document d ON d.doc_id = e.doc_id WHERE e.doc_id = 'guide-roundtable' AND e.page = 11 LIMIT 1`).first<Row>()
  for (const r of await all(db, `SELECT x.building_id, x.summary, ${EV_COLS} FROM finding x ${EV_JOIN} WHERE x.kind = 'minutes_request' AND x.summary IS NOT NULL ${buildingId ? 'AND x.building_id = ?' : ''}`, ...b)) {
    if (!isArpBoilerRequest(`${r.summary} ${r.quote ?? ''}`)) continue
    const cites = [docCite(r), rule && docCite(rule)].filter((c): c is Citation => !!c)
    out.push({
      building_id: r.building_id as string, system: BOILER, field: 'msba_program', doc_value: 'Accelerated Repair (requested in minutes)', table_value: 'ARP scope since 2023: roof, windows/doors, heat pump',
      kind: 'request_vs_rules', detail: `Minutes: "${r.summary}". Stand-alone boilers are not an ARP scope (2025 round, roundtable slide 11).`, citations: cites,
    })
  }
  return out
}

const BUILDINGS_SQL = `SELECT b.building_id, b.name, b.neighborhood, b.typology, b.year_built, b.enrollment_sy2026, b.design_capacity_sim, b.fci_sim, b.condition_2015, b.lat, b.lon, b.featured,
  (SELECT COUNT(*) FROM building_system s WHERE s.building_id = b.building_id AND s.condition = 5) AS critical_systems,
  (SELECT COUNT(*) FROM work_order w WHERE w.building_id = b.building_id AND w.status <> 'Closed') AS open_work_orders,
  (SELECT COALESCE(SUM(total_budget_usd), 0) FROM capital_project p WHERE p.building_id = b.building_id AND p.fiscal_year = 2027) AS capital_fy27_usd
  FROM building b ORDER BY b.featured DESC, b.building_id`

const runs = async (db: D1Database, sql: string, ...b: unknown[]) => (await all(db, sql, ...b)).map(toRun)
const briefRows = async (db: D1Database, buildingId: string | null) =>
  (await all(db, `SELECT * FROM brief ${buildingId ? 'WHERE building_id = ?' : ''} ORDER BY brief_id DESC`, ...(buildingId ? [buildingId] : [])))
    .map(r => ({ ...r, claims: JSON.parse((r.claims_json as string) || '[]') }))

async function buildingDetail(db: D1Database, id: string) {
  const building = await db.prepare('SELECT * FROM building WHERE building_id = ?').bind(id).first<Row>()
  if (!building) throw new HttpError(404, `building ${id} not found`)
  const dese = (building.dese_code as string) ?? ''
  const q = (sql: string, ...b: unknown[]) => db.prepare(sql).bind(...b)
  const [provRows, systems, findings, woTot, byTrade, lockouts, recent, capital, msbaProj, enrollment, projection, costs, external] = await db.batch([
    q("SELECT property, provenance FROM property_def WHERE object_type = 'building'"),
    q('SELECT * FROM building_system WHERE building_id = ? ORDER BY system_group, system', id),
    q(`SELECT x.*, e.doc_id AS ev_doc, e.page AS ev_page, e.quote AS ev_quote, d.url AS ev_url FROM finding x ${EV_JOIN} WHERE x.building_id = ? ORDER BY x.kind, x.system`, id),
    q("SELECT COUNT(*) AS total, COALESCE(SUM(status <> 'Closed'), 0) AS open FROM work_order WHERE building_id = ?", id),
    q('SELECT trade, COUNT(*) AS n FROM work_order WHERE building_id = ? GROUP BY trade ORDER BY n DESC', id),
    q(`SELECT COUNT(*) AS n FROM work_order WHERE building_id = ? AND ${LOCKOUT_SQL} AND ${RECENT_SQL}`, id),
    q('SELECT * FROM work_order WHERE building_id = ? ORDER BY opened DESC LIMIT 20', id),
    q('SELECT * FROM capital_project WHERE building_id = ? ORDER BY fiscal_year DESC, total_budget_usd DESC', id),
    q('SELECT * FROM msba_project WHERE building_id = ?', id),
    q('SELECT sy, total FROM enrollment WHERE dese_code = ? ORDER BY sy', dese),
    q('SELECT school_year, SUM(projected) AS projected FROM enrollment_projection WHERE dese_code = ? GROUP BY school_year ORDER BY school_year', dese),
    q('SELECT * FROM cost_option WHERE building_id = ?', id),
    q("SELECT * FROM external_fact WHERE building_id IN (?, '*') ORDER BY building_id = '*', ord", id),
  ])
  const wo = woTot.results[0] as { total: number; open: number }
  return {
    building,
    provenance: Object.fromEntries((provRows.results as Row[]).map(r => [r.property, r.provenance])) as Record<string, Provenance>,
    systems: systems.results,
    findings: (findings.results as Row[]).map(({ ev_doc, ev_page, ev_quote, ev_url, ...f }) =>
      ({ ...f, evidence: docCite({ evidence_id: f.evidence_id, doc_id: ev_doc, page: ev_page, quote: ev_quote, url: ev_url }) })),
    conflicts: await conflicts(db, id),
    work_orders: { total: wo.total, open: wo.open, by_trade: byTrade.results, heating_lockouts_24mo: (lockouts.results[0] as { n: number }).n, recent: recent.results },
    capital_projects: capital.results, msba_projects: msbaProj.results,
    enrollment: enrollment.results, projection: projection.results,
    cost_options: costs.results,
    external: external.results,
    msba: await checkMsba(db, id),
    actions: await runs(db, 'SELECT * FROM action_run WHERE object_id = ? OR object_id IN (SELECT CAST(brief_id AS TEXT) FROM brief WHERE building_id = ?) ORDER BY run_id DESC', id, id),
    briefs: await briefRows(db, id),
  }
}

function prov(run: ActionRun, actors: Row[], evidence: Row[], edits: Row[]) {
  const ns = 'urn:capital-desk:'
  const ref = (s: string) => ({ '@id': ns + s })
  const propose = `run/${run.run_id}/propose`, decide = `run/${run.run_id}/decide`, proposal = `run/${run.run_id}/proposal`
  const graph: Row[] = [
    { '@id': ns + propose, '@type': 'prov:Activity', 'rdfs:label': `Propose ${run.action_type} on ${run.object_type} ${run.object_id}`, 'prov:startedAtTime': run.proposed_at,
      'prov:wasAssociatedWith': ref(`actor/${run.proposed_by}`), 'prov:used': evidence.map(e => ref(`evidence/${e.evidence_id}`)), 'cdd:checkResults': run.check_results, 'cdd:rationale': run.rationale },
    { '@id': ns + proposal, '@type': 'prov:Entity', 'rdfs:label': 'Action proposal (parameters)', 'prov:value': JSON.stringify(run.params), 'prov:wasGeneratedBy': ref(propose), 'prov:wasAttributedTo': ref(`actor/${run.proposed_by}`) },
    ...actors.map(a => ({
      '@id': ns + `actor/${a.actor_id}`, '@type': a.kind === 'software' ? ['prov:Agent', 'prov:SoftwareAgent'] : ['prov:Agent', 'prov:Person'],
      'rdfs:label': a.display_name, 'cdd:role': a.role, ...(a.model_id ? { 'cdd:modelId': a.model_id } : {}),
      ...(a.actor_id === run.proposed_by && run.proposed_on_behalf_of ? { 'prov:actedOnBehalfOf': ref(`actor/${run.proposed_on_behalf_of}`) } : {}),
    })),
    ...evidence.map(e => ({ '@id': ns + `evidence/${e.evidence_id}`, '@type': 'prov:Entity', 'prov:value': e.quote, 'prov:atLocation': `${e.url ?? ''}#page=${e.page}`, 'cdd:docId': e.doc_id, 'cdd:page': e.page })),
  ]
  if (run.decided_by) {
    graph.push({ '@id': ns + decide, '@type': 'prov:Activity', 'rdfs:label': `${run.status === 'rejected' ? 'Reject' : 'Approve and apply'} ${run.action_type}`,
      'prov:startedAtTime': run.decided_at, 'prov:wasAssociatedWith': ref(`actor/${run.decided_by}`), 'prov:used': [ref(proposal), ...edits.map(e => ref(`${e.object_type}/${e.object_id}/${e.property}@before-${e.edit_id}`))],
      'prov:wasInformedBy': ref(propose), 'cdd:note': run.decision_note })
    for (const e of edits) {
      const base = `${e.object_type}/${e.object_id}/${e.property}`
      graph.push(
        { '@id': ns + `${base}@before-${e.edit_id}`, '@type': 'prov:Entity', 'prov:specializationOf': ref(base), 'prov:value': e.old_value },
        { '@id': ns + `${base}@edit-${e.edit_id}`, '@type': 'prov:Entity', 'prov:specializationOf': ref(base), 'prov:value': e.new_value,
          'prov:wasGeneratedBy': ref(decide), 'prov:wasRevisionOf': ref(`${base}@before-${e.edit_id}`), 'prov:wasDerivedFrom': ref(proposal), 'prov:generatedAtTime': e.edited_at },
      )
    }
  }
  return { '@context': { prov: 'http://www.w3.org/ns/prov#', rdfs: 'http://www.w3.org/2000/01/rdf-schema#', cdd: ns }, '@graph': graph }
}

export async function handleApi(req: Request, env: Env, url: URL): Promise<Response> {
  const db = env.DB
  const user = req.headers.get('X-Demo-User') || 'director'
  const parts = url.pathname.replace(/^\/api\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  const route = `${req.method} ${parts[0] ?? ''}`
  try {
    switch (route) {
      case 'GET meta': {
        const [actors, action_types, property_defs] = await db.batch([db.prepare('SELECT * FROM actor'), db.prepare('SELECT * FROM action_type'), db.prepare('SELECT * FROM property_def')])
        return json({ actors: actors.results, action_types: action_types.results, property_defs: property_defs.results })
      }
      case 'GET buildings': {
        if (parts[1]) return json(await buildingDetail(db, parts[1]))
        const n: Record<string, number> = {}
        for (const c of await conflicts(db)) n[c.building_id] = (n[c.building_id] ?? 0) + 1
        return json((await all(db, BUILDINGS_SQL)).map(b => ({ ...b, conflict_count: n[b.building_id as string] ?? 0 })))
      }
      case 'GET conflicts':
        return json(await conflicts(db))
      case 'GET facts':
        return json(await all(db, 'SELECT * FROM fact ORDER BY fact_id'))
      case 'GET msba':
        if (!parts[1]) return json(await checkMsbaAll(db))
        if (!(await db.prepare('SELECT 1 FROM building WHERE building_id = ?').bind(parts[1]).first())) throw new HttpError(404, `building ${parts[1]} not found`)
        return json(await checkMsba(db, parts[1]))
      case 'GET actions': {
        if (parts[1]) return json(await getRun(db, Number(parts[1])))
        const status = url.searchParams.get('status'), oid = url.searchParams.get('object_id')
        return json(await runs(db, `SELECT * FROM action_run WHERE (?1 IS NULL OR status = ?1) AND (?2 IS NULL OR object_id = ?2) ORDER BY run_id DESC LIMIT 200`, status, oid))
      }
      case 'POST actions': {
        if (!(await db.prepare('SELECT 1 FROM actor WHERE actor_id = ?').bind(user).first())) throw new HttpError(403, `unknown user ${user}`)
        if (parts[1] && parts[2] === 'decide') {
          const body = await req.json<{ decision: 'approve' | 'reject'; note?: string }>()
          return json(await decideAction(db, Number(parts[1]), body?.decision, user, body?.note, (run) => rememberDecision(env, run)))
        }
        if (parts[1]) break
        // Over HTTP the caller is the proposer; only the agent module may propose on someone's behalf.
        const { on_behalf_of: _o, model_id: _m, ...p } = await req.json<ProposeInput>()
        return json(await proposeAction(db, p, user), 201)
      }
      case 'GET audit': {
        const [r, edits, ai_calls] = await db.batch([
          db.prepare('SELECT * FROM action_run ORDER BY run_id DESC LIMIT 200'),
          db.prepare('SELECT * FROM edit_log ORDER BY edit_id DESC LIMIT 200'),
          db.prepare('SELECT * FROM ai_call ORDER BY call_id DESC LIMIT 200'),
        ])
        return json({ runs: (r.results as Row[]).map(toRun), edits: edits.results, ai_calls: ai_calls.results })
      }
      case 'GET prov': {
        const run = await getRun(db, Number(parts[1]))
        const ids = run.evidence_ids
        const [actors, evidence, edits] = await db.batch([
          db.prepare('SELECT * FROM actor WHERE actor_id IN (?, ?, ?)').bind(run.proposed_by, run.proposed_on_behalf_of ?? '', run.decided_by ?? ''),
          db.prepare(`SELECT e.*, d.url FROM evidence e LEFT JOIN document d ON d.doc_id = e.doc_id WHERE e.evidence_id IN (SELECT value FROM json_each(?))`).bind(JSON.stringify(ids)),
          db.prepare('SELECT * FROM edit_log WHERE run_id = ? ORDER BY edit_id').bind(run.run_id),
        ])
        return new Response(JSON.stringify(prov(run, actors.results as Row[], evidence.results as Row[], edits.results as Row[]), null, 2), { headers: { 'content-type': 'application/ld+json' } })
      }
      case 'GET briefs':
        return json(await briefRows(db, url.searchParams.get('building_id')))
    }
    return json({ error: `no route ${req.method} ${url.pathname}` }, 404)
  } catch (e) {
    if (e instanceof HttpError) return json({ error: e.message }, e.status)
    if (e instanceof SyntaxError) return json({ error: 'invalid JSON body' }, 400)
    throw e
  }
}
