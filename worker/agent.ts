import { callLlm, parseJson, type Msg } from './llm'
import { checkMsba } from './rules'
import { proposeAction } from './actions'
import { handleApi } from './api'
import { recall, remember, saveTurn, type MemoryHit } from './memory'

type Provenance = 'PUBLIC' | 'DERIVED' | 'SIMULATED'
type Citation =
  | { type: 'doc'; evidence_id: string; doc_id: string; page: number; quote: string; url: string; provenance?: Provenance }
  | { type: 'row'; table: string; pk: string; column: string; value: string | number | null; provenance: Provenance }
type Row = Record<string, unknown>
interface Claim { text: string; provenance: Provenance; citations: Citation[] }

// Everything any tool returned in THIS conversation, keyed by the id the model must cite.
type Seen = Map<string, Citation>

const RANK: Record<Provenance, number> = { PUBLIC: 0, DERIVED: 1, SIMULATED: 2 }
// shortcut: per-table fallback when property_def has no row for a column; property_def wins when loaded.
const TABLE_PROV: Record<string, Provenance> = { building_system: 'SIMULATED', work_order: 'SIMULATED', cost_option: 'SIMULATED', msba_check: 'DERIVED', action_run: 'DERIVED', conflict_v: 'DERIVED',
  'building.conflict_count': 'DERIVED', 'building.open_work_orders': 'SIMULATED' }
const MARK = /\[\[([^\][]+)\]\]/g
const IDK = "I don't know from the loaded data."

// ---------- citation validator (pure, tested) ----------

export function validateCitations(text: string, seen: Seen): { text: string; citations: Citation[]; dropped: string[] } {
  const citations = new Map<string, Citation>()
  const dropped: string[] = []
  let out = text.replace(MARK, (_m, id: string) => {
    const c = seen.get(id.trim())
    if (!c) { dropped.push(id.trim()); return '' }
    citations.set(id.trim(), c)
    return `[[${id.trim()}]]`
  })
  if (dropped.length) out += `\n\n_Removed ${dropped.length} citation(s) the tools did not return in this conversation: ${dropped.join(', ')}._`
  const list = [...citations.values()]
  if (list.some((c) => c.provenance === 'SIMULATED') && !/simulat/i.test(text))
    out += '\n\n_Note: some cited values are SIMULATED demo data, not real BPS records._'
  return { text: out, citations: list, dropped }
}

// ---------- tools over D1 (narrow, read-only except propose) ----------

interface Ctx { env: Env; seen: Seen; prov: Map<string, Provenance>; user: string; proposed: number[] }

function rows(ctx: Ctx, table: string, pk: (r: Row) => string, list: Row[]): Row[] {
  return list.map((r) => {
    const ref = `${table}:${pk(r)}`
    let first: Citation | undefined // first non-id column
    for (const [col, v] of Object.entries(r)) {
      if (v !== null && typeof v === 'object') continue
      const provenance = ctx.prov.get(`${table}.${col}`) ?? TABLE_PROV[`${table}.${col}`] ?? (r.provenance as Provenance | undefined) ?? TABLE_PROV[table] ?? 'PUBLIC'
      const c: Citation = { type: 'row', table, pk: pk(r), column: col, value: v as string | number | null, provenance }
      ctx.seen.set(`${ref}:${col}`, c)
      if (!col.endsWith('_id')) first ??= c
    }
    // models also cite a whole row by its bare _ref; point that at its most telling column
    const whole = ctx.seen.get(`${ref}:verdict`) ?? ctx.seen.get(`${ref}:doc_value`) ?? ctx.seen.get(`${ref}:value_num`) ?? first
    if (whole) ctx.seen.set(ref, whole)
    return { _ref: ref, ...r }
  })
}

