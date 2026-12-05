// MSBA pathway rules as code. Every rule carries a page cite into the PDFs loaded by package B.
// Sources: 963 CMR 2.00 (unofficial text, rev. May 10 2024), MSBA SOI roundtable Jan 2025, SOI user guide 2026, Module 3.

export interface MsbaRule { rule: string; passed: boolean | null; detail: string; cite: { doc_id: string; page: number | null; label: string } }
export interface MsbaPathway { program: 'Accelerated Repair' | 'Core Program' | 'Local capital'; verdict: 'eligible' | 'not_eligible' | 'needs_human'; rules: MsbaRule[] }
export interface MsbaCheck { building_id: string; pathways: MsbaPathway[]; caveat: string }

export interface MsbaInput {
  building_id: string
  enrollment: number | null
  design_capacity_sim: number | null
  building_status_sim: string | null
  systems: { system: string; install_year: number | null; condition: number | null; replacement_cost_usd: number | null }[]
  conflicts: { system: string; field: string; doc_value: string | null; table_value: string | null }[]
  requests: string[] // minutes_request summaries for this building
  capital_fy27_usd: number
  capital_fy27_projects: number
}

const ROOF = 'Roof', WINDOWS = 'Windows & exterior doors'
const ROOF_MAX_YEAR = 2006, WINDOWS_MAX_YEAR = 1996, MIN_COST = 250_000

const C = {
  arpScope: { doc_id: 'guide-roundtable', page: 11, label: 'MSBA 2025 SOI roundtable, slide 11: ARP scope = windows, roof, heat pump conversion' },
  arpAges: { doc_id: 'guide-roundtable', page: 11, label: 'MSBA 2025 SOI roundtable, slide 11: roof installed ≤2006, windows ≤1996' },
  arpCost: { doc_id: 'guide-roundtable', page: 12, label: 'MSBA 2025 SOI roundtable, slide 12: total project cost > $250,000' },
  minBudget: { doc_id: 'reg-963cmr2', page: 8, label: '963 CMR 2.03(2): budgets under $250,000 not eligible' },
  overcrowd: { doc_id: 'reg-963cmr2', page: 54, label: '963 CMR 2.15(5): ARP district certifies school is not overcrowded' },
  consolidation: { doc_id: 'reg-963cmr2', page: 54, label: '963 CMR 2.15(4)(e): school not being considered for consolidation' },
  maintenance: { doc_id: 'reg-963cmr2', page: 13, label: '963 CMR 2.04(3): no funding for a project resulting from lack of routine maintenance' },
  priorities: { doc_id: 'guide-soi', page: 5, label: 'MSBA SOI User Guide 2026 p.5-6: eight statutory priorities (M.G.L. c.70B s.8)' },
  eligibility: { doc_id: 'reg-963cmr2', page: 21, label: '963 CMR 2.06: 270-day Eligibility Period (Module 1) after Board invitation' },
  module3: { doc_id: 'guide-module3', page: 23, label: 'MSBA Module 3: eligibility period tasks and local funding authorization' },
  capital: { doc_id: 'capital-plan-fy27', page: null, label: 'BPS FY27 Capital Plan (PUBLIC), deduped by package A' },
}

export const isArpBoilerRequest = (r: string) => /boiler/i.test(r) && /accelerated|\bARP\b|MSBA/i.test(r) && !/heat pump/i.test(r)

const verdict = (rules: MsbaRule[]): MsbaPathway['verdict'] =>
  rules.some(r => r.passed === false) ? 'not_eligible' : rules.some(r => r.passed === null) ? 'needs_human' : 'eligible'

const usd = (n: number) => '$' + Math.round(n).toLocaleString('en-US')

