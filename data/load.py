"""Load the Schools CSVs into data/seed.sql for D1 (package A). Python 3.9 stdlib only.

Run: python3 data/load.py   (writes data/seed.sql next to this file)
"""
import csv
import os
import re
from collections import Counter, defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = os.path.normpath(os.path.join(HERE, '..', '..', 'Grokathon-main', 'data', 'schools'))
FEATURED = {'BPS-049', 'BPS-124', 'BPS-123', 'BPS-101', 'BPS-058'}
DESE_REMAP = {'00075892': '00350268', '00350226': '00350016'}  # Dever (BuildBPS DOE_ID), Mattahunt (legacy code)
TABLES = ['building', 'building_system', 'work_order', 'cost_option', 'capital_project', 'msba_project',
          'enrollment', 'enrollment_projection', 'berdo', 'fact', 'property_def']


def read(rel, encoding='utf-8'):
    with open(os.path.join(RAW, rel), newline='', encoding=encoding) as f:
        return list(csv.DictReader(f))  # csv parser, not wc -l: BERDO has embedded newlines (trap 20)


def num(v):
    v = (v or '').strip().replace('$', '').replace(',', '')
    try:
        return float(v)
    except ValueError:
        return None


def inum(v):
    n = num(v)
    return None if n is None else int(round(n))


def s(v):
    v = (v or '').strip()
    return v or None


def addr_key(a):
    a = re.sub(r'[^a-z0-9 ]', '', (a or '').lower())
    a = re.sub(r'\b(street)\b', 'st', a)
    a = re.sub(r'\b(avenue|av)\b', 'ave', a)
    return ' '.join(a.split())


# ---------- enrollment ----------
def load_enrollment():
    rows = read('PUBLIC_enrollment_history.csv')
    enrollment = [dict(dese_code=r['org_code'], sy=int(r['sy']), total=inum(r['total_cnt']), low_income_pct=num(r['li_pct']))
                  for r in rows]
    sy2026 = {r['org_code']: r for r in rows if r['sy'] == '2026'}
    proj = [dict(dese_code=r['DESE_SCHOOL_CODE'], grade_band=r['GRADE_BAND'], school_year=r['SCHOOL_YEAR'],
                 projected=inum(r['PROJECTED_ENROLLMENT'])) for r in read('SIMULATED_enrollment_projection.csv')]
    return enrollment, proj, sy2026


# ---------- buildings ----------
def load_buildings(sy2026):
    sim = {r['BUILDING_ID']: r for r in read('SIMULATED_building_attributes.csv')}
    out, raw_problem = [], 0
    for r in read('DERIVED_school_buildings.csv'):
        bid, raw = r['BUILDING_ID'], s(r['DESE_SCHOOL_CODE'])
        if raw is None or raw not in sy2026:
            raw_problem += 1
        code, name, enr, li = raw, s(r['DESE_SCHOOL_NAME_SY2026']), inum(r['ENROLLMENT_SY2026']), num(r['LOW_INCOME_PCT_SY2026'])
        if raw is None:
            status = 'missing'  # trap 1: 7 buildings (closed / leased annexes) have no DESE code
        else:
            fixed = DESE_REMAP.get(raw, raw)
            if len(fixed) == 9 and fixed.startswith('0'):
                fixed = fixed[1:]  # trap 1: charter/Horace Mann codes padded to 9 digits, DESE uses 8
            if raw in sy2026:
                status = 'ok'
            elif fixed in sy2026:
                status, code = 'fixed', fixed  # trap 1: wrong/legacy code, corrected one exists in SY2026
                e = sy2026[fixed]
                name, enr, li = e['org_name'], inum(e['total_cnt']), num(e['li_pct'])
            else:
                status, code = 'stale', fixed  # trap 1: code absent from SY2026 (closed, renamed or unknown)
        lon = num(r['LON'])
        a = sim[bid]
        out.append(dict(
            building_id=bid, name=s(r['SCHOOL_NAME_BUILDBPS']), address=s(r['ADDRESS']), neighborhood=s(r['NEIGHBORHOOD']),
            lat=num(r['LAT']), lon=-abs(lon) if lon is not None else None,  # trap 10: BPS-022C has +71.07
            typology=s(r['TYPOLOGY']), grades=s(r['GRADES_2015']), year_built=inum(r['YEAR_BUILT']),
            msba_year_renovated=inum(r['MSBA_YEAR_RENOVATED']), gsf=inum(r['TOTAL_GSF']),
            condition_2015=s(r['OVERALL_BUILDING_CONDITION_2015']), site_condition_2015=s(r['OVERALL_SITE_CONDITION_2015']),
            suitability_2015=s(r['BUILDING_SUITABILITY_2015']), educational_env_2015=s(r['EDUCATIONAL_ENVIRONMENT_OVERALL_2015']),
            enrollment_2015=inum(r['ENROLLMENT_2015']), dese_code=code, dese_code_status=status,
            school_name_sy2026=name, enrollment_sy2026=enr, low_income_pct=li,
            site_eui_2023=num(r['SITE_EUI_KBTU_SF_2023']), energy_star_2023=inum(r['ENERGY_STAR_SCORE_2023']),
            ghg_t_2023=(round(num(r['GHG_MTCO2E_2023']) / 1000, 3) if num(r['GHG_MTCO2E_2023']) is not None else None),  # trap 4: column is kg CO2e despite its name
            design_capacity_sim=inum(a['DESIGN_CAPACITY_SIM']), building_status_sim=s(a['BUILDING_STATUS_SIM']),
            fci_sim=num(a['FCI_SIM']), featured=1 if bid in FEATURED else 0,
            _berdo_address=addr_key(r['BERDO_ADDRESS']) if s(r['BERDO_ADDRESS']) else None))
    return out, raw_problem