function docs(ctx: Ctx, list: Row[]): void {
  for (const r of list) {
    if (!r.evidence_id || r.quote == null) continue
    ctx.seen.set(String(r.evidence_id), { type: 'doc', evidence_id: String(r.evidence_id), doc_id: String(r.doc_id), page: Number(r.page), quote: String(r.quote), url: String(r.url ?? ''), provenance: (r.doc_provenance as Provenance | undefined) ?? 'PUBLIC' })
  }
}

const all = async (env: Env, sql: string, ...args: unknown[]) => (await env.DB.prepare(sql).bind(...args).all<Row>()).results

// Read the same JSON the screens read, so the agent never disagrees with them.
async function api<T>(ctx: Ctx, path: string): Promise<T | null> {
  const u = new URL(`https://desk${path}`)
  const res = await handleApi(new Request(u), ctx.env, u)
  return res.ok ? ((await res.json()) as T) : null
}

// Registers an API citation in ctx.seen and returns the id the model must cite.
async function citer(ctx: Ctx): Promise<(c: Citation) => string> {
  const docProv = new Map((await all(ctx.env, 'SELECT doc_id, provenance FROM document')).map((r) => [r.doc_id, r.provenance as Provenance]))
  return (c) => {
    const key = c.type === 'doc' ? c.evidence_id : `${c.table}:${c.pk}:${c.column}`
    if (!ctx.seen.has(key)) ctx.seen.set(key, c.type === 'doc' ? { ...c, provenance: docProv.get(c.doc_id) ?? 'PUBLIC' } : c)
    return key
  }
}

const EVIDENCE_SQL = `SELECT f.finding_id, f.kind, f.system, f.install_year, f.condition, f.rating_raw, f.life_remaining_pct, f.deficiency,
  f.repair_cost_usd, f.priority, f.summary, f.provenance, f.status, f.evidence_id, f.doc_id, e.page, e.quote, d.url, d.title AS doc_title, d.doc_date, d.provenance AS doc_provenance
  FROM finding f LEFT JOIN evidence e ON e.evidence_id = f.evidence_id LEFT JOIN document d ON d.doc_id = f.doc_id`