export function evaluateMsba(i: MsbaInput): MsbaCheck {
  const sys = (name: string) => i.systems.find(s => s.system === name)
  const roof = sys(ROOF), windows = sys(WINDOWS)
  const roofConflict = i.conflicts.find(c => c.system === ROOF && c.field === 'install_year')
  const util = i.enrollment != null && i.design_capacity_sim ? i.enrollment / i.design_capacity_sim : null
  const utilTxt = util == null ? '' : `${i.enrollment} enrolled vs design capacity ${i.design_capacity_sim} (SIMULATED) = ${Math.round(util * 100)}%`

  // Scope: a minutes request for a stand-alone boiler is outside ARP since the 2023 round.
  const boilerAsk = i.requests.find(isArpBoilerRequest)
  const scope: MsbaRule = boilerAsk
    ? { rule: 'Requested scope is an ARP scope', passed: false, cite: C.arpScope,
        detail: `Request "${boilerAsk}" is a stand-alone boiler. ARP covers roofs, windows/doors and heat pump conversions; boilers were last invited in 2022. A heat pump conversion needs no steam distribution piping.` }
    : { rule: 'Requested scope is an ARP scope', passed: true, cite: C.arpScope, detail: 'No out-of-scope request; evaluated roof and windows/doors.' }

  // System age: a disputed roof year that changes the answer must be confirmed by a human.
  const roofYears = [roof?.install_year, roofConflict ? Number(roofConflict.doc_value) : undefined].filter((y): y is number => y != null && !Number.isNaN(y))
  const roofQual = roofYears.map(y => y <= ROOF_MAX_YEAR)
  const winQual = windows?.install_year != null && windows.install_year <= WINDOWS_MAX_YEAR
  let age: MsbaRule
  if (roofConflict && new Set(roofQual).size > 1)
    age = { rule: 'System age meets ARP criteria', passed: null, cite: C.arpAges,
      detail: `Confirm roof installation year: FCA PDF says ${roofConflict.doc_value}, systems table says ${roofConflict.table_value}. Only ${ROOF_MAX_YEAR} or earlier qualifies.` +
        (winQual ? ` Windows (installed ${windows!.install_year}) qualify on their own.` : '') }
  else if (roofQual.some(Boolean) || winQual)
    age = { rule: 'System age meets ARP criteria', passed: true, cite: C.arpAges,
      detail: [roofQual.some(Boolean) && `roof installed ${Math.min(...roofYears)}`, winQual && `windows installed ${windows!.install_year}`].filter(Boolean).join('; ') + ' (SIMULATED systems table)' }
  else
    age = { rule: 'System age meets ARP criteria', passed: false, cite: C.arpAges,
      detail: `Roof ${roof?.install_year ?? 'unknown'} (needs ≤${ROOF_MAX_YEAR}), windows ${windows?.install_year ?? 'unknown'} (needs ≤${WINDOWS_MAX_YEAR}).` }

  const arpCost = (roof?.replacement_cost_usd ?? 0) + (windows?.replacement_cost_usd ?? 0)
  const arp: MsbaRule[] = [
    scope, age,
    { rule: 'Total project cost > $250,000', passed: arpCost > MIN_COST, cite: C.arpCost, detail: `Roof + windows replacement estimate ${usd(arpCost)} (SIMULATED)` },
    { rule: 'School is not overcrowded', passed: util == null ? null : util <= 1, cite: C.overcrowd, detail: utilTxt || 'Enrollment or design capacity missing' },
    consolidationRule(i.building_status_sim, utilTxt),
    { rule: 'Not caused by lack of routine maintenance', passed: null, cite: C.maintenance, detail: 'District must certify; work-order history is evidence, not proof. Human judgement.' },
  ]

  const poor = i.systems.filter(s => (s.condition ?? 0) >= 4).map(s => s.system)
  const prios = [util != null && util > 1 && 'P2 overcrowding (enrollment above design capacity; MSBA judges severity)', poor.length > 0 && `P5 systems (${poor.length} rated 4-5: ${poor.slice(0, 4).join(', ')})`].filter(Boolean)
  const coreCost = i.systems.reduce((a, s) => a + (s.replacement_cost_usd ?? 0), 0)
  const core: MsbaRule[] = [
    { rule: 'Matches a statutory priority', passed: prios.length > 0, cite: C.priorities, detail: prios.length ? prios.join('; ') + ' (SIMULATED inputs)' : 'No overcrowding and no system rated 4-5' },
    { rule: 'Project budget ≥ $250,000', passed: coreCost >= MIN_COST, cite: C.minBudget, detail: `All-system replacement estimate ${usd(coreCost)} (SIMULATED)` },
    { rule: 'Not caused by lack of routine maintenance', passed: null, cite: C.maintenance, detail: 'District must certify. Human judgement.' },
    { rule: 'District can commit to the 270-day Eligibility Period', passed: null, cite: C.eligibility, detail: 'Board invitation, Module 1 tasks and local funding vote are district decisions.' },
    { rule: 'Local funding authorization planned', passed: null, cite: C.module3, detail: 'Needs a School Committee / City Council vote; none recorded in the minutes.' },
  ]

  const local: MsbaRule[] = [
    { rule: 'District capital plan can fund it', passed: true, cite: C.capital,
      detail: i.capital_fy27_projects ? `${i.capital_fy27_projects} FY27 project(s), ${usd(i.capital_fy27_usd)} budgeted (PUBLIC)` : 'Always available; no FY27 line item for this building yet (PUBLIC)' },
  ]

  return {
    building_id: i.building_id,
    pathways: [
      { program: 'Accelerated Repair', verdict: verdict(arp), rules: arp },
      { program: 'Core Program', verdict: verdict(core), rules: core },
      { program: 'Local capital', verdict: 'eligible', rules: local },
    ],
    caveat: 'Rules follow the 2025 ARP round (roundtable Jan 2025) and the unofficial 963 CMR 2.00 text (rev. May 2024). The 2027 criteria are not published in this pack. Design capacity, building status and system data are SIMULATED. MSBA Board decides; this is a screening aid.',
  }
}

