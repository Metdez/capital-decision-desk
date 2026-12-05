from external import latest, metres, street_prefix

assert street_prefix('165 Webster St East Boston, MA 02128') == '165 Webster'
assert street_prefix('35-37 Gove St') == '35 Gove'
assert street_prefix("100A O'Brien Hwy") == "100 O'Brien"
assert street_prefix('Columbus Ave') is None
assert 90 < metres(42.3655, -71.0349, 42.3664, -71.0349) < 110  # ~100 m north
rows = [{'org_code': 'a', 'sy': '2025', 'p': 'x'}, {'org_code': 'a', 'sy': '2026', 'p': 'y'}, {'org_code': 'a', 'sy': '2027', 'p': 'x'}]
assert latest(rows, p='x')['a']['sy'] == '2027' and latest(rows, p='y')['a']['sy'] == '2026'
print('ok')
