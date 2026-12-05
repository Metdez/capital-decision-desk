"""Extract cited findings from the FCA and minutes PDFs with Grok; write data/evidence.sql.

Run from build/:  set -a; source ../.env; set +a; python3 extract/extract.py
Raw model responses are cached in extract/out/<doc_id>.json, so reruns cost nothing.
--cached-only: no API calls; docs without a cached response contribute no items (local dry run).
"""
import csv, datetime, glob, hashlib, json, os, re, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor

import pypdf

BUILD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOCS = os.path.join(BUILD, 'public', 'docs')
OUT = os.path.join(BUILD, 'extract', 'out')
# in-repo copy so CI / cloud agents can run without the parent folder
SCHOOLS = os.path.join(BUILD, 'inputs', 'schools')
MODEL = 'xai/grok-4.7'
CACHED_ONLY = '--cached-only' in sys.argv

SYSTEMS = ['Roof', 'Exterior walls & masonry', 'Windows & exterior doors', 'Boiler / heating plant',
           'Heating distribution (piping, radiators)', 'Ventilation / air handling', 'Cooling',
           'Controls / building automation', 'Electrical service & distribution', 'Lighting',
           'Fire alarm & life safety', 'Fire sprinklers', 'Toilets & plumbing fixtures', 'Plumbing distribution',
           'Elevator / vertical access', 'Accessibility (entrances, toilets, routes)', 'Secure entry',
           'Site paving, play areas & drainage']
WORD_TO_CONDITION = {'good': 2, 'fair': 3, 'poor': 4, 'failed': 5}  # consultant B; "Good" is lossy (may be 1)

RULE_DOCS = [  # (doc_id, kind, file, title)
    ('reg-963cmr2', 'regulation', 'PUBLIC_963_cmr_2_msba_regulations.pdf', '963 CMR 2.00: MSBA regulations'),
    ('guide-soi', 'guide', 'PUBLIC_msba_statement_of_interest_user_guide.pdf', 'MSBA Statement of Interest user guide'),
    ('guide-roundtable', 'guide', 'PUBLIC_msba_soi_process_roundtable_2025-01.pdf', 'MSBA SOI process roundtable (Jan 2025)'),
    ('guide-module3', 'guide', 'PUBLIC_msba_module3_feasibility.pdf', 'MSBA Module 3: Feasibility Study'),
]

FCA_PROMPT = """You extract a Facility Condition Assessment (FCA) PDF into JSON.
The text of each page is given between === PAGE n === markers.
Return one item per row of the "System conditions" table (18 rows; a row may continue on the next page).
- system: the row's system name, exactly one of the allowed values.
- page: the page number where that row's text is.
- quote: the row's text copied EXACTLY from that page (system name through the last cell of the row), character for character. Line breaks may be replaced by single spaces. Never paraphrase, never fix typos.
- install_year: the "Installed / replaced" year as printed (1998.0 -> 1998); null if the report gives no year or says "Not present". Never compute it from age.
- rating_raw: the printed rating cell as written ("4", "Poor", "72%", "Not present"); null if none.
- life_remaining_pct: the printed "Life remaining" percent as a number (72% -> 72); null if not printed.
- deficiency: the observed deficiency / notes / comment text; null if empty or "No significant issues observed.".
- repair_cost_usd: the row's printed repair cost in dollars; null if not printed.
- priority: the printed priority word(s) (e.g. "Plan (3-5 yrs)"); null if not printed."""

MINUTES_PROMPT = """You extract School Committee facilities subcommittee minutes into JSON.
The text of each page is given between === PAGE n === markers.
Return one item per substantive point in the staff report, public comment and votes sections:
- kind: "concern" (a problem reported by staff or the public), "request" (someone asks for a specific action, program, or funding), or "decision" (a vote or formal decision).
- If one paragraph names two schools, return one item per school, each quoting only the sentence about that school.
- Skip the boilerplate "Staff summarized open work orders and the capital maintenance budget" line and attendance/adjournment.
- page: the page number. quote: the supporting sentence(s) copied EXACTLY from the page, character for character (line breaks may become single spaces). Never paraphrase.
- school_name: the school name exactly as written in the text, or null if no school is named.
- address: the street address exactly as written, or null.
- system: the building system involved, one of: """ + '; '.join(SYSTEMS) + """; or null.
- summary: one plain sentence saying what was said, attributed to the speaker (e.g. "Parents reported ..."). Do not add facts not in the quote."""


def nullable(t):
    return {'type': [t, 'null']}


