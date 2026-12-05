// Agent memory: Mem0's add() pipeline, ported from mem0ai/mem0 mem0/memory/main.py Memory._add_to_vector_store @ v1.0.0
// (main has since moved to an ADD-only extractor), Apache-2.0, Copyright Mem0 authors. Prompts: ./mem0-prompts.ts.
// Modified: D1 + Vectorize + Workers AI instead of Python stores. UPDATE and DELETE never overwrite or delete: the old
// row is superseded (Graphiti-style validity window: status, invalid_at, superseded_by) and the new text is a new row.
// Every event also goes to memory_event (Mem0's history table). Memories carry kind, building, provenance and citations.
// See THIRD_PARTY_NOTICES.md.
import type { ActionRun } from './actions'
import { callLlm, parseJson } from './llm'
import { DOMAIN_EXTRACTION_ADDENDUM, getUpdateMemoryMessages, userMemoryExtractionPrompt } from './mem0-prompts'

export type Provenance = 'PUBLIC' | 'DERIVED' | 'SIMULATED'
export type MemoryKind = 'preference' | 'fact' | 'decision' | 'open_question'
export interface MemoryHit {
  memory_id: string; user_id: string; building_id: string | null; kind: MemoryKind; text: string
  provenance: Provenance; source_type: 'conversation' | 'action' | 'user'; source_ref: string | null
  score: number; created_at: string
}
export interface Turn {
  thread_id?: string | null; user_id: string; building_id?: string | null
  user_text: string; answer: string; citations: unknown[]; tool_calls: unknown[]; model: string
}

type Row = Record<string, unknown>
type Cite = { provenance?: string }
export interface Candidate { kind: MemoryKind; text: string; provenance: Provenance; building_id: string | null; citations: Cite[] }
export interface Op { op: 'ADD' | 'UPDATE' | 'DELETE' | 'NOOP'; memory_id?: string; text: string; old_memory?: string }

const EMBED = '@cf/baai/bge-base-en-v1.5'
const KINDS: MemoryKind[] = ['preference', 'fact', 'decision', 'open_question']
const RANK: Record<Provenance, number> = { PUBLIC: 0, DERIVED: 1, SIMULATED: 2 }
const FORGET_ORG_ROLES = ['superintendent', 'facilities_director']

// ---- pure helpers (memory.test.ts) ----

/** Weakest provenance among the citations a memory rests on; PUBLIC if none. */
export const weakest = (cs: Cite[]): Provenance =>
  cs.reduce<Provenance>((w, c) => (c?.provenance && RANK[c.provenance as Provenance] > RANK[w] ? (c.provenance as Provenance) : w), 'PUBLIC')

/** Mem0 fact extraction output -> candidates. Plain Mem0 strings still work (kind 'fact'). Invalid kinds dropped, max 5. */
export function parseExtraction(text: string, citations: Cite[] = [], building_id: string | null = null): Candidate[] {
  const facts = parseJson(text)?.facts
  if (!Array.isArray(facts)) return []
  return facts.flatMap((f: any): Candidate[] => {
    const o = typeof f === 'string' ? { text: f, kind: 'fact' } : f
    if (!o || typeof o.text !== 'string' || !o.text.trim() || !KINDS.includes(o.kind)) return []
    const cites = (Array.isArray(o.cites) ? o.cites : []).map((i: unknown) => citations[Number(i)]).filter(Boolean) as Cite[]
    const b = o.building_id === undefined ? building_id : typeof o.building_id === 'string' && /^BPS-\d+$/.test(o.building_id) ? o.building_id : null
    return [{ kind: o.kind, text: o.text.trim(), provenance: weakest(cites), building_id: b, citations: cites }]
  }).slice(0, 5)
}

/** Mem0's apply loop: {"memory":[{id,text,event,old_memory}]} -> ops on real ids via the temp-id map.
 *  An UPDATE/DELETE on an id that was not offered becomes ADD. Unparseable reply: ADD every candidate (dedup guard runs later). */
export function decideOps(candidates: Candidate[], neighbours: { id: string; memory_id: string; text: string }[], modelJson: string): Op[] {
  const mem = parseJson(modelJson)?.memory
  if (!Array.isArray(mem)) return candidates.map((c) => ({ op: 'ADD', text: c.text }))
  const byTemp = new Map(neighbours.map((n) => [String(n.id), n]))
  return mem.flatMap((r: any): Op[] => {
    const text = typeof r?.text === 'string' ? r.text.trim() : ''
    if (!text) return [] // Mem0: skip entries with an empty text field
    const n = byTemp.get(String(r.id))
    if (r.event === 'UPDATE' || r.event === 'DELETE') return [n ? { op: r.event, memory_id: n.memory_id, text, old_memory: n.text } : { op: 'ADD', text }]
    if (r.event === 'NONE') return n ? [{ op: 'NOOP', memory_id: n.memory_id, text }] : []
    return r.event === 'ADD' ? [{ op: 'ADD', text }] : []
  })
}