const TOOLS: Record<string, { description: string; params: Record<string, string>; required: string[]; run: (ctx: Ctx, a: Row) => Promise<unknown> }> = {
  list_featured_buildings: {
    description: 'Portfolio: the featured buildings (the ones the desk tracks closely) with id, name, number of source conflicts and open work orders.',
    params: {}, required: [],
    run: async (ctx) => {
      const list = (await api<Row[]>(ctx, '/api/buildings')) ?? []
      return rows(ctx, 'building', (r) => String(r.building_id), list.filter((b) => b.featured === 1)
        .map(({ building_id, name, neighborhood, conflict_count, open_work_orders }) => ({ building_id, name, neighborhood, conflict_count, open_work_orders })))
    },
  },
  list_conflicts: {
    description: 'Portfolio: every conflict between sources across all buildings (or one building), each with building name, featured flag and cite ids. Use for "which buildings have conflicting sources".',
    params: { building_id: 'string' }, required: [],
    run: async (ctx, a) => {
      const [list, names, cite] = await Promise.all([api<(Row & { citations: Citation[] })[]>(ctx, '/api/conflicts'), all(ctx.env, 'SELECT building_id, name, featured FROM building'), citer(ctx)])
      const b = new Map(names.map((r) => [r.building_id, r]))
      return (list ?? []).filter((c) => !a.building_id || c.building_id === a.building_id)
        .map(({ citations, ...c }) => ({ ...c, name: b.get(c.building_id)?.name, featured: b.get(c.building_id)?.featured === 1, cite_ids: citations.map(cite) }))
    },
  },
  portfolio_facts: {
    description: 'Portfolio-wide facts: capital plan totals per fiscal year (raw rows double count, dedup is one row per project), enrollment, critical ratings, MSBA counts. Cite with [[<_ref>]].',
    params: {}, required: [],
    run: async (ctx) => rows(ctx, 'fact', (r) => String(r.fact_id), (await api<Row[]>(ctx, '/api/facts')) ?? []),
  },
  search_buildings: {
    description: 'Find buildings by name, school name, neighborhood or id. Several buildings can share a name (e.g. three "Quincy").',
    params: { query: 'string' }, required: ['query'],
    run: async (ctx, a) => {
      const q = `%${String(a.query ?? '')}%`
      return rows(ctx, 'building', (r) => String(r.building_id), await all(ctx.env,
        'SELECT building_id, name, school_name_sy2026, neighborhood, typology, year_built, featured FROM building WHERE name LIKE ?1 OR school_name_sy2026 LIKE ?1 OR building_id LIKE ?1 OR neighborhood LIKE ?1 ORDER BY featured DESC LIMIT 10', q))
    },
  },
  get_building: {
    description: 'Key facts, per-property provenance and the systems table (install year, condition 1 Excellent..5 Critical, costs) for one building.',
    params: { building_id: 'string' }, required: ['building_id'],
    run: async (ctx, a) => {
      const id = String(a.building_id)
      const b = await all(ctx.env, 'SELECT * FROM building WHERE building_id = ?', id)
      if (!b.length) return { error: `no building ${id}` }
      const systems = await all(ctx.env, 'SELECT * FROM building_system WHERE building_id = ? ORDER BY system', id)
      return { building: rows(ctx, 'building', () => id, b)[0], systems: rows(ctx, 'building_system', (r) => `${id}/${r.system}`, systems) }
    },
  },
  get_evidence: {
    description: 'Findings extracted from documents (consultant FCA PDFs, committee minutes), each with page and exact quote. Cite with the evidence_id.',
    params: { building_id: 'string', system: 'string' }, required: ['building_id'],
    run: async (ctx, a) => {
      const list = a.system
        ? await all(ctx.env, `${EVIDENCE_SQL} WHERE f.building_id = ? AND lower(f.system) = lower(?)`, String(a.building_id), String(a.system))
        : await all(ctx.env, `${EVIDENCE_SQL} WHERE f.building_id = ?`, String(a.building_id))
      docs(ctx, list)
      return rows(ctx, 'finding', (r) => String(r.finding_id), list)
    },
  },
  get_conflicts: {
    description: 'Conflicts between sources (document vs systems table, boiler work orders vs FCA, minutes request vs MSBA rules), each with cite ids, plus boiler failure work orders in the last 24 months.',
    params: { building_id: 'string' }, required: ['building_id'],
    run: async (ctx, a) => {
      const d = await api<{ building: Row; conflicts: (Row & { citations: Citation[] })[]; work_orders: { heating_lockouts_24mo: number } }>(ctx, `/api/buildings/${encodeURIComponent(String(a.building_id))}`)
      if (!d) return { error: `no building ${a.building_id}` }
      const cite = await citer(ctx)
      const id = String(d.building.building_id)
      return {
        conflicts: d.conflicts.map(({ citations, ...c }) => ({ ...c, cite_ids: citations.map(cite) })),
        heating_lockouts_24mo: { value: d.work_orders.heating_lockouts_24mo, cite_id: cite({ type: 'row', table: 'work_order', pk: id, column: 'heating_lockouts_24mo', value: d.work_orders.heating_lockouts_24mo, provenance: 'SIMULATED' }) },
      }
    },
  },
  get_outside_data: {
    description: 'Real outside public data for a building, not in the hackathon files: DESE attendance, chronic absence, accountability, class size; Climate Ready Boston flood zone and tract vulnerability; Boston building permits; Boston-wide resident children (building_id "*").',
    params: { building_id: 'string' }, required: ['building_id'],
    run: async (ctx, a) => rows(ctx, 'external_fact', (r) => `${r.building_id}/${r.label}`,
      await all(ctx.env, "SELECT building_id, source, label, value, provenance, note FROM external_fact WHERE building_id IN (?, '*') ORDER BY ord", String(a.building_id))),
  },
  get_work_orders: {
    description: 'Work-order counts by trade and the 15 most recent work orders (simulated data) for a building, optionally filtered by trade.',
    params: { building_id: 'string', trade: 'string' }, required: ['building_id'],
    run: async (ctx, a) => {
      const id = String(a.building_id), t = a.trade ? `%${String(a.trade)}%` : '%'
      const by = await all(ctx.env, 'SELECT trade, count(*) AS n, sum(status != \'closed\') AS open FROM work_order WHERE building_id = ? AND trade LIKE ? GROUP BY trade ORDER BY n DESC', id, t)
      const recent = await all(ctx.env, 'SELECT wo_id, opened, trade, priority, description, status FROM work_order WHERE building_id = ? AND trade LIKE ? ORDER BY opened DESC LIMIT 15', id, t)
      return { by_trade: rows(ctx, 'work_order', (r) => `${id}/trade=${r.trade}`, by), recent: rows(ctx, 'work_order', (r) => `${id}/${r.wo_id}`, recent) }
    },
  },
  msba_check: {
    description: 'Deterministic MSBA pathway check (Accelerated Repair, Core Program, Local capital) with rule-by-rule results and citations to the regulations.',
    params: { building_id: 'string' }, required: ['building_id'],
    run: async (ctx, a) => {
      const id = String(a.building_id)
      const m = await checkMsba(ctx.env.DB, id)
      // the rules' source documents (real MSBA regulations/guides) are citable by doc_id and open at the cited page
      const url = new Map((await all(ctx.env, 'SELECT doc_id, url FROM document')).map((d) => [String(d.doc_id), String(d.url ?? '')]))
      for (const p of m.pathways) for (const r of p.rules)
        if (r.cite?.doc_id && !ctx.seen.has(r.cite.doc_id))
          ctx.seen.set(r.cite.doc_id, url.get(r.cite.doc_id)
            ? { type: 'doc', evidence_id: r.cite.doc_id, doc_id: r.cite.doc_id, page: r.cite.page ?? 1, quote: r.cite.label, url: url.get(r.cite.doc_id)!, provenance: 'PUBLIC' }
            : { type: 'row', table: 'msba_rule', pk: r.cite.doc_id, column: 'cite', value: r.cite.label, provenance: 'PUBLIC' })
      return { ...m, pathways: rows(ctx, 'msba_check', (r) => `${id}/${r.program}`, m.pathways as unknown as Row[]) }
    },
  },
  propose_action: {
    description: 'PROPOSE (never approve) an action for a human to approve: ConfirmDataCorrection, AcceptFinding, FlagForSOI, ApproveCommitteeBrief. Only when the user asks.',
    params: { action_type: 'string', object_type: 'string', object_id: 'string', rationale: 'string', params: 'object', evidence_ids: 'array' },
    required: ['action_type', 'object_type', 'object_id', 'rationale'],
    run: async (ctx, a) => {
      const run = await proposeAction(ctx.env.DB, {
        action_type: String(a.action_type), object_type: String(a.object_type), object_id: String(a.object_id),
        params: (a.params as Record<string, unknown>) ?? {}, rationale: String(a.rationale ?? ''),
        evidence_ids: Array.isArray(a.evidence_ids) ? a.evidence_ids.map(String) : [], on_behalf_of: ctx.user, model_id: ctx.env.MODEL,
      }, 'agent')
      ctx.proposed.push(run.run_id)
      return rows(ctx, 'action_run', (r) => String(r.run_id), [{ run_id: run.run_id, action_type: run.action_type, status: run.status, check_results: run.check_results }])[0]
    },
  },
}