FCA_SCHEMA = {'type': 'object', 'additionalProperties': False, 'required': ['items'], 'properties': {'items': {
    'type': 'array', 'items': {'type': 'object', 'additionalProperties': False,
    'required': ['system', 'page', 'quote', 'install_year', 'rating_raw', 'life_remaining_pct', 'deficiency',
                 'repair_cost_usd', 'priority'],
    'properties': {'system': {'type': 'string', 'enum': SYSTEMS}, 'page': {'type': 'integer'}, 'quote': {'type': 'string'},
                   'install_year': nullable('integer'), 'rating_raw': nullable('string'),
                   'life_remaining_pct': nullable('number'), 'deficiency': nullable('string'),
                   'repair_cost_usd': nullable('number'), 'priority': nullable('string')}}}}}

MINUTES_SCHEMA = {'type': 'object', 'additionalProperties': False, 'required': ['items'], 'properties': {'items': {
    'type': 'array', 'items': {'type': 'object', 'additionalProperties': False,
    'required': ['kind', 'page', 'quote', 'school_name', 'address', 'system', 'summary'],
    'properties': {'kind': {'type': 'string', 'enum': ['concern', 'request', 'decision']}, 'page': {'type': 'integer'},
                   'quote': {'type': 'string'}, 'school_name': nullable('string'), 'address': nullable('string'),
                   'system': nullable('string'), 'summary': {'type': 'string'}}}}}}

PROMPT_HASH = hashlib.sha256(json.dumps([FCA_PROMPT, FCA_SCHEMA, MINUTES_PROMPT, MINUTES_SCHEMA]).encode()).hexdigest()


def norm(s):
    """Collapse whitespace (and the PDF's \\x7f bullet glyph) so line wraps don't break quote matching."""
    s = s.replace('\x7f', ' ').replace('“', '"').replace('”', '"').replace('‘', "'").replace('’', "'")
    return ' '.join(s.split())


def validate(item, pages, must_contain=()):
    """Return None if item's quote is a substring of its page, else an error message for the retry prompt."""
    page, quote = item.get('page'), norm(item.get('quote') or '')
    if not isinstance(page, int) or not 1 <= page <= len(pages):
        return 'page %r is out of range 1..%d' % (page, len(pages))
    if len(quote) < 8:
        return 'quote is empty or too short'
    if quote not in norm(pages[page - 1]):
        return 'quote %r is not an exact substring of page %d' % (quote[:120], page)
    for v in must_contain:
        if v is not None and str(v) not in quote:
            return 'value %r is not printed in the quote %r' % (v, quote[:120])
    return None


def page_texts(path):
    return [p.extract_text() or '' for p in pypdf.PdfReader(path).pages]


def chat(messages, schema):
    url = 'https://api.cloudflare.com/client/v4/accounts/%s/ai/v1/chat/completions' % os.environ['CLOUDFLARE_ACCOUNT_ID']
    body = {'model': MODEL, 'messages': messages, 'temperature': 0,
            'response_format': {'type': 'json_schema', 'json_schema': {'name': 'extract', 'strict': True, 'schema': schema}}}
    req = urllib.request.Request(url, json.dumps(body).encode(), {
        'Authorization': 'Bearer ' + os.environ['CLOUDFLARE_API_TOKEN'], 'Content-Type': 'application/json'})
    for attempt in range(3):
        try:
            return json.load(urllib.request.urlopen(req, timeout=300))
        except Exception as e:  # network / 5xx: retry twice, then give up on this doc
            if attempt == 2:
                raise
            print('  retrying %s after %s' % (messages[0]['content'][:20], e), file=sys.stderr)


def content(raw):
    return json.loads(raw['choices'][0]['message']['content'])['items']


def extract(doc_id, pages, prompt, schema, checks):
    """Grok call (cached) + quote validation + one retry for failures. Returns (valid_items, dropped_count)."""
    cache_path = os.path.join(OUT, doc_id + '.json')
    cache = json.load(open(cache_path)) if os.path.exists(cache_path) else {}
    user = '\n\n'.join('=== PAGE %d ===\n%s' % (i + 1, t) for i, t in enumerate(pages))
    messages = [{'role': 'system', 'content': prompt}, {'role': 'user', 'content': user}]
    if 'first' not in cache:
        if CACHED_ONLY:
            return [], 0
        cache['first'] = chat(messages, schema)
        json.dump(cache, open(cache_path, 'w'), indent=1)
    items = content(cache['first'])
    good, bad = [], []
    for it in items:
        err = validate(it, pages, checks(it))
        (bad.append((it, err)) if err else good.append(it))
    if not bad:
        return good, 0
    if 'retry' not in cache and CACHED_ONLY:
        return good, len(bad)
    if 'retry' not in cache:
        fix = 'These items failed validation:\n' + '\n'.join('- %s: %s' % (json.dumps(it)[:300], err) for it, err in bad)
        fix += '\nReturn corrected versions of ONLY these items. Copy each quote exactly from the page text.'
        messages += [{'role': 'assistant', 'content': cache['first']['choices'][0]['message']['content']},
                     {'role': 'user', 'content': fix}]
        cache['retry'] = chat(messages, schema)
        json.dump(cache, open(cache_path, 'w'), indent=1)
    retried = [it for it in content(cache['retry']) if not validate(it, pages, checks(it))]
    return good + retried, max(0, len(bad) - len(retried))


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def load_buildings():
    rows = list(csv.DictReader(open(os.path.join(SCHOOLS, 'DERIVED_school_buildings.csv'))))
    return [(r['BUILDING_ID'], r['SCHOOL_NAME_BUILDBPS'].rstrip('*').strip(), r['ADDRESS']) for r in rows]