export function cosine(a: number[], b: number[]): number {
  let d = 0, x = 0, y = 0
  for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i] }
  return x && y ? d / Math.sqrt(x * y) : 0
}
export const isDuplicate = (cos: number) => cos >= 0.92

/** recall ranking: 0.7 similarity + 0.2 recency (30-day half-life) + 0.1 if a decision. */
export function rankScore(similarity: number, created_at: string, kind: string, now = Date.now()): number {
  const days = Math.max(0, now - Date.parse(created_at.replace(' ', 'T') + (created_at.endsWith('Z') ? '' : 'Z'))) / 86_400_000
  return 0.7 * similarity + 0.2 * 0.5 ** (days / 30) + (kind === 'decision' ? 0.1 : 0)
}

// ---- Cloudflare side ----

const embed = async (env: Env, text: string[]) => ((await env.AI.run(EMBED, { text })) as { data: number[][] }).data
const vec = (id: string, values: number[], user_id: string, building_id: string | null) =>
  ({ id, values, metadata: { user_id, ...(building_id ? { building_id } : {}) } })
const event = (env: Env, memory_id: string, op: string, actor: string, model: string | null, detail: string) =>
  env.DB.prepare('INSERT INTO memory_event (memory_id, op, actor, model, detail) VALUES (?, ?, ?, ?, ?)').bind(memory_id, op, actor, model, detail.slice(0, 500))
