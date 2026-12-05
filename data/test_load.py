"""Plain-assert checks on the rows data/load.py generates. Run: python3 data/test_load.py"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import load  # noqa: E402

t = load.build()
fact = {f['fact_id']: f['value_num'] for f in t['fact']}
b = {r['building_id']: r for r in t['building']}

assert len(t['building']) == 141
assert len(t['building_system']) == 141 * 18
assert len(t['work_order']) == 18969
assert len(t['cost_option']) == 564
assert len(t['enrollment_projection']) == 1900
assert sum(r['featured'] for r in t['building']) == 5
assert {k for k, r in b.items() if r['featured']} == load.FEATURED

# capital plan dedupe
fy27 = [p for p in t['capital_project'] if p['fiscal_year'] == 2027]
assert len(fy27) == 39 and sum(p['raw_rows'] for p in fy27) == 51
assert fact['capital_fy27_bps_raw_rows'] == 51 and fact['capital_fy27_bps_projects'] == 39
assert abs(fact['capital_fy27_bps_raw_total'] - 659927256) <= 1
assert abs(fact['capital_fy27_bps_dedup_total'] - 579188087) <= 1
assert len({(p['fiscal_year'], p['project_number']) for p in t['capital_project']}) == len(t['capital_project'])
assert fact['capital_fy24_bps_raw_rows'] == 181  # FY24 coalesce finds the alternate-column rows

# GHG in tonnes: school buildings emit tens to a few thousand tonnes, never hundreds of thousands
ghg = [r['ghg_t_2023'] for r in t['building'] if r['ghg_t_2023'] is not None]
assert ghg and max(ghg) < 10000 and min(ghg) > 1
assert abs(b['BPS-031']['ghg_t_2023'] - 178.7025) < 0.01
assert all(r['ghg_t'] is None or r['ghg_t'] < 10000 for r in t['berdo'])
assert 2022 not in {r['year'] for r in t['berdo']}

# DESE code status
st = {k: sum(1 for r in t['building'] if r['dese_code_status'] == k) for k in ('ok', 'fixed', 'stale', 'missing')}
assert st['missing'] == 7 and st['fixed'] + st['stale'] == 23 and st['ok'] == 111, st
assert fact['dese_code_problem_buildings'] == 30
assert b['BPS-069']['dese_code'] == '00350268' and b['BPS-069']['dese_code_status'] == 'fixed' and b['BPS-069']['enrollment_sy2026']
assert b['BPS-003']['dese_code'] == '00350016' and b['BPS-003']['dese_code_status'] == 'fixed'
assert all(r['dese_code'] is None or len(r['dese_code']) == 8 for r in t['building'])
assert all(r['lon'] < 0 for r in t['building'])

# systems
roof = [r for r in t['building_system'] if r['building_id'] == 'BPS-049' and r['system'] == 'Roof']
assert len(roof) == 1 and roof[0]['install_year'] == 2016 and roof[0]['condition'] == 2
assert not any(r['has_real_anchor'] for r in t['building_system'] if r['system'] in ('Cooling', 'Controls / building automation', 'Elevator'))
assert all(r['condition'] is None for r in t['building_system'] if r['condition_label'] == 'Not present')
assert fact['critical_ratings_raw'] == 251 and fact['critical_ratings_no_anchor'] <= fact['critical_ratings']

# msba linking
boston = [m for m in t['msba_project'] if m['msba_id'][4:8] == '0035']
assert len(boston) == 46 and sum(1 for m in boston if m['building_id']) >= 44

# provenance: no simulated column tagged PUBLIC, every building column described
pd = t['property_def']
assert not any(p['provenance'] == 'PUBLIC' and 'SIMULATED' in (p['source_file'] or '') for p in pd)
assert all(p['provenance'] == 'SIMULATED' for p in pd if p['property'].endswith('_sim'))
assert {p['property'] for p in pd if p['object_type'] == 'building'} == set(k for k in t['building'][0] if not k.startswith('_'))
assert {p['property'] for p in pd if p['object_type'] == 'building_system'} == set(k for k in t['building_system'][0] if not k.startswith('_'))

print('test_load: all asserts passed')
