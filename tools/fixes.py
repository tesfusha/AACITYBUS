"""Corrections from people who ride the lines, kept through every refresh of the map data."""
import math
# (relation, name of the stop, where it really stops): the nearest stop another line already has there is used
MOVED = [
    (16804051, 'Mexico', (9.00978, 38.7462)),   # 78 Megenagna - Jemo 2 stops just past Mexico Square, where 6, 54 and 104 stop (Tesfu, 27 December 2026)
]
def apply(osm):
    N = {e['id']: e for e in osm['elements'] if e['type'] == 'node'}
    for rel, name, (la, lo) in MOVED:
        r = next(e for e in osm['elements'] if e['type'] == 'relation' and e['id'] == rel)
        new = min(N.values(), key=lambda n: math.hypot(n['lat'] - la, n['lon'] - lo)); assert math.hypot(new['lat'] - la, new['lon'] - lo) < 1e-4
        old = [m for m in r['members'] if m['type'] == 'node' and m['ref'] in N and name in N[m['ref']].get('tags', {}).get('name', '')]; assert len(old) == 1, (rel, name, len(old))
        old[0]['ref'] = new['id']