def load_systems():
    out = []
    for r in read('SIMULATED_building_systems.csv'):
        basis = s(r['CONDITION_BASIS'])
        absent = 'not present' in (basis or '').lower()
        out.append(dict(
            building_id=r['BUILDING_ID'], system=r['SYSTEM'], system_group=s(r['SYSTEM_GROUP']),
            install_year=inum(r['INSTALL_OR_LAST_REPLACED']), expected_life_yrs=inum(r['EXPECTED_LIFE_YRS']),
            condition=None if absent else inum(r['CONDITION_1_TO_5']),  # trap 6: "not present" in 2015 is absent, not failed
            condition_label='Not present' if absent else s(r['CONDITION_LABEL']),
            deficiency=s(r['DEFICIENCY']), repair_cost_usd=num(r['REPAIR_COST_USD']),
            replacement_cost_usd=num(r['REPLACEMENT_COST_USD']), urgency=s(r['URGENCY']),
            assessed_by=s(r['ASSESSED_BY']), condition_basis=basis,
            has_real_anchor=1 if (basis or '').startswith('BuildBPS 2015 rating') else 0,  # trap 5: 'Simulated' basis = invented
            _raw_condition=inum(r['CONDITION_1_TO_5'])))
    return out


def load_work_orders():
    return [dict(wo_id=r['WORK_ORDER_ID'], building_id=r['BUILDING_ID'], opened=s(r['DATE_OPENED']), trade=s(r['TRADE']),
                 priority=s(r['PRIORITY']), description=s(r['DESCRIPTION']), status=s(r['STATUS']), closed=s(r['DATE_CLOSED']),
                 labor_hours=num(r['LABOR_HOURS']), material_cost_usd=num(r['MATERIAL_COST_USD']))
            for r in read('SIMULATED_work_orders.csv')]


def load_cost_options():
    return [dict(building_id=r['BUILDING_ID'], option=r['OPTION'], cost_low_usd=num(r['COST_LOW_USD']),
                 cost_high_usd=num(r['COST_HIGH_USD']), years_low=num(r['DURATION_YEARS_LOW']),
                 years_high=num(r['DURATION_YEARS_HIGH']), msba_path=s(r['MSBA_PATH']), cost_basis=s(r['COST_BASIS']))
            for r in read('SIMULATED_cost_options.csv')]


# ---------- capital plan ----------
STOP = {'school', 'schools', 'elementary', 'k-8', 'k8', 'high', 'academy', 'the', 'and', 'of', 'at', 'middle', 'complex',
        'education', 'pilot', 'upper', 'lower', 'campus', 'center', '&', 'k-12', 'inclusion', 'boston'}


