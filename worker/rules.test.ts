import { describe, expect, it } from 'vitest'
import { evaluateMsba, type MsbaInput } from './rules'
import { decisionBlock } from './actions'

const base: MsbaInput = {
  building_id: 'T-1', enrollment: 1000, design_capacity_sim: 1200, building_status_sim: 'Occupied - school',
  systems: [
    { system: 'Roof', install_year: 2016, condition: 2, replacement_cost_usd: 7_508_000 },
    { system: 'Windows & exterior doors', install_year: 2010, condition: 3, replacement_cost_usd: 2_000_000 },
    { system: 'Boiler / heating plant', install_year: 2011, condition: 4, replacement_cost_usd: 4_000_000 },
  ],
  conflicts: [], requests: [], capital_fy27_usd: 0, capital_fy27_projects: 0,
}
const arp = (i: MsbaInput) => evaluateMsba(i).pathways.find(p => p.program === 'Accelerated Repair')!

describe('MSBA evaluator', () => {
  it('BPS-049-like roof year conflict straddling 2006 -> needs_human with confirm-roof rule', () => {
    // real BPS-049 also has 1993 windows; the disputed roof year must still be confirmed
    const p = arp({ ...base, systems: base.systems.map(s => s.system.startsWith('Windows') ? { ...s, install_year: 1993 } : s),
      conflicts: [{ system: 'Roof', field: 'install_year', doc_value: '1998', table_value: '2016' }] })
    expect(p.verdict).toBe('needs_human')
    const age = p.rules.find(r => r.rule.startsWith('System age'))!
    expect(age.passed).toBeNull()
    expect(age.detail).toMatch(/Confirm roof installation year/)
  })

  it('stand-alone boiler request -> ARP not_eligible', () => {
    const p = arp({ ...base, systems: base.systems.map(s => s.system === 'Roof' ? { ...s, install_year: 2000 } : s),
      requests: ['Staff asked that the boiler be considered for the next MSBA Accelerated Repair application'] })
    expect(p.verdict).toBe('not_eligible')
    expect(p.rules[0].passed).toBe(false)
  })

  it('131% enrollment -> ARP not_eligible (overcrowded)', () => {
    const p = arp({ ...base, enrollment: 1518, design_capacity_sim: 1158, systems: base.systems.map(s => s.system === 'Roof' ? { ...s, install_year: 2000 } : s) })
    expect(p.verdict).toBe('not_eligible')
    expect(p.rules.find(r => r.rule.includes('overcrowded'))!.passed).toBe(false)
  })

  it('39 of 84 enrolled -> consolidation is a human call (no source says it), not an invented threshold', () => {
    const p = arp({ ...base, enrollment: 39, design_capacity_sim: 84, systems: base.systems.map(s => s.system === 'Roof' ? { ...s, install_year: 1994 } : s) })
    expect(p.rules.find(r => r.rule.includes('consolidation'))!.passed).toBeNull()
    expect(p.verdict).toBe('needs_human')
  })

  it('every rule cites a document and local capital is always eligible', () => {
    const c = evaluateMsba(base)
    expect(c.pathways.flatMap(p => p.rules).every(r => r.cite.doc_id)).toBe(true)
    expect(c.pathways.find(p => p.program === 'Local capital')!.verdict).toBe('eligible')
    expect(c.caveat).toMatch(/2027/)
  })
})

describe('decide guard', () => {
  const run = { status: 'proposed' as const, proposed_by: 'agent', proposed_on_behalf_of: 'director' }
  const roles = 'data_steward,facilities_director'
  it('proposer (or on-behalf-of user) cannot approve', () => {
    expect(decisionBlock(run, { actor_id: 'director', role: 'facilities_director' }, roles)?.status).toBe(403)
    expect(decisionBlock({ ...run, proposed_by: 'steward', proposed_on_behalf_of: null }, { actor_id: 'steward', role: 'data_steward' }, roles)?.status).toBe(403)
  })
  it('wrong role cannot approve', () => {
    expect(decisionBlock(run, { actor_id: 'planner', role: 'capital_planner' }, roles)?.status).toBe(403)
  })
  it('a different approver may decide once', () => {
    expect(decisionBlock(run, { actor_id: 'steward', role: 'data_steward' }, roles)).toBeNull()
    expect(decisionBlock({ ...run, status: 'applied' }, { actor_id: 'steward', role: 'data_steward' }, roles)?.status).toBe(409)
  })
})