export const TOOL_DEFS = Object.entries(TOOLS).map(([name, t]) => ({
  type: 'function',
  function: {
    name, description: t.description,
    parameters: { type: 'object', required: t.required, properties: Object.fromEntries(Object.entries(t.params).map(([k, type]) => [k, type === 'array' ? { type, items: { type: 'string' } } : { type }])) },
  },
}))

async function runTool(ctx: Ctx, name: string, args: Row): Promise<string> {
  const t = TOOLS[name]
  if (!t) return JSON.stringify({ error: `unknown tool ${name}` })
  try {
    return JSON.stringify(await t.run(ctx, args)).slice(0, 20000)
  } catch (e) {
    return JSON.stringify({ error: e instanceof Error ? e.message : String(e) })
  }
}

async function newCtx(env: Env, req: Request): Promise<Ctx> {
  const prov = new Map((await all(env, 'SELECT object_type, property, provenance FROM property_def')).map((r) => [`${r.object_type}.${r.property}`, r.provenance as Provenance]))
  return { env, seen: new Map(), prov, user: req.headers.get('X-Demo-User') || 'director', proposed: [] }
}

const SYSTEM = `You support a Boston Public Schools facilities director preparing for a School Committee meeting.
Be brief. Use the tools; never answer from memory. Every number or fact must carry a citation marker right after it:
- a document quote: [[<evidence_id>]]
- a table value: [[<_ref>:<column>]], using the _ref field of the row a tool returned, e.g. [[building_system:BPS-049/Roof:install_year]], or [[<_ref>]] for a whole row.
- a value that comes with cite_id / cite_ids: [[<that id>]].
Only cite ids that tools returned in this conversation.
For questions about several or all buildings use the list_* / portfolio tools first (list_conflicts, list_featured_buildings, portfolio_facts). Call independent tools together in one step.
For a fact about one building, call get_conflicts for it in the same step as the other tools; if a conflict covers that fact, give both values with their citations. Say PUBLIC / DERIVED / SIMULATED for values; always call simulated data "simulated".
When sources disagree, show both sides with their citations. If the tools return nothing relevant, answer exactly: "${IDK}"
You can only PROPOSE actions (propose_action) for a human to approve; never claim anything is approved, submitted or decided.`