def tokens(t):
    return [w for w in re.findall(r"[a-z0-9'\-]+", (t or '').lower().replace('’', "'")) if w not in STOP]


def match_building(location, buildings):
    """Building id only if every name token of the location appears in exactly one building name."""
    toks = tokens(location)
    if not toks:
        return None
    hits = [b['building_id'] for b in buildings if all(t in tokens(b['name']) for t in toks)]
    return hits[0] if len(hits) == 1 else None  # shortcut: name tokens only, no coordinates; upgrade with haversine if links matter


def capital_rows(fy, rows):
    out = []
    for r in rows:
        if fy == 2024:  # trap 18: FY24 is half-empty in main columns; data sits in the alternates
            dept = s(r['Department']) or s(r['Department1'])
            title = s(r['Project_Title__']) or s(r['Project_Name'])
            pn = s(r['Project_Number']) or 'NOPN:' + (title or '?')  # 29 BPS rows have no number: key on the name
            out.append(dict(dept=dept, pn=pn, title=title, location=s(r['Location']), description=s(r['Project_Description']),
                            budget=num(r['Total_Budget']) if s(r['Total_Budget']) else num(r['Budget_Every']),
                            expended=num(r['Expended']), status=s(r['Status'])))
        else:
            out.append(dict(dept=s(r['department']), pn=s(r['project_number']), title=s(r['project_title']),
                            location=s(r['location']), description=s(r['project_description']),
                            budget=num(r['total_budget']), expended=num(r['expended']), status=s(r['publish_status'])))
    return [r for r in out if r['dept'] == 'Boston Public Schools']


def load_capital(buildings):
    files = {2024: 'capital_plan_history/PUBLIC_capital_plan_fy24.csv', 2025: 'capital_plan_history/PUBLIC_capital_plan_fy25.csv',
             2026: 'capital_plan_history/PUBLIC_capital_plan_fy26.csv', 2027: 'PUBLIC_capital_plan_fy27.csv'}
    projects, stats = [], {}
    for fy, f in files.items():
        rows = capital_rows(fy, read(f))
        groups = defaultdict(list)
        for r in rows:
            groups[r['pn']].append(r)  # trap 3: budget repeats once per location; one row per project
        for pn, g in groups.items():
            locs = list(dict.fromkeys(r['location'] for r in g if r['location']))
            first = g[0]
            projects.append(dict(fiscal_year=fy, project_number=pn, title=first['title'], location='; '.join(locs) or None,
                                 description=first['description'], total_budget_usd=first['budget'],
                                 expended_usd=first['expended'], publish_status=first['status'],
                                 building_id=match_building(locs[0], buildings) if len(locs) == 1 else None,
                                 raw_rows=len(g)))
        stats[fy] = dict(raw_rows=len(rows), raw_total=round(sum(r['budget'] or 0 for r in rows)), projects=len(groups),
                         dedup_total=round(sum(g[0]['budget'] or 0 for g in groups.values())))
    return projects, stats


def load_msba(buildings):
    by_code = {}
    for b in sorted(buildings, key=lambda b: b['building_id']):
        if b['dese_code']:
            by_code.setdefault(b['dese_code'], b['building_id'])  # shortcut: 4 codes span 2 buildings, first id wins
    return [dict(msba_id=r['MSBA_ID'], soi=s(r['SOI']), school_as_printed=s(r['DISTRICT_AND_SCHOOL_AS_PRINTED']),
                 dese_school_code=r['MSBA_ID'][4:12],  # trap 17: names are scrambled; MSBA_ID chars 5-12 = DESE code
                 phase=s(r['Project_Phase']), project_type=s(r['Project_Type']), scope=s(r['Project_Scope']),
                 building_id=by_code.get(r['MSBA_ID'][4:12]))
            for r in read('DERIVED_msba_project_list.csv')]


