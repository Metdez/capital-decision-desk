// PDF finding extraction in the Worker: port of extract/extract.py (prompts, schemas, 18-system vocabulary,
// FCA condition mapping, norm/validate exact-quote check, one retry for failed items).
import { callLlm, parseJson, type Msg } from './llm'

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

export const SYSTEMS = ['Roof', 'Exterior walls & masonry', 'Windows & exterior doors', 'Boiler / heating plant',
  'Heating distribution (piping, radiators)', 'Ventilation / air handling', 'Cooling',
  'Controls / building automation', 'Electrical service & distribution', 'Lighting',
  'Fire alarm & life safety', 'Fire sprinklers', 'Toilets & plumbing fixtures', 'Plumbing distribution',
  'Elevator / vertical access', 'Accessibility (entrances, toilets, routes)', 'Secure entry',
  'Site paving, play areas & drainage']
const WORD_TO_CONDITION: Record<string, number> = { good: 2, fair: 3, poor: 4, failed: 5 } // "Good" is lossy (may be 1)

// Same wording as extract.py, except page markers are "[page n]" (the Worker tags pages that way).
const FCA_PROMPT = `You extract a Facility Condition Assessment (FCA) PDF into JSON.
The text of each page follows its [page n] marker.
Return one item per row of the "System conditions" table (18 rows; a row may continue on the next page).
- system: the row's system name, exactly one of the allowed values.
- page: the page number where that row's text is.
- quote: the row's text copied EXACTLY from that page (system name through the last cell of the row), character for character. Line breaks may be replaced by single spaces. Never paraphrase, never fix typos.
- install_year: the "Installed / replaced" year as printed (1998.0 -> 1998); null if the report gives no year or says "Not present". Never compute it from age.
- rating_raw: the printed rating cell as written ("4", "Poor", "72%", "Not present"); null if none.
- life_remaining_pct: the printed "Life remaining" percent as a number (72% -> 72); null if not printed.
- deficiency: the observed deficiency / notes / comment text; null if empty or "No significant issues observed.".
- repair_cost_usd: the row's printed repair cost in dollars; null if not printed.
- priority: the printed priority word(s) (e.g. "Plan (3-5 yrs)"); null if not printed.`

const MINUTES_PROMPT = `You extract School Committee facilities subcommittee minutes into JSON.
The text of each page follows its [page n] marker.
Return one item per substantive point in the staff report, public comment and votes sections:
- kind: "concern" (a problem reported by staff or the public), "request" (someone asks for a specific action, program, or funding), or "decision" (a vote or formal decision).
- If one paragraph names two schools, return one item per school, each quoting only the sentence about that school.
- Skip the boilerplate "Staff summarized open work orders and the capital maintenance budget" line and attendance/adjournment.
- page: the page number. quote: the supporting sentence(s) copied EXACTLY from the page, character for character (line breaks may become single spaces). Never paraphrase.
- school_name: the school name exactly as written in the text, or null if no school is named.
- address: the street address exactly as written, or null.
- system: the building system involved, one of: ${SYSTEMS.join('; ')}; or null.
- summary: one plain sentence saying what was said, attributed to the speaker (e.g. "Parents reported ..."). Do not add facts not in the quote.`

const nullable = (t: string) => ({ type: [t, 'null'] })
const FCA_SCHEMA = { type: 'object', additionalProperties: false, required: ['items'], properties: { items: {
  type: 'array', items: { type: 'object', additionalProperties: false,
    required: ['system', 'page', 'quote', 'install_year', 'rating_raw', 'life_remaining_pct', 'deficiency', 'repair_cost_usd', 'priority'],
    properties: { system: { type: 'string', enum: SYSTEMS }, page: { type: 'integer' }, quote: { type: 'string' },
      install_year: nullable('integer'), rating_raw: nullable('string'), life_remaining_pct: nullable('number'),
      deficiency: nullable('string'), repair_cost_usd: nullable('number'), priority: nullable('string') } } } } }
const MINUTES_SCHEMA = { type: 'object', additionalProperties: false, required: ['items'], properties: { items: {
  type: 'array', items: { type: 'object', additionalProperties: false,
    required: ['kind', 'page', 'quote', 'school_name', 'address', 'system', 'summary'],
    properties: { kind: { type: 'string', enum: ['concern', 'request', 'decision'] }, page: { type: 'integer' },
      quote: { type: 'string' }, school_name: nullable('string'), address: nullable('string'),
      system: nullable('string'), summary: { type: 'string' } } } } } }

/** extract.py norm(): collapse whitespace and the \x7f bullet glyph, straighten curly quotes. Stored quotes use this. */
const norm = (s: string) => s.replace(/\x7f/g, ' ').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").split(/\s+/).filter(Boolean).join(' ')
// Matching also ignores dash variants (PDF.js keeps U+2011 etc.) and case.
const loose = (s: string) => norm(s).replace(/[‐-―−]/g, '-').toLowerCase()
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** true when quote appears in pageText after the same normalisation extract.py uses (whitespace, quotes, dashes, case). */
export function validateQuote(quote: string, pageText: string): boolean {
  return loose(pageText).includes(loose(quote))
}

type Item = Record<string, any>

