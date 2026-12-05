import { describe, expect, it } from 'vitest'
import { cosine, decideOps, isDuplicate, parseExtraction, rankScore, weakest } from './memory'
import { getUpdateMemoryMessages } from './mem0-prompts'

describe('parseExtraction (Mem0 facts + domain fields)', () => {
  const cites = [{ provenance: 'PUBLIC' }, { provenance: 'SIMULATED' }]
  it('keeps valid kinds, drops invalid ones, caps at 5, weakest provenance, building fallback', () => {
    const facts = [
      { text: 'Presents to the School Committee on Dec 10; wants roof issues first', kind: 'preference', building_id: null },
      { text: 'BPS-049 roof year confirmed as 1998', kind: 'fact', building_id: 'BPS-049', cites: [0, 1] },
      { text: 'chit chat', kind: 'smalltalk' },
      ...Array.from({ length: 6 }, (_, i) => ({ text: `q${i}`, kind: 'open_question' })),
    ]
    const out = parseExtraction('```json\n' + JSON.stringify({ facts }) + '\n```', cites, 'BPS-124')
    expect(out).toHaveLength(5)
    expect(out[0]).toMatchObject({ kind: 'preference', provenance: 'PUBLIC', building_id: null })
    expect(out[1]).toMatchObject({ kind: 'fact', provenance: 'SIMULATED', building_id: 'BPS-049' })
    expect(out[2]).toMatchObject({ kind: 'open_question', building_id: 'BPS-124' }) // building_id absent -> open building
    expect(out.some((c) => c.text === 'chit chat')).toBe(false)
  })
  it('accepts plain Mem0 strings and returns [] for garbage', () => {
    expect(parseExtraction('{"facts":["Likes roofs"]}')).toEqual([{ kind: 'fact', text: 'Likes roofs', provenance: 'PUBLIC', building_id: null, citations: [] }])
    expect(parseExtraction('no json')).toEqual([])
  })
})

describe('decideOps (Mem0 temp-id mapping)', () => {
  const nb = [{ id: '0', memory_id: 'uuid-a', text: 'BPS-049 roof year unclear' }, { id: '1', memory_id: 'uuid-b', text: 'Wants roof first' }]
  const cands = parseExtraction('{"facts":[{"text":"BPS-049 roof year confirmed 1998","kind":"fact"}]}')
  it('maps temp ids back to real ids', () => {
    const ops = decideOps(cands, nb, JSON.stringify({ memory: [
      { id: '0', text: 'BPS-049 roof year confirmed 1998', event: 'UPDATE', old_memory: 'BPS-049 roof year unclear' },
      { id: '1', text: 'Wants roof first', event: 'NONE' },
      { id: '2', text: 'New thing', event: 'ADD' },
    ] }))
    expect(ops).toEqual([
      { op: 'UPDATE', memory_id: 'uuid-a', text: 'BPS-049 roof year confirmed 1998', old_memory: 'BPS-049 roof year unclear' },
      { op: 'NOOP', memory_id: 'uuid-b', text: 'Wants roof first' },
      { op: 'ADD', text: 'New thing' },
    ])
  })
  it('unknown memory id becomes ADD, empty text skipped, invalid JSON adds all candidates', () => {
    expect(decideOps(cands, nb, '{"memory":[{"id":"7","text":"x","event":"DELETE"},{"id":"0","text":"","event":"UPDATE"}]}')).toEqual([{ op: 'ADD', text: 'x' }])
    expect(decideOps(cands, nb, 'oops')).toEqual([{ op: 'ADD', text: 'BPS-049 roof year confirmed 1998' }])
  })
})

describe('similarity and ranking', () => {
  it('isDuplicate at cosine >= 0.92', () => {
    expect(isDuplicate(0.92)).toBe(true)
    expect(isDuplicate(0.919)).toBe(false)
    expect(cosine([1, 0], [1, 0])).toBeCloseTo(1)
    expect(cosine([1, 0], [0, 1])).toBeCloseTo(0)
  })
  it('score = 0.7 sim + 0.2 recency (30-day half-life) + 0.1 decision', () => {
    const now = Date.parse('2026-12-05T12:00:00Z')
    expect(rankScore(1, '2026-12-05 12:00:00', 'decision', now)).toBeCloseTo(1.0)
    expect(rankScore(0.5, '2026-11-05 12:00:00', 'fact', now)).toBeCloseTo(0.35 + 0.1)
  })
  it('weakest provenance', () => {
    expect(weakest([])).toBe('PUBLIC')
    expect(weakest([{ provenance: 'DERIVED' }, { provenance: 'PUBLIC' }])).toBe('DERIVED')
  })
  it('Mem0 update prompt embeds old memories and facts', () => {
    const p = getUpdateMemoryMessages([{ id: '0', text: 'old' }], ['new'])
    expect(p).toContain('You are a smart memory manager')
    expect(p).toContain('[{"id":"0","text":"old"}]')
    expect(p).toContain('["new"]')
    expect(getUpdateMemoryMessages([], ['x'])).toContain('Current memory is empty.')
  })
})