def resolve(buildings, name, address):
    """Address first, then an exact school name; NULL when a name fragment matches several buildings."""
    if address:
        street = norm(address).lower().split(',')[0]
        hits = {b for b, _, a in buildings if norm(a).lower().startswith(street)}
        if len(hits) == 1:
            return hits.pop()
    if name:
        n = norm(name).lower()
        hits = {b for b, bn, _ in buildings if bn.lower() == n}
        if len(hits) == 1:
            return hits.pop()
        hits = {b for b, bn, _ in buildings if n in bn.lower()}
        if len(hits) == 1:
            return hits.pop()
    return None


def segment(page_text, quote):
    """The bullet paragraph containing quote: the key for spotting verbatim repeats across meetings."""
    for seg in re.split(r'\x7f|\n\d\. ', page_text):
        if quote in norm(seg):
            return norm(seg)
    return quote


def fca_condition(letter, raw):
    raw = (raw or '').strip()
    if letter == 'A' and raw[:1].isdigit():
        return int(raw[:1])
    if letter == 'B':
        return WORD_TO_CONDITION.get(raw.lower())
    return None  # consultant C rates % life left; no invented 1-5 mapping


def main():
    os.makedirs(OUT, exist_ok=True)
    buildings = load_buildings()
    run_id = 'xr-' + datetime.datetime.utcnow().strftime('%Y%m%dT%H%M%SZ')
    documents, evidence, findings = [], [], []
    dropped = {}

    fca_files = sorted(glob.glob(os.path.join(DOCS, 'BPS-*_consultant_*.pdf')))
    min_files = sorted(glob.glob(os.path.join(DOCS, 'facilities_subcommittee_*.pdf')))
    texts = {f: page_texts(f) for f in fca_files + min_files}

    def fca_job(f):
        doc_id = 'fca-' + os.path.basename(f).split('_')[0]
        return extract(doc_id, texts[f], FCA_PROMPT, FCA_SCHEMA, lambda it: [it.get('install_year')])

    def min_job(f):
        doc_id = 'minutes-' + re.search(r'(\d{4}-\d{2}-\d{2})', f).group(1)
        return extract(doc_id, texts[f], MINUTES_PROMPT, MINUTES_SCHEMA, lambda it: [])

    with ThreadPoolExecutor(6) as pool:
        fca_res = dict(zip(fca_files, pool.map(fca_job, fca_files)))
        min_res = dict(zip(min_files, pool.map(min_job, min_files)))

    for f in fca_files:
        name = os.path.basename(f)
        bid, _, letter, date = name[:-4].split('_')
        doc_id = 'fca-' + bid
        pages = texts[f]
        school = re.search(r'Facility Condition Assessment: (.+)', pages[0])
        documents.append((doc_id, 'fca', 'FCA: %s (consultant %s)' % (school.group(1).strip() if school else bid, letter),
                          '/docs/' + name, bid, date, 'SIMULATED', len(pages)))
        items, dropped[doc_id] = fca_res[f]
        seen = set()
        for it in items:
            if it['system'] in seen:
                continue
            seen.add(it['system'])
            ev = 'ev-%s-%s' % (doc_id, slug(it['system']))
            evidence.append((ev, doc_id, it['page'], norm(it['quote'])))
            cond = fca_condition(letter, it['rating_raw'])
            bits = ['rated %s' % it['rating_raw'] if it['rating_raw'] else None,
                    'installed %d' % it['install_year'] if it['install_year'] else None,
                    '%g%% life remaining' % it['life_remaining_pct'] if it['life_remaining_pct'] is not None else None]
            summary = '%s (consultant %s FCA): %s.' % (it['system'], letter, ', '.join(b for b in bits if b) or 'no rating printed')
            if it['deficiency']:
                summary += ' ' + it['deficiency'].rstrip('.') + '.'
            findings.append(('f-%s-%s' % (doc_id, slug(it['system'])), bid, doc_id, 'fca_system', it['system'],
                             it['install_year'], cond, it['rating_raw'], it['life_remaining_pct'], it['deficiency'],
                             it['repair_cost_usd'], it['priority'], summary, ev, 'SIMULATED', run_id))
        missing = set(SYSTEMS) - seen
        if missing:
            print('  %s: missing systems %s' % (doc_id, sorted(missing)), file=sys.stderr)

    first_seen = {}  # (kind, building, paragraph) -> finding index, so a copied paragraph counts once
    repeats = {}
    for f in min_files:
        name = os.path.basename(f)
        date = re.search(r'(\d{4}-\d{2}-\d{2})', name).group(1)
        doc_id = 'minutes-' + date
        pages = texts[f]
        documents.append((doc_id, 'minutes', 'Facilities subcommittee minutes, %s' % date, '/docs/' + name,
                          None, date, 'SIMULATED', len(pages)))
        items, dropped[doc_id] = min_res[f]
        for n, it in enumerate(items, 1):
            ev = 'ev-%s-%d' % (doc_id, n)
            quote = norm(it['quote'])
            evidence.append((ev, doc_id, it['page'], quote))
            bid = resolve(buildings, it['school_name'], it['address'])
            kind = 'minutes_' + it['kind']
            key = (kind, bid, segment(pages[it['page'] - 1], quote))
            if kind != 'minutes_decision' and key in first_seen:
                repeats.setdefault(key, []).append(date)
                continue
            first_seen[key] = len(findings)
            system = it['system'] if it['system'] in SYSTEMS else None
            findings.append(['f-%s-%d' % (doc_id, n), bid, doc_id, kind, system, None, None, None, None, None, None,
                             None, it['summary'].strip(), ev, 'SIMULATED', run_id])
    for key, dates in repeats.items():
        row = findings[first_seen[key]]
        row[12] += ' Same wording recorded verbatim again on %s; counted as one item.' % ', '.join(dates)

    for doc_id, kind, file, title in RULE_DOCS:
        documents.append((doc_id, kind, title, '/docs/' + file, None, None, 'PUBLIC',
                          len(pypdf.PdfReader(os.path.join(DOCS, file)).pages)))

    total_dropped = sum(dropped.values())
    notes = 'pypdf page text -> Grok JSON schema -> quote must be a whitespace-normalized substring of its page; ' \
            'one retry, then dropped. dropped_quotes=%d %s; minutes verbatim repeats collapsed=%d' % (
                total_dropped, json.dumps({k: v for k, v in dropped.items() if v}),
                sum(len(v) for v in repeats.values()))
    runs = [(run_id, MODEL, PROMPT_HASH, datetime.datetime.utcnow().isoformat() + 'Z',
             len(fca_files) + len(min_files), notes)]
    write_sql(documents, evidence, runs, findings)
    print('docs=%d evidence=%d findings=%d dropped_quotes=%d repeats=%d' % (
        len(documents), len(evidence), len(findings), total_dropped, sum(len(v) for v in repeats.values())))


