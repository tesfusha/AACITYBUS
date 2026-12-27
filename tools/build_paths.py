"""Cuts every line's real streets into pieces, one for each stop to the next. Writes paths.js. Run after build_data.py; --fetch gets new streets."""
import json, math, pathlib, sys, urllib.request, urllib.parse, collections as C
H = pathlib.Path(__file__).parent; RAW = H/'ways.json'
if '--fetch' in sys.argv:
    q = '[out:json][timeout:240];relation["type"="route"]["route"~"^(bus|light_rail)$"](8.75,38.55,9.25,39.10);way(r);out body geom qt;'
    RAW.write_bytes(urllib.request.urlopen('https://overpass.kumi.systems/api/interpreter', urllib.parse.urlencode({'data': q}).encode(), timeout=280).read())
osm = json.loads((H/'osm.json').read_text()); sys.path.insert(0, str(H)); import fixes; fixes.apply(osm); N = {e['id']: (e['lat'], e['lon']) for e in osm['elements'] if e['type'] == 'node'}
W = {w['id']: [(p['lat'], p['lon']) for p in w['geometry']] for w in json.loads(RAW.read_text())['elements'] if w['type'] == 'way'}
K = math.cos(math.radians(9))*111320
xy = lambda p: (p[1]*K, p[0]*111320)
dist = lambda a, b: math.hypot(*(u-v for u, v in zip(xy(a), xy(b))))
def chain(ids):
    """ways end to end; a jump of more than 120 m starts a new run"""
    runs = []; ways = [W[i] for i in ids if i in W]
    for k, w in enumerate(ways):
        if not runs or min(dist(runs[-1][-1], w[0]), dist(runs[-1][-1], w[-1])) > 120:
            nxt = ways[k+1] if k+1 < len(ways) else None
            if nxt and min(dist(w[0], nxt[0]), dist(w[0], nxt[-1])) < min(dist(w[-1], nxt[0]), dist(w[-1], nxt[-1])): w = w[::-1]
            runs.append(list(w)); continue
        end = runs[-1][-1]
        if w[0] == w[-1] or (len(w) > 3 and dist(w[0], w[-1]) < 1):       # a roundabout: go round as far as the next way
            i = min(range(len(w)), key=lambda j: dist(w[j], end)); ring = w[i:-1] + w[:i+1]; nxt = ways[k+1] if k+1 < len(ways) else None
            if nxt: ring = ring[:min(range(len(ring)), key=lambda j: min(dist(ring[j], nxt[0]), dist(ring[j], nxt[-1])))+1]
            runs[-1] += ring; continue
        if dist(end, w[-1]) < dist(end, w[0]): w = w[::-1]
        runs[-1] += w[1:] if dist(end, w[0]) < 1 else w
    return runs
def spots(run, p):
    """where a stop touches the run: every local closest point within 150 m"""
    px, py = xy(p); out = []; s = 0; pts = [xy(q) for q in run]; prev = None
    for i in range(len(pts)-1):
        (ax, ay), (bx, by) = pts[i], pts[i+1]; L = math.hypot(bx-ax, by-ay)
        u = 0 if L == 0 else max(0, min(1, ((px-ax)*(bx-ax)+(py-ay)*(by-ay))/L/L)); d = math.hypot(ax+u*(bx-ax)-px, ay+u*(by-ay)-py)
        if d < 150:
            if out and s+u*L - out[-1][0] < 60: 
                if d < out[-1][1]: out[-1] = (s+u*L, d, i, u)
            else: out.append((s+u*L, d, i, u))
        s += L
    return out
def at(run, i, u): a, b = run[i], run[i+1]; return (a[0]+u*(b[0]-a[0]), a[1]+u*(b[1]-a[1]))
def thin(p, tol=5):
    if len(p) < 3: return p
    a, b = xy(p[0]), xy(p[-1]); L = math.hypot(b[0]-a[0], b[1]-a[1]); best, k = -1, 0
    for i in range(1, len(p)-1):
        q = xy(p[i]); d = abs((b[0]-a[0])*(a[1]-q[1])-(a[0]-q[0])*(b[1]-a[1]))/L if L else math.hypot(q[0]-a[0], q[1]-a[1])
        if d > best: best, k = d, i
    return [p[0], p[-1]] if best < tol else thin(p[:k+1], tol)[:-1]+thin(p[k:], tol)