# ---------- BERDO ----------
BERDO_COLS = {  # year: (address, parcel, eui, ghg, energy star); trap 12: 2022 file is a shell (EUI 0 in 97/211), not loaded
    2017: ('Address', 'Tax_Parcel', 'Site_EUI', 'GHG_Emissions', 'EnergyStar_Score'),
    2018: ('Address', None, 'FIRST_Site', 'FIRST_GHG_', 'FIRST_Ener'),
    2019: ('Address', None, 'Site_EUI', 'GHG_Emissions', 'EnergyStar_Score'),
    2020: ('Address', 'TaxParcel', 'SiteEUI_kBTU_sf', 'GHGEmissions_MTCO2e', 'EnergyStarScore'),
    2021: ('Address', 'Tax_Parcel', 'Site_EUI_kBtuft2', 'GHG_Emissions_MTCO2e', 'ENERGY_STAR_Score'),
    2023: ('Building_Address', 'Tax_Parcel_ID', 'Site_EUI__Energy_Use_Intensity_', 'Estimated_Total_GHG_Emissions__', 'Energy_Star_Score'),
}


def load_berdo(buildings):
    data = {y: read('energy_berdo/PUBLIC_berdo_schools_%d.csv' % y, encoding='utf-8-sig') for y in BERDO_COLS}
    parcel = lambda v: (s(v) or '').split('.')[0].zfill(10) if s(v) else None
    by_addr = defaultdict(set)  # 2023 rows link through the master's BERDO_ADDRESS
    for b in buildings:
        if b['_berdo_address']:
            by_addr[b['_berdo_address']].add(b['building_id'])
    by_parcel = defaultdict(set)
    for r in data[2023]:
        for bid in by_addr.get(addr_key(r['Building_Address']), ()):
            if parcel(r['Tax_Parcel_ID']):
                by_parcel[parcel(r['Tax_Parcel_ID'])].add(bid)
    for y in (2017, 2020, 2021):  # years with a parcel teach us their address spelling for 2018/2019
        for r in data[y]:
            for bid in by_parcel.get(parcel(r[BERDO_COLS[y][1]]), ()):
                by_addr[addr_key(r['Address'])].add(bid)
    out = {}
    for y, (ac, pc, ec, gc, sc) in BERDO_COLS.items():
        for r in data[y]:
            bids = by_parcel.get(parcel(r[pc]), set()) if pc and y != 2023 else set()
            bids = bids or by_addr.get(addr_key(r[ac]), set())
            eui, ghg = num(r[ec]), num(r[gc])
            if eui is not None and eui > 1000:
                eui = None  # trap 12: 2018 has corrupt EUI maxima (48,952)
            if y == 2023 and ghg is not None:
                ghg = round(ghg / 1000, 3)  # trap 4: 2023 GHG is kg CO2e (1000x jump vs 2017-2021 tonnes)
            for bid in bids:
                out.setdefault((bid, y), dict(building_id=bid, year=y, site_eui=eui, ghg_t=ghg, energy_star=inum(r[sc])))
    return list(out.values())