/** extract.py validate(): null when the item is citable, else the reason it is not. */
function validate(it: Item, pages: Map<number, string>, kind: ExtractInput['kind']): string | null {
  if (kind === 'fca' ? !SYSTEMS.includes(it.system) : !['concern', 'request', 'decision'].includes(it.kind)) return `unknown ${kind === 'fca' ? 'system' : 'kind'} ${it.system ?? it.kind}`
  const text = pages.get(it.page)
  if (text === undefined) return `page ${it.page} is out of range`
  const quote = norm(String(it.quote ?? ''))
  if (quote.length < 8) return 'quote is empty or too short'
  if (!validateQuote(quote, text)) return `quote not found on page ${it.page}`
  if (kind === 'fca' && it.install_year != null && !quote.includes(String(it.install_year))) return `value ${it.install_year} is not printed in the quote`
  return null
}

/** extract.py fca_condition() without the consultant letter: a leading digit is the 1-5 rating, a word maps via WORD_TO_CONDITION; % life left stays null. */
function fcaCondition(raw: string | null): number | null {
  const r = (raw ?? '').trim()
  if (/^[1-5]/.test(r)) return Number(r[0])
  return WORD_TO_CONDITION[r.toLowerCase()] ?? null
}

const items = (reply: string): Item[] => {
  const v = parseJson(reply)?.items
  return Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : []
}

/** Grok extraction + quote validation. Only validated items become rows; everything else is in `dropped` with a reason. */
export async function extractDocument(env: Env, input: ExtractInput, call?: (messages: Msg[]) => Promise<string>): Promise<ExtractResult> {
  let model = call ? 'injected' : env.MODEL
  call ??= async (messages) => {
    const r = await callLlm(env, `extract:${input.kind}`, { messages }, { timeoutMs: [60_000, 30_000], max_tokens: 4000, json: true })
    model = r.model
    return r.content
  }
  const fca = input.kind === 'fca'
  const system = `${fca ? FCA_PROMPT : MINUTES_PROMPT}\n\nReply with only a JSON object matching this schema:\n${JSON.stringify(fca ? FCA_SCHEMA : MINUTES_SCHEMA)}`
  const pages = new Map(input.pages.map((p) => [p.page, p.text]))
  const size = input.pages.length > 40 ? 20 : input.pages.length
  const good: Item[] = []
  const dropped: ExtractResult['dropped'] = []

  for (let i = 0; i < input.pages.length; i += size) {
    const user = input.pages.slice(i, i + size).map((p) => `[page ${p.page}]\n${p.text}`).join('\n\n')
    const messages: Msg[] = [{ role: 'system', content: system }, { role: 'user', content: user }]
    const first = await call(messages)
    const bad: [Item, string][] = []
    for (const it of items(first)) {
      const err = validate(it, pages, input.kind)
      if (err) bad.push([it, err]); else good.push(it)
    }
    if (!bad.length) continue
    const fix = 'These items failed validation:\n' + bad.map(([it, err]) => `- ${JSON.stringify(it).slice(0, 300)}: ${err}`).join('\n')
      + '\nReturn corrected versions of ONLY these items. Copy each quote exactly from the page text.'
    let fixed: Item[] = []
    try {
      fixed = items(await call([...messages, { role: 'assistant', content: first }, { role: 'user', content: fix }])).filter((it) => !validate(it, pages, input.kind))
    } catch (e) { console.error('extract retry', input.doc_id, e) } // a failed retry only drops the bad items
    good.push(...fixed)
    // shortcut: like extract.py, counts fixes rather than pairing them to items, so the reasons listed may not be the exact items lost
    dropped.push(...bad.slice(fixed.length).map(([item, reason]) => ({ item, reason })))
  }

  const run = `up-${input.doc_id}`
  const evidence: EvidenceRow[] = []
  const findings: FindingRow[] = []
  const seen = new Set<string>()
  for (const it of good) {
    if (fca && seen.has(it.system)) continue // one row per system, as extract.py
    seen.add(it.system)
    const sys: string | null = SYSTEMS.includes(it.system) ? it.system : null
    const s = slug(sys ?? it.kind)
    const n = findings.length + 1
    const evidence_id = `ev-${input.doc_id}-p${it.page}-${s}-${n}`
    evidence.push({ evidence_id, doc_id: input.doc_id, page: it.page, quote: norm(String(it.quote)) })
    const base = { finding_id: `f-${input.doc_id}-${s}-${n}`, building_id: input.building_id, doc_id: input.doc_id, system: sys,
      evidence_id, provenance: input.provenance, extraction_run_id: run, status: 'needs_review' as const }
    if (fca) {
      const bits = [it.rating_raw && `rated ${it.rating_raw}`, it.install_year && `installed ${it.install_year}`,
        it.life_remaining_pct != null && `${it.life_remaining_pct}% life remaining`].filter(Boolean)
      let summary = `${sys} (FCA): ${bits.join(', ') || 'no rating printed'}.`
      if (it.deficiency) summary += ` ${String(it.deficiency).replace(/\.$/, '')}.`
      findings.push({ ...base, kind: 'fca_system', install_year: it.install_year ?? null, condition: fcaCondition(it.rating_raw),
        rating_raw: it.rating_raw ?? null, life_remaining_pct: it.life_remaining_pct ?? null, deficiency: it.deficiency ?? null,
        repair_cost_usd: it.repair_cost_usd ?? null, priority: it.priority ?? null, summary })
    } else {
      findings.push({ ...base, kind: `minutes_${it.kind}` as FindingRow['kind'], install_year: null, condition: null, rating_raw: null,
        life_remaining_pct: null, deficiency: null, repair_cost_usd: null, priority: null, summary: String(it.summary ?? '').trim() || null })
    }
  }
  return { evidence, findings, dropped, model, extraction_run_id: run }
}