def enc(pts):
    o = ''; la = lo = 0
    for p in pts:
        a, b = round(p[0]*1e5), round(p[1]*1e5)
        for v in (a-la, b-lo):
            v = ~(v << 1) if v < 0 else v << 1
            while v >= 32: o += chr((32 | (v & 31))+63); v >>= 5
            o += chr(v+63)
        la, lo = a, b
    return o
src = (H.parent/'data.js').read_text(); data = json.loads(src[src.index('{'):src.index(';\nif')])
OLD_SHEGER = '\nOLD_SHEGER = True' in (H/'build_data.py').read_text()   # the same lines as data.js, or the pieces land on other stops
S = data['stops']; rel = [r for r in osm['elements'] if r['type'] == 'relation' and r['tags'].get('ref') and (OLD_SHEGER or r['tags'].get('operator:short') != 'SH')]
key = {}                                        # stop number in data.js, by OSM id (same order as build_data.py)
for r in rel:
    s = [m['ref'] for m in r['members'] if m['type'] == 'node' and m['ref'] in N]
    for x in [a for i, a in enumerate(s) if i == 0 or a != s[i-1]]: key.setdefault(x, len(key))
piece = C.defaultdict(list); total = good = 0
for r in rel:
    stops = [m['ref'] for m in r['members'] if m['type'] == 'node' and m['ref'] in N]; stops = [a for i, a in enumerate(stops) if i == 0 or a != stops[i-1]]
    total += len(stops)-1
    for run in chain([m['ref'] for m in r['members'] if m['type'] == 'way']):
        if len(run) < 2: continue
        best = []                               # the stops in order along the run, with the least total distance from it
        for k, s in enumerate(stops):
            row = []
            for c in spots(run, N[s]):
                b = min(((q[0], j) for j, q in enumerate(best[-1]) if q[1][0] < c[0]), default=(1e9, -1)) if best else (0, -1)
                fresh = k*300                   # may also start here, if the run begins later than the first stop
                row.append((b[0]+c[1], c, b[1]) if b[0]+c[1] <= fresh+c[1] and b[1] >= 0 else (fresh+c[1], c, -1))
            best.append(row)
        ends = [(q[0]+(len(stops)-1-k)*300, k, j) for k, row in enumerate(best) for j, q in enumerate(row)]
        if not ends: continue
        _, k, j = min(ends)
        while j >= 0 and k > 0:
            q = best[k][j]
            if q[2] < 0: break
            p = best[k-1][q[2]]; a, b = p[1], q[1]
            geo = [at(run, a[2], a[3])]+run[a[2]+1:b[2]+1]+[at(run, b[2], b[3])]; air = dist(N[stops[k-1]], N[stops[k]])
            if b[0]-a[0] < air*3.5+400: piece[(key[stops[k-1]], key[stops[k]])].append((b[0]-a[0], geo))
            j = q[2]; k -= 1
out = {}
for (a, b), g in piece.items():
    g.sort(key=lambda x: x[0]); out[f'{a}_{b}'] = enc(thin(g[len(g)//2][1]))
pairs = {(key[a], key[b]) for r in rel for s in [[m['ref'] for m in r['members'] if m['type'] == 'node' and m['ref'] in N]] for a, b in zip(s, s[1:]) if a != b}
(H.parent/'paths.js').write_text('var PATHS='+json.dumps(out, separators=(',', ':'))+';\nif(typeof module!=="undefined")module.exports=PATHS;\n')
print('stop pairs', len(pairs), 'with a street', len(pairs & set(piece)), 'KB', (H.parent/'paths.js').stat().st_size//1024)
