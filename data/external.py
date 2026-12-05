"""Fetch outside public data (not in the hackathon pack) for every building and write data/external.sql.

Sources, all public and keyless (tested 2026-12-05):
  DESE E2C hub (attendance, accountability, class size, mobility) by DESE org code,
  Climate Ready Boston (sea-level-rise flood, social vulnerability) by lat/lon,
  Analyze Boston building permits by street address, checked against permit lat/lon,
  DESE School Attending Children for Boston as a whole.
Run: python3 data/external.py && python3 data/test_external.py
"""
import json
import math
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request

import load

HERE = os.path.dirname(os.path.abspath(__file__))
E2C = 'https://educationtocareer.data.mass.gov/resource/%s.json'
CRB = 'https://services.arcgis.com/sFnw0xNflSi8J0uh/arcgis/rest/services/%s/query'
PERMITS_SQL = 'https://data.boston.gov/api/3/action/datastore_search_sql'
PERMITS_RES = '6ddcd912-32a0-43df-9908-63574f8c7e77'
PERMITS_URL = 'https://data.boston.gov/dataset/approved-building-permits'
MAX_M = 300  # a permit further than this from the school point is a same-address false match


def get(url, params=None):
    if params:
        url += '?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers={'User-Agent': 'capital-desk-loader'})
    for attempt in range(4):  # Analyze Boston returns transient 502s
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.load(r)
        except (urllib.error.HTTPError, urllib.error.URLError) as e:
            if attempt == 3 or (isinstance(e, urllib.error.HTTPError) and e.code < 500):
                raise
            time.sleep(2 ** attempt * 3)


def pct(v):
    return None if v is None else '%.1f%%' % (100 * float(v))


def street_prefix(address):
    """'165 Webster St East Boston, MA 02128' -> '165 Webster'; '35-37 Gove St' -> '35 Gove'. None if no number."""
    m = re.match(r'\s*(\d+)[A-Za-z]?(?:\s*-\s*\d+[A-Za-z]?)?\s+([A-Za-z.\']+)', address or '')
    return '%s %s' % (m.group(1), m.group(2)) if m else None


def metres(lat1, lon1, lat2, lon2):
    k = math.pi / 180
    x = (lon2 - lon1) * k * math.cos((lat1 + lat2) * k / 2)
    return 6371000 * math.hypot(x, (lat2 - lat1) * k)


def money(v):
    try:
        return float(str(v).replace('$', '').replace(',', ''))
    except ValueError:
        return 0.0


def latest(rows, key='org_code', **match):
    """Latest school year per org code, keeping only rows that match every filter."""
    out = {}
    for r in rows:
        if all(r.get(k) == v for k, v in match.items()) and r['sy'] >= out.get(r[key], {}).get('sy', ''):
            out[r[key]] = r
    return out


def e2c(dataset, codes, **match):
    where = 'org_code in (%s)' % ','.join("'%s'" % c for c in codes)
    return latest(get(E2C % dataset, {'$where': where, '$limit': 50000}), **match)


def fact(bid, source, label, value, prov, url, note=None):
    return dict(building_id=bid, source=source, label=label, value=value, provenance=prov, url=url, note=note)


