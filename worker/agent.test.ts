import { describe, expect, it, vi } from 'vitest'
vi.mock('./rules', () => ({ checkMsba: vi.fn() }))
vi.mock('./actions', () => ({ proposeAction: vi.fn() }))
vi.mock('./api', () => ({ handleApi: vi.fn() }))
import { TOOL_DEFS, validateCitations } from './agent'
import { normalize, parseJson } from './llm'

describe('TOOL_DEFS', () => {
  it('has portfolio tools that need no building', () => {
    const names = TOOL_DEFS.map((t) => t.function.name)
    expect(names).toEqual(expect.arrayContaining(['list_featured_buildings', 'list_conflicts', 'portfolio_facts']))
    expect(TOOL_DEFS.find((t) => t.function.name === 'list_conflicts')!.function.parameters.required).toEqual([])
  })
})

describe('validateCitations', () => {
  const seen = new Map([
    ['ev-fca-BPS-049-p2-roof', { type: 'doc' as const, evidence_id: 'ev-fca-BPS-049-p2-roof', doc_id: 'fca-BPS-049', page: 2, quote: 'Roof installed 1998', url: '/docs/x.pdf' }],
    ['building_system:BPS-049/Roof:install_year', { type: 'row' as const, table: 'building_system', pk: 'BPS-049/Roof', column: 'install_year', value: 2016, provenance: 'SIMULATED' as const }],
  ])

  it('keeps citations tools returned and drops invented ones', () => {
    const v = validateCitations('FCA says 1998 [[ev-fca-BPS-049-p2-roof]], table says 2016 (simulated) [[building_system:BPS-049/Roof:install_year]], also [[ev-made-up]].', seen)
    expect(v.citations.map((c) => (c.type === 'doc' ? c.evidence_id : c.pk))).toEqual(['ev-fca-BPS-049-p2-roof', 'BPS-049/Roof'])
    expect(v.dropped).toEqual(['ev-made-up'])
    expect(v.text).not.toContain('[[ev-made-up]]')
    expect(v.text).toContain('Removed 1 citation')
    expect(v.text).not.toContain('SIMULATED demo data') // text already says simulated
  })

  it('flags simulated sources the text did not name', () => {
    expect(validateCitations('Table says 2016 [[building_system:BPS-049/Roof:install_year]].', seen).text).toContain('SIMULATED demo data')
  })

  it('flags simulated documents too', () => {
    const sim = new Map([['ev1', { type: 'doc' as const, evidence_id: 'ev1', doc_id: 'd', page: 1, quote: 'q', url: '', provenance: 'SIMULATED' as const }]])
    expect(validateCitations('Roof leaks [[ev1]].', sim).text).toContain('SIMULATED demo data')
  })

  it('returns no citations when nothing matches', () => {
    expect(validateCitations('No markers here.', seen).citations).toEqual([])
  })
})

describe('normalize', () => {
  it('reads OpenAI-style choices with tool calls (Grok, gpt-oss)', () => {
    const n = normalize({
      choices: [{ message: { content: null, tool_calls: [{ id: 'c1', type: 'function', function: { name: 'get_building', arguments: '{"building_id":"BPS-049"}' } }] } }],
      usage: { prompt_tokens: 10, completion_tokens: 3 },
    })
    expect(n).toEqual({ content: '', tool_calls: [{ id: 'c1', name: 'get_building', args: { building_id: 'BPS-049' } }], input_tokens: 10, output_tokens: 3 })
  })

  it('reads Workers AI {response, tool_calls} shape', () => {
    const n = normalize({ response: 'hi', tool_calls: [{ name: 'search_buildings', arguments: { query: 'Quincy' } }] })
    expect(n.content).toBe('hi')
    expect(n.tool_calls).toEqual([{ id: 'call_0', name: 'search_buildings', args: { query: 'Quincy' } }])
    expect(n.input_tokens).toBeNull()
  })

  it('stringifies object responses (JSON mode on Workers AI)', () => {
    expect(normalize({ response: { claims: [] } }).content).toBe('{"claims":[]}')
  })
})

describe('parseJson', () => {
  it('reads a JSON object wrapped in fences or prose', () => {
    expect(parseJson('```json\n{"claims":[{"text":"a"}]}\n```')).toEqual({ claims: [{ text: 'a' }] })
    expect(parseJson('Here you go: {"claims":[]} done')).toEqual({ claims: [] })
  })
  it('returns null for truncated or missing JSON', () => {
    expect(parseJson('{"claims":[{"text":"a"')).toBeNull()
    expect(parseJson('no json')).toBeNull()
  })
})