// No input says whether a school is being considered for consolidation, so this stays a human call.
function consolidationRule(status: string | null, utilTxt: string): MsbaRule {
  return { rule: 'School not being considered for consolidation', cite: C.consolidation, passed: null,
    detail: `No document in the pack says whether this school is under consolidation review; the district must state it. Context: status "${status ?? 'unknown'}"${utilTxt ? `, ${utilTxt}` : ''} (SIMULATED).` }
}

export async function checkMsba(db: D1Database, buildingId: string): Promise<MsbaCheck> {
  return (await checkMsbaAll(db, buildingId))[0]
}

/** One D1 batch for every building (or one), so the desk can show all 141 verdicts in a single request. */
export async function checkMsbaAll(db: D1Database, buildingId?: string): Promise<MsbaCheck[]> {
  const w = buildingId ? 'AND building_id = ?1' : ''
  const q = (sql: string) => buildingId ? db.prepare(sql).bind(buildingId) : db.prepare(sql)
  const [b, systems, conflicts, requests, capital] = await db.batch([
    q(`SELECT building_id, enrollment_sy2026, design_capacity_sim, building_status_sim FROM building WHERE 1=1 ${w} ORDER BY building_id`),
    q(`SELECT building_id, system, install_year, condition, replacement_cost_usd FROM building_system WHERE 1=1 ${w} ORDER BY system`),
    q(`SELECT building_id, system, field, doc_value, table_value FROM conflict_v WHERE 1=1 ${w}`),
    q(`SELECT f.building_id, COALESCE(f.summary, '') || ' ' || COALESCE(e.quote, '') AS summary FROM finding f LEFT JOIN evidence e ON e.evidence_id = f.evidence_id WHERE f.kind = 'minutes_request' ${w.replace('building_id', 'f.building_id')}`),
    q(`SELECT building_id, COUNT(*) AS n, COALESCE(SUM(total_budget_usd), 0) AS usd FROM capital_project WHERE fiscal_year = 2027 ${w} GROUP BY building_id`),
  ])
  type R = Record<string, unknown>
  const by = (rows: unknown[]) => {
    const m = new Map<string, R[]>()
    for (const r of rows as R[]) m.set(r.building_id as string, [...(m.get(r.building_id as string) ?? []), r])
    return m
  }
  const sys = by(systems.results), con = by(conflicts.results), req = by(requests.results), cap = by(capital.results)
  return (b.results as R[]).map(row => {
    const id = row.building_id as string
    const c = (cap.get(id)?.[0] ?? { n: 0, usd: 0 }) as { n: number; usd: number }
    return evaluateMsba({
      building_id: id,
      enrollment: (row.enrollment_sy2026 as number) ?? null,
      design_capacity_sim: (row.design_capacity_sim as number) ?? null,
      building_status_sim: (row.building_status_sim as string) ?? null,
      systems: (sys.get(id) ?? []) as unknown as MsbaInput['systems'],
      conflicts: (con.get(id) ?? []) as unknown as MsbaInput['conflicts'],
      requests: (req.get(id) ?? []).map(r => r.summary as string),
      capital_fy27_usd: c.usd,
      capital_fy27_projects: c.n,
    })
  })
}