def dese_facts(buildings):
    codes = sorted({b['dese_code'] for b in buildings if b['dese_code']})
    att = e2c('ak6h-9k7x', codes, attend_period='End of Year', stu_grp='All Students')
    acc = e2c('ppbc-i8t9', codes)
    cls = e2c('35yv-uxv5', codes, subj='All')
    mob = e2c('5jqj-jcbt', codes, stu_grp='All Students')
    src, out = 'DESE school metrics', []
    for b in buildings:
        c, bid = b['dese_code'], b['building_id']
        if not c:
            continue
        if c in att:
            r, u = att[c], 'https://educationtocareer.data.mass.gov/d/ak6h-9k7x'
            out += [fact(bid, src, 'Attendance rate (SY%s)' % r['sy'], pct(r['attend_rate']), 'PUBLIC', u),
                    fact(bid, src, 'Chronically absent, 10%%+ of days (SY%s)' % r['sy'], pct(r['pct_chron_abs_10']), 'PUBLIC', u)]
        if c in acc:
            r, u = acc[c], 'https://educationtocareer.data.mass.gov/d/ppbc-i8t9'
            out += [fact(bid, src, 'Accountability (SY%s)' % r['sy'], r.get('classification_overall'), 'PUBLIC', u, r.get('classification_reason')),
                    fact(bid, src, 'Accountability percentile (SY%s)' % r['sy'], r.get('accntblty_pctle', '').split('.')[0] or None, 'PUBLIC', u)]
        if c in cls:
            r, u = cls[c], 'https://educationtocareer.data.mass.gov/d/35yv-uxv5'
            out += [fact(bid, src, 'Average class size (SY%s)' % r['sy'], r.get('avg_clss_cnt'), 'PUBLIC', u),
                    fact(bid, src, 'English learners (SY%s)' % r['sy'], pct(r.get('el_pct')), 'PUBLIC', u),
                    fact(bid, src, 'Students with disabilities (SY%s)' % r['sy'], pct(r.get('swd_pct')), 'PUBLIC', u)]
        if c in mob:
            r, u = mob[c], 'https://educationtocareer.data.mass.gov/d/5jqj-jcbt'
            out.append(fact(bid, src, 'Student churn (SY%s)' % r['sy'], pct(r.get('churn_pct')), 'PUBLIC', u, 'Share of students who entered or left during the year'))
    return out


def crb_query(service, layer, b, fields):
    return get(CRB % ('%s/FeatureServer/%d' % (service, layer)), {
        'geometry': '%f,%f' % (b['lon'], b['lat']), 'geometryType': 'esriGeometryPoint', 'inSR': 4326,
        'spatialRel': 'esriSpatialRelIntersects', 'outFields': fields, 'returnGeometry': 'false', 'f': 'json'})['features']


def climate_facts(buildings):
    slr, svi = 'Climate_Ready_Boston_Sea_Level_Rise_Inundation', 'Climate_Ready_Boston_Social_Vulnerability'
    u_slr = 'https://data.boston.gov/dataset/climate-ready-boston-sea-level-rise-inundation'
    u_svi = 'https://data.boston.gov/dataset/climate-ready-boston-social-vulnerability'
    note = 'Point-in-polygon on the building lat/lon. Climate Ready Boston projections (about 2016).'
    src, out = 'Climate Ready Boston', []
    for b in buildings:
        if b['lat'] is None or b['lon'] is None:
            continue
        bid = b['building_id']
        for layer, label in ((4, 'Flood zone: 36 in sea-level rise, 1% annual storm'), (7, 'Flood zone: 9 in sea-level rise, 1% annual storm')):
            hit = bool(crb_query(slr, layer, b, 'FID'))
            out.append(fact(bid, src, label, 'Yes, in flood zone' if hit else 'No', 'DERIVED', u_slr, note))
        t = crb_query(svi, 0, b, 'GEOID10,Name,POP100_RE,TotChild,Low_to_No,LEP')
        if t:
            a = t[0]['attributes']
            # counts, not shares: the layer does not document each count's denominator, so no percentage is computed
            tn = 'Census tract %s (2010), %s; tract population %s' % (a['GEOID10'], a['Name'], '{:,}'.format(int(a['POP100_RE'] or 0)))
            n = lambda k: '{:,}'.format(int(a[k] or 0))
            out += [fact(bid, src, 'Tract: low to no income (count)', n('Low_to_No'), 'DERIVED', u_svi, tn),
                    fact(bid, src, 'Tract: limited English (count)', n('LEP'), 'DERIVED', u_svi, tn),
                    fact(bid, src, 'Tract: children (count)', n('TotChild'), 'DERIVED', u_svi, tn),
                    fact(bid, src, 'Tract population', n('POP100_RE'), 'DERIVED', u_svi, tn)]
    return out