# ---------- property_def ----------
P, D, S = 'PUBLIC', 'DERIVED', 'SIMULATED'
MB, SA, SY = 'DERIVED_school_buildings.csv', 'SIMULATED_building_attributes.csv', 'SIMULATED_building_systems.csv'
BUILDBPS_NOTE = 'Real BuildBPS 2015-16 value, identical in PUBLIC_schools_buildbps_2015-16.csv'
BUILDING_PROPS = [
    ('building_id', 'Building id', D, MB, 'BUILDING_ID', "'BPS-' || BuildBPS SMMA_Identifier"),
    ('name', 'Building name (BuildBPS)', P, MB, 'SCHOOL_NAME_BUILDBPS', BUILDBPS_NOTE),
    ('address', 'Address', P, MB, 'ADDRESS', BUILDBPS_NOTE),
    ('neighborhood', 'Neighborhood', P, MB, 'NEIGHBORHOOD', BUILDBPS_NOTE),
    ('lat', 'Latitude', P, MB, 'LAT', BUILDBPS_NOTE),
    ('lon', 'Longitude', P, MB, 'LON', 'Forced negative: BPS-022C is +71.07 in the source (sign error)'),
    ('typology', 'Typology', P, MB, 'TYPOLOGY', BUILDBPS_NOTE),
    ('grades', 'Grades (2015)', P, MB, 'GRADES_2015', BUILDBPS_NOTE),
    ('year_built', 'Year built', P, MB, 'YEAR_BUILT', BUILDBPS_NOTE + '; 5 null'),
    ('msba_year_renovated', 'Last MSBA renovation', P, MB, 'MSBA_YEAR_RENOVATED', BUILDBPS_NOTE),
    ('gsf', 'Gross square feet', P, MB, 'TOTAL_GSF', BUILDBPS_NOTE),
    ('condition_2015', 'Building condition 2015', P, MB, 'OVERALL_BUILDING_CONDITION_2015', BUILDBPS_NOTE),
    ('site_condition_2015', 'Site condition 2015', P, MB, 'OVERALL_SITE_CONDITION_2015', BUILDBPS_NOTE),
    ('suitability_2015', 'Building suitability 2015', P, MB, 'BUILDING_SUITABILITY_2015', BUILDBPS_NOTE),
    ('educational_env_2015', 'Educational environment 2015', P, MB, 'EDUCATIONAL_ENVIRONMENT_OVERALL_2015', BUILDBPS_NOTE),
    ('enrollment_2015', 'Enrollment 2015', P, MB, 'ENROLLMENT_2015', BUILDBPS_NOTE),
    ('dese_code', 'DESE school code', D, MB, 'DESE_SCHOOL_CODE', 'Heuristic join; 9-digit codes trimmed to 8, Dever 00075892->00350268 and Mattahunt 00350226->00350016'),
    ('dese_code_status', 'DESE code status', D, MB, 'DESE_SCHOOL_CODE', 'ok | fixed | stale (absent from SY2026) | missing (null); computed by data/load.py'),
    ('school_name_sy2026', 'School name SY2026', D, MB, 'DESE_SCHOOL_NAME_SY2026', 'From PUBLIC_enrollment_history.csv when the code was fixed'),
    ('enrollment_sy2026', 'Enrollment SY2026', D, MB, 'ENROLLMENT_SY2026', 'Whole-school DESE count; 11 codes span 2-3 buildings, do not sum across buildings'),
    ('low_income_pct', 'Low-income share SY2026', D, MB, 'LOW_INCOME_PCT_SY2026', 'DESE li_pct (0-1); from enrollment history when the code was fixed'),
    ('site_eui_2023', 'Site EUI 2023 (kBtu/sf)', D, MB, 'SITE_EUI_KBTU_SF_2023', 'BERDO 2023 joined by address (23 unlinked)'),
    ('energy_star_2023', 'Energy Star 2023', D, MB, 'ENERGY_STAR_SCORE_2023', 'BERDO 2023 joined by address'),
    ('ghg_t_2023', 'GHG 2023 (t CO2e)', D, MB, 'GHG_MTCO2E_2023', 'Source column is kg CO2e despite its name (intensity 4.3 kg/sf); divided by 1000. Unit inferred'),
    ('design_capacity_sim', 'Design capacity', S, SA, 'DESIGN_CAPACITY_SIM', 'Invented by organizers'),
    ('building_status_sim', 'Building status', S, SA, 'BUILDING_STATUS_SIM', 'Invented by organizers'),
    ('fci_sim', 'Facility Condition Index', S, SA, 'FCI_SIM', 'Equals sum(repair)/sum(replacement) of the simulated systems: not independent evidence'),
    ('featured', 'Featured demo building', D, None, None, 'BPS-049, BPS-124, BPS-123, BPS-101, BPS-058 carry the planted contradictions'),
]
SYSTEM_PROPS = [
    ('building_id', 'Building id', S, SY, 'BUILDING_ID', None),
    ('system', 'System', S, SY, 'SYSTEM', None),
    ('system_group', 'System group', S, SY, 'SYSTEM_GROUP', None),
    ('install_year', 'Installed / last replaced', S, SY, 'INSTALL_OR_LAST_REPLACED', None),
    ('expected_life_yrs', 'Expected life (years)', S, SY, 'EXPECTED_LIFE_YRS', None),
    ('condition', 'Condition (1 Excellent .. 5 Critical)', S, SY, 'CONDITION_1_TO_5', 'NULL where BuildBPS 2015 said not present (source invents Poor/Critical)'),
    ('condition_label', 'Condition label', S, SY, 'CONDITION_LABEL', "'Not present' where BuildBPS 2015 said not present"),
    ('deficiency', 'Deficiency', S, SY, 'DEFICIENCY', None),
    ('repair_cost_usd', 'Repair cost', S, SY, 'REPAIR_COST_USD', None),
    ('replacement_cost_usd', 'Replacement cost', S, SY, 'REPLACEMENT_COST_USD', None),
    ('urgency', 'Urgency', S, SY, 'URGENCY', 'Pure function of condition'),
    ('assessed_by', 'Assessed by', S, SY, 'ASSESSED_BY', None),
    ('condition_basis', 'Condition basis', S, SY, 'CONDITION_BASIS', None),
    ('has_real_anchor', 'Anchored on a real BuildBPS rating', D, SY, 'CONDITION_BASIS', "1 only when the basis cites a BuildBPS 2015 rating; Cooling/Controls/Elevator never do"),
]