// ---------- handlers ----------

const MAX_STEPS = 5

async function chat(req: Request, env: Env, exec?: ExecutionContext): Promise<Response> {
  const body = (await req.json()) as { messages?: { role: string; content: string }[]; building_id?: string; thread_id?: string }
  const history = (body.messages ?? []).filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string').slice(-12)
  if (!history.length || history[history.length - 1].role !== 'user') return Response.json({ error: 'messages must end with a user message' }, { status: 400 })
  const ctx = await newCtx(env, req)
  const userText = history[history.length - 1].content
  // memory must never slow or break chat: 1.5 s budget, else answer without it
  const mems: MemoryHit[] = await Promise.race([
    recall(env, { user_id: ctx.user, query: userText, building_id: body.building_id ?? null }).catch(() => []),
    new Promise<MemoryHit[]>((r) => setTimeout(() => r([]), 1500)),
  ])
  for (const m of mems) ctx.seen.set(`mem:${m.memory_id}`, { type: 'row', table: 'memory', pk: m.memory_id, column: 'text', value: m.text, provenance: m.provenance })
  const memBlock = mems.length ? `\n\nWhat the desk remembers (cite as [[mem:<id>]]; memories are not evidence; prefer documents and tables when they disagree):\n${mems.map((m) => `- [mem:${m.memory_id}] (${m.kind}${m.building_id ? `, ${m.building_id}` : ''}) ${m.text}`).join('\n')}` : ''
  const messages: Msg[] = [
    { role: 'system', content: SYSTEM + (body.building_id ? `\nThe user has building ${body.building_id} open.` : '') + memBlock },
    ...history.map((m) => ({ role: m.role, content: m.content.slice(0, 4000) })),
  ]
  const toolCalls: { name: string; args: unknown }[] = []
  let model = env.MODEL as string, answer = ''
  const t0 = Date.now()
  for (let step = 0; step < MAX_STEPS; step++) {
    const last = step === MAX_STEPS - 1 || Date.now() - t0 > 30_000 // out of steps or time: force a final answer
    const r = await callLlm(env, 'chat', last ? { messages } : { messages, tools: TOOL_DEFS }, { timeoutMs: [25_000, 20_000], max_tokens: 1200 })
    model = r.model
    if (last || !r.tool_calls.length) { answer = r.content; break }
    messages.push({ role: 'assistant', content: r.content, tool_calls: r.tool_calls.map((c) => ({ id: c.id, type: 'function', function: { name: c.name, arguments: JSON.stringify(c.args) } })) })
    toolCalls.push(...r.tool_calls.map((c) => ({ name: c.name, args: c.args })))
    const results = await Promise.all(r.tool_calls.map((c) => runTool(ctx, c.name, c.args)))
    r.tool_calls.forEach((c, i) => messages.push({ role: 'tool', tool_call_id: c.id, content: results[i] }))
  }
  let v = validateCitations(answer, ctx.seen)
  if (!v.citations.length && ctx.seen.size) {
    // the tools found citable data but the answer cited none of it: one rewrite before giving up
    const ids = [...ctx.seen.keys()].slice(0, 200).join(', ')
    const r = await callLlm(env, 'chat:recite', { messages: [...messages, { role: 'assistant', content: answer }, { role: 'user', content: `Rewrite your answer citing only these ids, as [[id]] right after each fact: ${ids}` }] }, { timeoutMs: [15_000, 12_000], max_tokens: 1200 }).catch(() => null)
    if (r) { model = r.model; v = validateCitations(r.content, ctx.seen) }
  }
  const ok = v.citations.length > 0 || ctx.proposed.length > 0
  const turn = { thread_id: body.thread_id ?? null, user_id: ctx.user, building_id: body.building_id ?? null, user_text: userText, answer: ok ? v.text : IDK, citations: ok ? v.citations : [], tool_calls: toolCalls, model }
  const thread_id = await saveTurn(env, turn).catch((e) => { console.error('saveTurn', e); return body.thread_id ?? crypto.randomUUID() })
  exec?.waitUntil(remember(env, { ...turn, thread_id }))
  return Response.json({ answer: turn.answer, citations: turn.citations, tool_calls: toolCalls, proposed_run_ids: ctx.proposed, model, thread_id, memories_used: mems })
}