def permit_facts(buildings):
    src, out = 'Boston building permits', []
    for b in buildings:
        prefix = street_prefix(b['address'])
        if not prefix:
            continue
        sql = ('SELECT "issued_date","permittypedescr","comments","declared_valuation","y_latitude","x_longitude" FROM "%s" '
               'WHERE "address" ILIKE \'%s%%\'' % (PERMITS_RES, prefix.replace("'", "''")))
        rows = get(PERMITS_SQL, {'sql': sql})['result']['records']
        near = []
        for r in rows:
            try:
                ok = metres(b['lat'], b['lon'], float(r['y_latitude']), float(r['x_longitude'])) <= MAX_M
            except (TypeError, ValueError):
                ok = False  # no coordinates: cannot confirm it is this school, drop it
            if ok:
                near.append(r)
        bid, note = b['building_id'], 'Address match "%s*", kept only permits within %d m of the school' % (prefix, MAX_M)
        out.append(fact(bid, src, 'Permits on record', '{:,}'.format(len(near)), 'DERIVED', PERMITS_URL, note))
        if not near:
            continue
        recent = [r for r in near if (r['issued_date'] or '') >= '2021']
        last = max(near, key=lambda r: r['issued_date'] or '')
        out += [fact(bid, src, 'Permits since 2021', '{:,}'.format(len(recent)), 'DERIVED', PERMITS_URL, note),
                fact(bid, src, 'Declared value since 2021', '${:,.0f}'.format(sum(money(r['declared_valuation']) for r in recent)), 'DERIVED', PERMITS_URL, note),
                fact(bid, src, 'Latest permit', '%s · %s' % ((last['issued_date'] or '')[:10], last['permittypedescr'] or ''), 'DERIVED', PERMITS_URL,
                     (last['comments'] or '')[:200] or None)]
    return out


def city_facts():
    u = 'https://educationtocareer.data.mass.gov/d/rdxw-mfv3'
    rows = get(E2C % 'rdxw-mfv3', {'$where': "town='Boston'", '$order': 'sy DESC', '$limit': 3})
    out = []
    for r in rows:
        out += [fact('*', 'School Attending Children (Boston)', 'Boston resident children, SY%s' % r['sy'], '{:,}'.format(int(r['total_cnt'])), 'PUBLIC', u, 'City level, not per building'),
                fact('*', 'School Attending Children (Boston)', 'In Boston district schools, SY%s' % r['sy'], '{:,}'.format(int(r['loc_pub_cnt'])), 'PUBLIC', u, 'City level, not per building')]
    out.append(fact('*', 'MSBA School Survey 2025', 'Statewide building condition survey (PDF)', 'Open report', 'PUBLIC', '/docs/PUBLIC_msba_school_survey_2025.pdf',
                    'In the hackathon pack; MSBA publishes no per-building file, so it is linked, not joined'))
    return out


def main():
    _, _, sy2026 = load.load_enrollment()
    buildings, _ = load.load_buildings(sy2026)
    rows = city_facts() + dese_facts(buildings) + climate_facts(buildings) + permit_facts(buildings)
    for i, r in enumerate(rows):
        r['ord'] = i
    stmts = ['DELETE FROM external_fact;'] + list(load.inserts('external_fact', rows))
    with open(os.path.join(HERE, 'external.sql'), 'w', encoding='utf-8') as f:
        f.write('-- Generated by data/external.py from live public APIs. Do not edit.\n' + '\n'.join(stmts) + '\n')
    per = {}
    for r in rows:
        per.setdefault(r['source'], set()).add(r['building_id'])
    for s, ids in per.items():
        print('%-36s %4d buildings' % (s, len(ids)))
    print('flood (36 in):', sum(1 for r in rows if r['label'].startswith('Flood zone: 36') and r['value'].startswith('Yes')))
    print('rows', len(rows))


if __name__ == '__main__':
    main()