def property_defs():
    return [dict(object_type=ot, property=p, label=l, provenance=pv, source_file=sf, source_column=sc, note=n)
            for ot, props in (('building', BUILDING_PROPS), ('building_system', SYSTEM_PROPS))
            for p, l, pv, sf, sc, n in props]


# ---------- facts ----------
def facts(buildings, raw_problem, systems, cap, enrollment, msba, costs):
    out = []

    def f(fid, label, value, prov, source, note=None, text=None):
        out.append(dict(fact_id=fid, label=label, value_num=value, value_text=text, provenance=prov, source=source, note=note))

    for fy, st in sorted(cap.items()):
        src = 'PUBLIC_capital_plan_fy%d.csv, department = Boston Public Schools' % (fy % 100)
        f('capital_fy%d_bps_raw_rows' % (fy % 100), 'FY%d capital plan BPS rows as published' % (fy % 100), st['raw_rows'], P, src)
        f('capital_fy%d_bps_raw_total' % (fy % 100), 'FY%d BPS budget summed over rows (double counts)' % (fy % 100), st['raw_total'], P, src,
          'A multi-school project repeats its full budget on every location row')
        f('capital_fy%d_bps_projects' % (fy % 100), 'FY%d BPS distinct projects' % (fy % 100), st['projects'], D, src)
        f('capital_fy%d_bps_dedup_total' % (fy % 100), 'FY%d BPS budget, one row per project' % (fy % 100), st['dedup_total'], D, src,
          'Deduplicated by project_number' + ('; FY24 alternate columns coalesced' if fy == 2024 else ''))
    st = Counter(b['dese_code_status'] for b in buildings)
    f('dese_code_problem_buildings', 'Buildings whose DESE code is missing or absent from SY2026', raw_problem, D, MB,
      '%d null + %d not in SY2026 enrollment' % (st['missing'], raw_problem - st['missing']))
    for k in ('ok', 'fixed', 'stale', 'missing'):
        f('dese_code_status_' + k, 'Buildings with DESE code status ' + k, st[k], D, MB)
    crit_raw = [x for x in systems if x['_raw_condition'] == 5]
    crit = [x for x in systems if x['condition'] == 5]
    f('critical_ratings_raw', 'Critical (5) system ratings as published', len(crit_raw), S, SY)
    f('critical_ratings_not_present', 'Critical ratings that were "not present" in 2015', len(crit_raw) - len(crit), S, SY,
      'Absent systems (mostly sprinklers) scored as Critical; loaded with condition NULL')
    f('critical_ratings', 'Critical (5) system ratings after removing not-present', len(crit), S, SY)
    f('critical_ratings_no_anchor', 'Critical ratings with no real BuildBPS rating behind them', sum(1 for x in crit if not x['has_real_anchor']), S, SY,
      "CONDITION_BASIS = 'Simulated' (all Cooling, Controls, Elevator and never-assessed buildings)")
    f('immediate_repair_usd', 'Repair cost of Critical (Immediate) systems', sum(x['repair_cost_usd'] or 0 for x in crit), S, SY)
    shared = Counter(b['dese_code'] for b in buildings if b['dese_code'])
    uniq = [b for b in buildings if b['dese_code'] and shared[b['dese_code']] == 1 and b['enrollment_sy2026'] and b['design_capacity_sim']]
    f('buildings_over_capacity', 'Buildings enrolled above design capacity', sum(1 for b in uniq if b['enrollment_sy2026'] > b['design_capacity_sim']), S,
      MB + ' + ' + SA, 'Of %d buildings with a single-building DESE code; capacity is simulated' % len(uniq))
    seen, distinct = set(), 0
    for b in buildings:
        if b['dese_code'] and b['dese_code'] not in seen and b['enrollment_sy2026']:
            seen.add(b['dese_code'])
            distinct += b['enrollment_sy2026']
    f('enrollment_sum_over_buildings', 'SY2026 enrollment summed over building rows (double counts)', sum(b['enrollment_sy2026'] or 0 for b in buildings), D, MB)
    f('enrollment_sum_distinct_schools', 'SY2026 enrollment over distinct schools linked to buildings', distinct, D, MB)
    dist = {e['sy']: e['total'] for e in enrollment if e['dese_code'] == '00350000'}
    f('district_enrollment_2026', 'BPS district enrollment SY2026', dist.get(2026), P, 'PUBLIC_enrollment_history.csv')
    f('district_enrollment_2019', 'BPS district enrollment SY2019', dist.get(2019), P, 'PUBLIC_enrollment_history.csv')
    boston = [m for m in msba if m['msba_id'][4:8] == '0035']
    f('msba_boston_projects', 'MSBA pipeline projects in Boston', len(boston), D, 'DERIVED_msba_project_list.csv')
    f('msba_boston_linked', 'Boston MSBA projects linked to a building', sum(1 for m in boston if m['building_id']), D,
      'DERIVED_msba_project_list.csv', 'Linked by SUBSTR(MSBA_ID,5,8) = building.dese_code')
    vac = {b['building_id'] for b in buildings if b['building_status_sim'] == 'Vacant'}
    f('vacant_buildings_with_cost_options', 'Vacant buildings that still carry full cost options', len({c['building_id'] for c in costs} & vac), S, SA)
    f('ghg_unit_fix', 'GHG_MTCO2E_2023 is kg, not tonnes', 1000, D, MB, 'Divided by 1000 into ghg_t_2023', 'kg -> t')
    return out