const AUDIENCE = {
  committee: '5 to 8 claims, decision-oriented, for the School Committee. Include the MSBA pathway verdicts and every open conflict between sources (both sides).',
  family: '3 to 5 plain-language claims for families. No jargon, no acronyms without explanation.',
}

async function brief(req: Request, env: Env): Promise<Response> {
  const body = (await req.json()) as { building_id?: string; audience?: string }
  const id = String(body.building_id ?? '')
  const audience = body.audience === 'family' ? 'family' : body.audience === 'committee' ? 'committee' : null
  if (!id || !audience) return Response.json({ error: 'building_id and audience (committee|family) required' }, { status: 400 })
  const ctx = await newCtx(env, req)
  const gathered: Record<string, string> = {}
  for (const t of ['get_building', 'get_evidence', 'get_conflicts', 'get_work_orders', 'get_outside_data', 'msba_check']) gathered[t] = await runTool(ctx, t, { building_id: id })
  if (gathered.get_building.includes('"error"')) return Response.json({ error: `no building ${id}` }, { status: 404 })

  // One call, no tool loop: the tools already ran above. JSON is asked for in the prompt, not via response_format (Grok's JSON mode took 150 s).
  const r = await callLlm(env, `brief:${audience}`, {
    messages: [
      { role: 'system', content: `${SYSTEM}\nReply with only a JSON object, no prose: {"claims":[{"text":string,"provenance":"PUBLIC"|"DERIVED"|"SIMULATED","citations":[string ids]}]}. ${AUDIENCE[audience]} Each claim is one sentence of at most 30 words. Put citation ids only in the citations array (evidence_id, cite_id, <_ref>:<column> or <_ref>), not in text.` },
      { role: 'user', content: `Building ${id}. Tool results:\n${Object.entries(gathered).map(([k, v]) => `## ${k}\n${v}`).join('\n\n')}` },
    ],
  }, { timeoutMs: [38_000, 20_000], max_tokens: 2000, json: true })
  const parsed = parseJson(r.content)?.claims
  const raw: { text?: unknown; provenance?: unknown; citations?: unknown }[] = Array.isArray(parsed) ? parsed : []

  let dropped = 0
  const claims: Claim[] = []
  for (const c of raw) {
    const ids = Array.isArray(c.citations) ? c.citations.map(String) : []
    const cites = ids.map((i) => ctx.seen.get(i)).filter((x): x is Citation => !!x)
    dropped += ids.length - cites.length
    if (!cites.length || typeof c.text !== 'string') continue // uncited claim: drop
    // claim provenance is at least as weak as its weakest source
    let prov: Provenance = c.provenance === 'DERIVED' || c.provenance === 'SIMULATED' ? c.provenance : 'PUBLIC'
    for (const x of cites) if (x.provenance && RANK[x.provenance] > RANK[prov]) prov = x.provenance
    claims.push({ text: c.text, provenance: prov, citations: cites })
  }
  if (!claims.length) return Response.json({ error: IDK, model: r.model }, { status: 422 })

  const ref = (c: Citation) => (c.type === 'doc' ? `${c.doc_id} p.${c.page}` : `${c.table} ${c.pk} ${c.column}`)
  const body_md = [
    `# ${audience === 'committee' ? 'School Committee brief' : 'Family update'}: ${id}`,
    '_AI draft. Not approved until a facilities director or superintendent approves it._',
    '',
    ...claims.map((c) => `- **${c.provenance}** ${c.text} (${c.citations.map(ref).join('; ')})`),
    ...(dropped ? ['', `_${dropped} citation(s) the model invented were removed._`] : []),
  ].join('\n')

  const ins = await env.DB.prepare('INSERT INTO brief (building_id, audience, body_md, claims_json, model_id) VALUES (?,?,?,?,?) RETURNING brief_id')
    .bind(id, audience, body_md, JSON.stringify(claims), r.model).first<{ brief_id: number }>()
  const brief_id = ins!.brief_id
  const evidence_ids = [...new Set(claims.flatMap((c) => c.citations.flatMap((x) => (x.type === 'doc' ? [x.evidence_id] : []))))]
  const run = await proposeAction(env.DB, {
    action_type: 'ApproveCommitteeBrief', object_type: 'brief', object_id: String(brief_id), params: { building_id: id, audience },
    rationale: `AI-drafted ${audience} brief for ${id}: ${claims.length} cited claims.`, evidence_ids, on_behalf_of: ctx.user, model_id: r.model,
  }, 'agent')
  await env.DB.prepare('UPDATE brief SET run_id = ? WHERE brief_id = ?').bind(run.run_id, brief_id).run()
  return Response.json({ brief_id, body_md, claims, run_id: run.run_id, model: r.model })
}

export async function handleAgent(req: Request, env: Env, url: URL, exec?: ExecutionContext): Promise<Response> {
  try {
    if (req.method === 'POST' && url.pathname === '/api/agent/chat') return await chat(req, env, exec)
    if (req.method === 'POST' && url.pathname === '/api/agent/brief') return await brief(req, env)
  } catch (e) {
    // both models failed or timed out: answer fast with a reason instead of hanging
    console.error('agent', e)
    return Response.json({ error: `The AI model did not answer in time (${e instanceof Error ? e.message : String(e)}). Try again.` }, { status: 504 })
  }
  return Response.json({ error: 'not found' }, { status: 404 })
}