def sql(v):
    if v is None:
        return 'NULL'
    if isinstance(v, (int, float)):
        return repr(v)
    return "'" + str(v).replace("'", "''") + "'"


def write_sql(documents, evidence, runs, findings):
    tables = [('document', '(doc_id, kind, title, url, building_id, doc_date, provenance, pages)', documents),
              ('evidence', '(evidence_id, doc_id, page, quote)', evidence),
              ('extraction_run', '(run_id, model, prompt_hash, started_at, doc_count, notes)', runs),
              ('finding', '(finding_id, building_id, doc_id, kind, system, install_year, condition, rating_raw, '
                          'life_remaining_pct, deficiency, repair_cost_usd, priority, summary, evidence_id, provenance, '
                          'extraction_run_id)', findings)]
    lines = ['DELETE FROM finding;', 'DELETE FROM evidence;', 'DELETE FROM extraction_run;', 'DELETE FROM document;']
    for table, cols, rows in tables:
        for i in range(0, len(rows), 50):
            lines.append('INSERT INTO %s %s VALUES\n%s;' % (table, cols, ',\n'.join(
                '(' + ', '.join(sql(v) for v in r) + ')' for r in rows[i:i + 50])))
    open(os.path.join(BUILD, 'data', 'evidence.sql'), 'w').write('\n'.join(lines) + '\n')


if __name__ == '__main__':
    main()