# ---------- SQL ----------
def lit(v):
    if v is None:
        return 'NULL'
    if isinstance(v, (int, float)):
        return repr(v)
    return "'" + str(v).replace("'", "''") + "'"


def inserts(table, rows, chunk=200):
    cols = [c for c in rows[0] if not c.startswith('_')]
    for i in range(0, len(rows), chunk):
        vals = ',\n'.join('(' + ','.join(lit(r[c]) for c in cols) + ')' for r in rows[i:i + chunk])
        yield 'INSERT INTO %s (%s) VALUES\n%s;' % (table, ','.join(cols), vals)


def build():
    enrollment, proj, sy2026 = load_enrollment()
    buildings, raw_problem = load_buildings(sy2026)
    systems = load_systems()
    costs = load_cost_options()
    capital, cap_stats = load_capital(buildings)
    msba = load_msba(buildings)
    return dict(building=buildings, building_system=systems, work_order=load_work_orders(), cost_option=costs,
                capital_project=capital, msba_project=msba, enrollment=enrollment, enrollment_projection=proj,
                berdo=load_berdo(buildings), fact=facts(buildings, raw_problem, systems, cap_stats, enrollment, msba, costs),
                property_def=property_defs())


def main():
    t = build()
    stmts = ['DELETE FROM %s;' % n for n in reversed(TABLES)]  # children first: building_system references building
    for n in TABLES:
        stmts.extend(inserts(n, t[n]))
    biggest = max(len(x.encode()) for x in stmts)
    assert biggest < 100_000, 'statement too large for D1: %d bytes' % biggest
    with open(os.path.join(HERE, 'seed.sql'), 'w', encoding='utf-8') as f:
        f.write('-- Generated by data/load.py. Do not edit.\n' + '\n'.join(stmts) + '\n')
    for n in TABLES:
        print('%-22s %6d' % (n, len(t[n])))
    print('largest statement %d bytes' % biggest)


if __name__ == '__main__':
    main()
