"""Turns the OpenStreetMap export into the small file the app uses. Refresh: python3 tools/build_data.py --fetch"""
import json, math, re, sys, pathlib, urllib.request, urllib.parse, collections as C
# Sheger merged with Anbessa into City Bus in 2023 and gave up its own lines, so they stay out. True brings them back
OLD_SHEGER = False
H = pathlib.Path(__file__).parent; OUT = H.parent/'data.js'; RAW = H/'osm.json'
if '--fetch' in sys.argv:
    q = '[out:json][timeout:180];(relation["type"="route"]["route"~"^(bus|light_rail)$"](8.75,38.55,9.25,39.10););out body;node(r);out body;'
    RAW.write_bytes(urllib.request.urlopen('https://overpass.kumi.systems/api/interpreter', urllib.parse.urlencode({'data': q}).encode(), timeout=240).read())
j = json.loads(RAW.read_text()); N = {e['id']: e for e in j['elements'] if e['type'] == 'node'}
import fixes; fixes.apply(j)   # what riders told us
key = lambda s: re.sub(r'\s+', ' ', s).strip().lower()
canon = {}; alias = C.defaultdict(set)
for l in (H/'names.txt').read_text().splitlines():
    if not l.strip() or l[0] == '#': continue
    en, am, *o = [x.strip() for x in l.split('|')]
    for v in [en] + [x.strip() for x in (o[0] if o else '').split(';') if x.strip()]:
        assert canon.get(key(v), (en,))[0] == en, ('named twice', v); canon[key(v)] = (en, am); alias[en].add(v)
def km(a, b):
    x = math.radians(b[1]-a[1])*math.cos(math.radians(9)); y = math.radians(b[0]-a[0]); return 6371*math.hypot(x, y)
rel = [r for r in j['elements'] if r['type'] == 'relation' and r['tags'].get('ref') and (OLD_SHEGER or r['tags'].get('operator:short') != 'SH')]
used = []; seen = set()
for r in rel:
    r['s'] = [m['ref'] for m in r['members'] if m['type'] == 'node' and m['ref'] in N]
    r['s'] = [a for i, a in enumerate(r['s']) if i == 0 or a != r['s'][i-1]]
    for s in r['s']:
        if s not in seen: seen.add(s); used.append(s)
pos = {s: (N[s]['lat'], N[s]['lon']) for s in used}
raw = {s: N[s]['tags'].get('name', '').split('|')[0].strip() for s in used}
ETH = re.compile('[\u1200-\u137f]')
def name(s):
    if key(raw[s]) in canon: return canon[key(raw[s])]
    am = N[s]['tags'].get('name:am', ''); n = raw[s]
    if not n or n == '?' or 'unknown' in n.lower(): n = ''
    return (n, am if ETH.search(am) and len(am) > 2 else '')
# one place = same name, close together
places = []; of = {}
for s in used:
    n = name(s)
    for i, p in enumerate(places):
        if p['en'] == n[0] and n[0] and min(km(pos[s], pos[t]) for t in p['s']) < .75: p['s'].append(s); p['am'] = p['am'] or n[1]; of[s] = i; break
    else: of[s] = len(places); places.append({'en': n[0], 'am': n[1], 's': [s]})
lines = C.OrderedDict(); at = C.defaultdict(set)
for r in sorted(rel, key=lambda r: r['tags']['ref']):
    ref = r['tags']['ref']; rail = r['tags']['route'] == 'light_rail'
    op = 'R' if rail else 'S' if r['tags'].get('operator:short') == 'SH' else 'A'
    lines.setdefault((op, ref), []).append(r['s'])
    for s in r['s']: at[of[s]].add((op, ref))
cen = [(sum(pos[s][0] for s in p['s'])/len(p['s']), sum(pos[s][1] for s in p['s'])/len(p['s'])) for p in places]
big = [i for i, p in enumerate(places) if p['am'] and len(at[i]) >= 5]
count = C.Counter(p['en'] for p in places)
for i, p in enumerate(places):
    p['near'] = -1
    if count[p['en']] > 1 or not p['en'] or (not p['am'] and len(at[i]) < 3):
        c = min((b for b in big if b != i and places[b]['en'] != p['en']), key=lambda b: km(cen[i], cen[b])); p['near'] = c
idx = {s: k for k, s in enumerate(used)}
nice = lambda ref: re.sub(r'^(AB|SH)0*', '', ref)
data = {'date': j['osm3s']['timestamp_osm_base'][:10],
 'places': [[p['en'], p['am'], p['near'], len(at[i]), sorted(({raw[s] for s in p['s']} | alias.get(p['en'], set())) - {p['en'], ''}), p['s'][0]] for i, p in enumerate(places)],
 'stops': [[round(pos[s][0], 5), round(pos[s][1], 5), of[s]] for s in used],
 'lines': [[nice(ref), op, [[idx[s] for s in d] for d in dirs]] for (op, ref), dirs in lines.items()]}
OUT.write_text('var BUS='+json.dumps(data, ensure_ascii=False, separators=(',', ':'))+';\nif(typeof module!=="undefined")module.exports=BUS;\n')
print(data['date'], 'lines', len(data['lines']), 'stops', len(used), 'places', len(places), 'with Amharic', sum(bool(p['am']) for p in places), 'unnamed', sum(not p['en'] for p in places), 'KB', OUT.stat().st_size//1024)
cov = sum(1 for s in used if places[of[s]]['am']); print('stops with an Amharic name', cov, 'of', len(used))
miss = sorted(((len(at[i]), p['en']) for i, p in enumerate(places) if not p['am']), reverse=True); print(miss[:90])
print([ (l[0],l[1]) for l in data['lines'] if l[1]!='A'][:80])
