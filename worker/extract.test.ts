import { describe, expect, it, vi } from 'vitest'
vi.mock('./llm', async (orig) => ({ ...(await orig<typeof import('./llm')>()), callLlm: vi.fn() }))
import { extractDocument, validateQuote, type ExtractInput } from './extract'

describe('validateQuote', () => {
  it('ignores whitespace, dash and case differences', () => {
    expect(validateQuote('Original 1998 built-up membrane', 'Roof: Original  1998 built‑up membrane at end of life')).toBe(true)
    expect(validateQuote('“original 1998”', 'Roof: "Original\n1998" membrane')).toBe(true)
  })
  it('rejects a paraphrase', () => {
    expect(validateQuote('Roof membrane from 1998 is at end of life', 'Roof: Original 1998 built-up membrane at end of life')).toBe(false)
  })
})

describe('extractDocument', () => {
  const env = { MODEL: 'm' } as unknown as Env
  const fca: ExtractInput = {
    doc_id: 'up-x', kind: 'fca', building_id: 'BPS-049', provenance: 'PUBLIC',
    pages: [{ page: 1, text: 'Intro' }, { page: 2, text: 'Roof Original 1998 built-up membrane 4 Poor $120,000 Plan (3-5 yrs)\nBoiler / heating plant 2010 Fair' }],
  }
  const roof = { system: 'Roof', page: 2, quote: 'Roof Original 1998 built-up membrane 4', install_year: 1998, rating_raw: '4', life_remaining_pct: null, deficiency: 'Leaks', repair_cost_usd: 120000, priority: 'Plan (3-5 yrs)' }
  const fake = { system: 'Cooling', page: 2, quote: 'Cooling chiller replaced 2015', install_year: 2015, rating_raw: 'Good', life_remaining_pct: null, deficiency: null, repair_cost_usd: null, priority: null }
  const boiler = { ...fake, system: 'Boiler / heating plant', quote: 'Boiler / heating plant 2010 Fair', install_year: 2010, rating_raw: 'Fair' }

  it('maps validated items to rows and drops invented quotes after one retry', async () => {
    const call = vi.fn()
      .mockResolvedValueOnce(JSON.stringify({ items: [roof, fake, boiler] }))
      .mockResolvedValueOnce(JSON.stringify({ items: [fake] }))
    const r = await extractDocument(env, fca, call)
    expect(call).toHaveBeenCalledTimes(2)
    expect(call.mock.calls[0][0][1].content).toContain('[page 2]')
    expect(call.mock.calls[1][0].at(-1).content).toContain('Cooling')
    expect(r.evidence.map((e) => e.evidence_id)).toEqual(['ev-up-x-p2-roof-1', 'ev-up-x-p2-boiler-heating-plant-2'])
    expect(r.findings.map((f) => f.finding_id)).toEqual(['f-up-x-roof-1', 'f-up-x-boiler-heating-plant-2'])
    expect(r.findings[0]).toMatchObject({ building_id: 'BPS-049', kind: 'fca_system', condition: 4, install_year: 1998, repair_cost_usd: 120000, evidence_id: 'ev-up-x-p2-roof-1', provenance: 'PUBLIC', status: 'needs_review', extraction_run_id: 'up-up-x' })
    expect(r.findings[1].condition).toBe(3) // "Fair" word rating
    expect(r.dropped).toEqual([{ item: fake, reason: 'quote not found on page 2' }])
  })

  it('maps minutes items with their kind', async () => {
    const pages = [{ page: 1, text: 'Parents reported that the gym roof leaks at the Hale School.' }]
    const item = { kind: 'concern', page: 1, quote: 'the gym roof leaks at the Hale School', school_name: 'Hale', address: null, system: 'Roof', summary: 'Parents reported a leak.' }
    const r = await extractDocument(env, { doc_id: 'm1', kind: 'minutes', building_id: null, pages, provenance: 'PUBLIC' }, async () => JSON.stringify({ items: [item] }))
    expect(r.findings[0]).toMatchObject({ finding_id: 'f-m1-roof-1', kind: 'minutes_concern', system: 'Roof', summary: 'Parents reported a leak.', evidence_id: 'ev-m1-p1-roof-1' })
    expect(r.dropped).toEqual([])
  })

  it('sends long documents in batches of 20 pages', async () => {
    const pages = Array.from({ length: 45 }, (_, i) => ({ page: i + 1, text: `page ${i + 1}` }))
    const call = vi.fn(async () => '{"items":[]}')
    await extractDocument(env, { ...fca, pages }, call)
    expect(call).toHaveBeenCalledTimes(3)
    expect((call.mock.calls as any)[2][0][1].content).toContain('[page 41]')
  })
})