const insertMemory = (env: Env, m: { id: string; user_id: string; building_id: string | null; kind: string; text: string; provenance: string; source_type: string; source_ref: string | null; citations: unknown[] }) =>
  env.DB.prepare('INSERT INTO memory (memory_id, user_id, building_id, kind, text, provenance, source_type, source_ref, citations_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(m.id, m.user_id, m.building_id, m.kind, m.text, m.provenance, m.source_type, m.source_ref, JSON.stringify(m.citations))
const toHit = (r: Row, score: number) => ({
  memory_id: r.memory_id, user_id: r.user_id, building_id: r.building_id ?? null, kind: r.kind, text: r.text, provenance: r.provenance,
  source_type: r.source_type, source_ref: r.source_ref ?? null, score, created_at: r.created_at,
}) as MemoryHit

/** Top-k active memories for this user plus shared 'org' memories, most relevant first. Never throws: [] on failure. */
export async function recall(env: Env, q: { user_id: string; query: string; building_id?: string | null; k?: number }): Promise<MemoryHit[]> {
  try {
    const sims = new Map<string, number>()
    // Vector search gets 1 s; whatever it found by then is merged with the 5 newest D1 memories (the fallback).
    await Promise.race([
      (async () => {
        const [v] = await embed(env, [q.query])
        const res = await env.MEMORY_INDEX.query(v, { topK: 8, filter: { user_id: { $in: [q.user_id, 'org'] } } })
        for (const m of res.matches) sims.set(m.id, m.score)
      })().catch((e) => console.error('recall vector', e)),
      new Promise((r) => setTimeout(r, 1000)),
    ])
    const sim = new Map(sims)
    const rows = (await env.DB.prepare(
      `SELECT * FROM memory WHERE status = 'active' AND user_id IN (?1, 'org') AND (memory_id IN (SELECT value FROM json_each(?2))
         OR memory_id IN (SELECT memory_id FROM memory WHERE status = 'active' AND user_id IN (?1, 'org') AND (?3 IS NULL OR building_id IS NULL OR building_id = ?3) ORDER BY created_at DESC LIMIT 5))`,
    ).bind(q.user_id, JSON.stringify([...sim.keys()]), q.building_id ?? null).all<Row>()).results
    const hits = rows.map((r) => toHit(r, rankScore(sim.get(r.memory_id as string) ?? 0, r.created_at as string, r.kind as string)))
      .sort((a, b) => b.score - a.score).slice(0, q.k ?? 5)
    // not awaited: the chat keeps running long after this, and recall must stay fast
    if (hits.length) env.DB.batch(hits.map((h) => event(env, h.memory_id, 'RECALL', 'agent', null, `for ${q.user_id}: ${q.query}`))).catch((e) => console.error('recall log', e))
    return hits
  } catch (e) {
    console.error('recall', e)
    return []
  }
}

/** Persist one user/assistant exchange; creates the thread when thread_id is missing. Returns thread_id. */
export async function saveTurn(env: Env, t: Turn): Promise<string> {
  let id = t.thread_id || crypto.randomUUID()
  try {
    const owner = await env.DB.prepare('SELECT user_id FROM thread WHERE thread_id = ?').bind(id).first<{ user_id: string }>()
    if (owner && owner.user_id !== t.user_id) id = crypto.randomUUID() // never write into someone else's thread
    await env.DB.batch([
      env.DB.prepare("INSERT INTO thread (thread_id, user_id, building_id, title) VALUES (?, ?, ?, ?) ON CONFLICT(thread_id) DO UPDATE SET updated_at = datetime('now')")
        .bind(id, t.user_id, t.building_id ?? null, t.user_text.slice(0, 60)),
      env.DB.prepare("INSERT INTO message (thread_id, role, content) VALUES (?, 'user', ?)").bind(id, t.user_text),
      env.DB.prepare("INSERT INTO message (thread_id, role, content, citations_json, tool_calls_json, model) VALUES (?, 'assistant', ?, ?, ?, ?)")
        .bind(id, t.answer, JSON.stringify(t.citations ?? []), JSON.stringify(t.tool_calls ?? []), t.model ?? null),
    ])
  } catch (e) {
    console.error('saveTurn', e)
  }
  return id
}

/** Mem0-style: extract candidate memories from the turn, then ADD/UPDATE/DELETE/NOOP against similar ones. Run in waitUntil. Never throws. */
export async function remember(env: Env, t: Turn & { thread_id: string }): Promise<void> {
  try {
    const cites = (Array.isArray(t.citations) ? t.citations : Object.values(t.citations ?? {})) as Cite[]
    const citeList = cites.map((c, i) => `[${i}] ${JSON.stringify(c).slice(0, 200)}`).join('\n') || 'none'
    // Mem0 get_fact_retrieval_messages + parse_messages: system = extraction prompt, user = "Input:\n" + transcript
    const ex = await callLlm(env, 'memory_extract', { messages: [
      { role: 'system', content: userMemoryExtractionPrompt(new Date().toISOString().slice(0, 10)) + DOMAIN_EXTRACTION_ADDENDUM },
      { role: 'user', content: `Input:\nuser: ${t.user_text}\nassistant: ${t.answer}\n\nUser id: ${t.user_id}. Open building: ${t.building_id ?? 'none'}.\nCitations:\n${citeList}` },
    ] }, { timeoutMs: [20_000, 15_000], max_tokens: 800, json: true })
    const cands = parseExtraction(ex.content, cites, t.building_id ?? null)
    if (!cands.length) return // Mem0: no facts -> skip the update call

    // Mem0: per fact, search existing memories (limit 5), dedupe by id, then map ids to temp ints so the LLM cannot invent UUIDs.
    // shortcut: ranks the user's 50 newest active memories locally instead of MEMORY_INDEX.query, because Vectorize is
    // eventually consistent and would miss a memory written seconds ago; switch to the index past ~50 memories per user.
    const pool = (await env.DB.prepare("SELECT memory_id, text FROM memory WHERE user_id = ? AND status = 'active' ORDER BY created_at DESC LIMIT 50").bind(t.user_id).all<Row>()).results
    const vecs = await embed(env, [...cands.map((c) => c.text), ...pool.map((p) => String(p.text))])
    const cv = vecs.slice(0, cands.length), pv = vecs.slice(cands.length)
    const picked = new Set<number>()
    for (const v of cv) pv.map((p, j) => [cosine(v, p), j]).sort((a, b) => b[0] - a[0]).slice(0, 5).forEach(([, j]) => picked.add(j))
    const old = [...picked].map((j, i) => ({ id: String(i), memory_id: String(pool[j].memory_id), text: String(pool[j].text) }))

    const upd = await callLlm(env, 'memory_update', { messages: [{ role: 'user', content: getUpdateMemoryMessages(old.map(({ id, text }) => ({ id, text })), cands.map((c) => c.text)) }] },
      { timeoutMs: [20_000, 15_000], max_tokens: 1500, json: true }).catch((e) => (console.error('memory_update', e), null))
    const model = upd?.model ?? ex.model
    const ops = decideOps(cands, old, upd?.content ?? '')

    const writes = ops.filter((o) => o.op !== 'NOOP')
    const fv = writes.length ? await embed(env, writes.map((o) => o.text)) : []
    const closest = (v: number[]) => cv.reduce((best, c, i) => (cosine(v, c) > cosine(v, cv[best]) ? i : best), 0)
    const stmts: D1PreparedStatement[] = [], vectors: ReturnType<typeof vec>[] = [], stale: string[] = []
    const created: { id: string; ci: number }[] = []
    const add = (text: string, ci: number, v: number[], detail: string) => {
      const c = cands[ci], id = crypto.randomUUID()
      stmts.push(insertMemory(env, { id, user_id: t.user_id, building_id: c.building_id, kind: c.kind, text, provenance: c.provenance, source_type: 'conversation', source_ref: t.thread_id, citations: c.citations }),
        event(env, id, 'ADD', 'agent', model, detail))
      vectors.push(vec(id, v, t.user_id, c.building_id))
      created.push({ id, ci })
      return id
    }
    const supersede = (memory_id: string, by: string, op: 'UPDATE' | 'DELETE', detail: string) => {
      stmts.push(env.DB.prepare("UPDATE memory SET status = 'superseded', invalid_at = datetime('now'), superseded_by = ?, updated_at = datetime('now') WHERE memory_id = ? AND user_id = ? AND status = 'active'")
        .bind(by, memory_id, t.user_id), event(env, memory_id, op, 'agent', model, detail))
      stale.push(memory_id)
    }
    for (const o of ops) {
      if (o.op === 'NOOP') { if (o.memory_id) stmts.push(event(env, o.memory_id, 'NOOP', 'agent', model, o.text)); continue }
      if (o.op === 'DELETE') continue // after ADD/UPDATE, so it can point at its replacement
      const v = fv[writes.indexOf(o)]
      const dup = o.op === 'ADD' ? pv.findIndex((p) => isDuplicate(cosine(v, p))) : -1
      if (dup >= 0) { stmts.push(event(env, String(pool[dup].memory_id), 'NOOP', 'agent', model, `near-duplicate not added: ${o.text}`)); continue }
      const id = add(o.text, closest(v), v, o.op === 'UPDATE' ? `new version of ${o.memory_id}` : `extracted from thread ${t.thread_id}`)
      if (o.op === 'UPDATE') supersede(o.memory_id!, id, 'UPDATE', `${o.old_memory} -> ${o.text}`)
    }
    // Mem0 DELETE drops the contradicted memory. Ours supersedes it, pointing at the fact that contradicted it (added if needed).
    for (const o of ops.filter((x) => x.op === 'DELETE')) {
      const ci = closest(fv[writes.indexOf(o)])
      const by = created.find((c) => c.ci === ci)?.id ?? add(cands[ci].text, ci, cv[ci], `replaces contradicted ${o.memory_id}`)
      supersede(o.memory_id!, by, 'DELETE', `contradicted by: ${cands[ci].text}`)
    }
    if (stmts.length) await env.DB.batch(stmts)
    // D1 is the source of truth; a vector failure only costs similarity ranking (recall falls back to recency).
    if (vectors.length) await env.MEMORY_INDEX.upsert(vectors).catch((e) => console.error('memory upsert', e))
    if (stale.length) await env.MEMORY_INDEX.deleteByIds(stale).catch((e) => console.error('memory deleteByIds', e))
  } catch (e) {
    console.error('remember', e)
  }
}

/** A human approved + applied an action: store it as a shared 'org' decision memory. Never throws. */
export async function rememberDecision(env: Env, run: ActionRun): Promise<void> {
  try {
    if (run.status !== 'applied') return
    const ref = String(run.run_id)
    if (await env.DB.prepare("SELECT 1 FROM memory WHERE source_type = 'action' AND source_ref = ?").bind(ref).first()) return
    const ev = (await env.DB.prepare('SELECT e.evidence_id, e.doc_id, e.page, e.quote, d.url, d.provenance FROM evidence e LEFT JOIN document d ON d.doc_id = e.doc_id WHERE e.evidence_id IN (SELECT value FROM json_each(?))')
      .bind(JSON.stringify(run.evidence_ids ?? [])).all<Row>()).results
    const citations = ev.map((r) => ({ type: 'doc', evidence_id: r.evidence_id, doc_id: r.doc_id, page: r.page, quote: r.quote, url: `${r.url ?? ''}#page=${r.page}`, provenance: (r.provenance as string) ?? 'PUBLIC' }))
    const params = Object.keys(run.params ?? {}).length ? ` ${JSON.stringify(run.params)}` : ''
    const text = `${run.action_type} on ${run.object_type} ${run.object_id}${params} approved by ${run.decided_by}: ${run.rationale ?? run.decision_note ?? 'no rationale given'}`
    const building = [run.object_id, run.params?.object_id].find((x): x is string => typeof x === 'string' && /^BPS-\d+$/.test(x)) ?? null
    const id = crypto.randomUUID()
    await env.DB.batch([
      insertMemory(env, { id, user_id: 'org', building_id: building, kind: 'decision', text, provenance: weakest(citations), source_type: 'action', source_ref: ref, citations }),
      event(env, id, 'ADD', run.decided_by ?? 'agent', run.model_id, `action run ${ref} applied`),
    ])
    const [v] = await embed(env, [text])
    await env.MEMORY_INDEX.upsert([vec(id, v, 'org', building)])
  } catch (e) {
    console.error('rememberDecision', e)
  }
}

const parseRow = ({ citations_json, ...r }: Row) => ({ ...r, citations: JSON.parse((citations_json as string) || '[]') })

/** GET /api/memory, DELETE /api/memory/:id, GET /api/memory/:id/events, GET /api/threads, GET /api/threads/:id */
export async function handleMemory(req: Request, env: Env, url: URL): Promise<Response> {
  const db = env.DB
  const user = req.headers.get('X-Demo-User') || 'director'
  const [res, id, sub] = url.pathname.replace(/^\/api\//, '').split('/').filter(Boolean).map(decodeURIComponent)
  const b = url.searchParams.get('building_id') || null
  const visible = (mid: string) => db.prepare("SELECT * FROM memory WHERE memory_id = ? AND user_id IN (?, 'org')").bind(mid, user).first<Row>()
  const notFound = () => Response.json({ error: 'not found' }, { status: 404 })

  switch (`${req.method} ${res}${id ? '/:id' : ''}${sub ? '/' + sub : ''}`) {
    case 'GET memory': {
      const rows = (await db.prepare("SELECT * FROM memory WHERE user_id IN (?1, 'org') AND (?2 IS NULL OR building_id = ?2) ORDER BY created_at DESC, rowid DESC").bind(user, b).all<Row>()).results
      return Response.json({ memories: rows.map(parseRow) })
    }
    case 'DELETE memory/:id': {
      const m = await visible(id)
      if (!m) return notFound()
      if (m.user_id === 'org') {
        const a = await db.prepare('SELECT role FROM actor WHERE actor_id = ?').bind(user).first<{ role: string }>()
        if (!a || !FORGET_ORG_ROLES.includes(a.role)) return Response.json({ error: `only ${FORGET_ORG_ROLES.join(' or ')} may forget an org memory` }, { status: 403 })
      }
      await db.batch([
        db.prepare("UPDATE memory SET status = 'forgotten', invalid_at = COALESCE(invalid_at, datetime('now')), updated_at = datetime('now') WHERE memory_id = ?").bind(id),
        event(env, id, 'FORGET', user, null, `forgotten by ${user}`),
      ])
      await env.MEMORY_INDEX.deleteByIds([id]).catch((e) => console.error('forget vector', e))
      return Response.json(parseRow((await visible(id))!))
    }
    case 'GET memory/:id/events':
      if (!(await visible(id))) return notFound()
      return Response.json((await db.prepare('SELECT * FROM memory_event WHERE memory_id = ? ORDER BY event_id').bind(id).all()).results)
    case 'GET threads':
      return Response.json((await db.prepare('SELECT * FROM thread WHERE user_id = ?1 AND (?2 IS NULL OR building_id = ?2) ORDER BY updated_at DESC LIMIT 100').bind(user, b).all()).results)
    case 'GET threads/:id': {
      const thread = await db.prepare('SELECT * FROM thread WHERE thread_id = ? AND user_id = ?').bind(id, user).first()
      if (!thread) return notFound()
      const messages = (await db.prepare('SELECT * FROM message WHERE thread_id = ? ORDER BY message_id').bind(id).all<Row>()).results
        .map(({ citations_json, tool_calls_json, ...m }) => ({ ...m, citations: JSON.parse((citations_json as string) || '[]'), tool_calls: JSON.parse((tool_calls_json as string) || '[]') }))
      return Response.json({ thread, messages })
    }
  }
  return Response.json({ error: `no route ${req.method} ${url.pathname}` }, { status: 404 })
}
