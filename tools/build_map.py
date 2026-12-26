"""Cuts Addis Ababa out of the free Protomaps world map (OpenStreetMap data, ODbL) and packs it into map/addis.bin.
Needs: pip install pmtiles mapbox-vector-tile. Run: python3 tools/build_map.py 20261225   (a recent day from maps.protomaps.com/builds)"""
import math,sys,urllib.request,json,gzip,struct,collections as C
from concurrent.futures import ThreadPoolExecutor
from pmtiles.reader import Reader
U=f'https://build.protomaps.com/{sys.argv[1]}.pmtiles'; cache={}
def get(o,l):
    if (o,l) not in cache: cache[(o,l)]=urllib.request.urlopen(urllib.request.Request(U,headers={'Range':f'bytes={o}-{o+l-1}','User-Agent':'addis-bus-extract'}),timeout=60).read()
    return cache[(o,l)]
r=Reader(get); print({k:v for k,v in r.header().items() if 'zoom' in k or 'compression' in k})
def rng(z,b):
    n=2**z; x=lambda l:int((l+180)/360*n); y=lambda a:int((1-math.asinh(math.tan(math.radians(a)))/math.pi)/2*n)
    return [(z,i,j) for i in range(x(b[0]),x(b[2])+1) for j in range(y(b[3]),y(b[1])+1)]
city=(38.64,8.83,38.95,9.11); far=(38.0,8.5,39.6,9.8)
T=[t for z in range(6,12) for t in rng(z,far)]+[t for z in range(12,15) for t in rng(z,city)]
print(len(T))
def one(t):
    for k in range(3):
        try: return t,r.get(*t)
        except Exception as e: err=e
    raise err
with ThreadPoolExecutor(4) as p: D=dict(p.map(one,T))
z=C.Counter()
for t,b in D.items(): z[t[0]]+=len(b or b'')
print(z,sum(z.values()))
import mapbox_vector_tile as m
POI={'hospital','stadium','university','museum','college','zoo','park','attraction','marketplace','library'}
ETH=lambda s:any('\u1200'<=c<='\u137f' for c in s); out={}; sz=C.Counter(); kinds=C.Counter()
def names(p):
    n=p.get('name',''); am=p.get('name:am') or (n if ETH(n) else p.get('name2','') if ETH(p.get('name2','')) else ''); en=p.get('name:en') or ('' if ETH(n) else n)
    q={}
    if en or am: q['en']=en or am; q['am']=am or en
    return q
for (z,x,y),b in D.items():
    if z<8 or not b: continue
    t=m.decode(gzip.decompress(b) if b[:2]==b'\x1f\x8b' else b, default_options={'y_coord_down':True}); L=[]
    for n,l in t.items():
        F=[]
        for f in l['features']:
            p=f['properties']; k=p.get('kind'); q=None
            if n=='water': q={} if f['geometry']['type']!='Point' else None
            elif n=='landuse' and k in('park','forest','wood','grass','nature_reserve','cemetery','golf_course','garden','recreation_ground','military','aerodrome','runway','taxiway','school','hospital','university','stadium','pitch','zoo','farmland') and k!='farmland': q={'k':'air' if k in('aerodrome','runway','taxiway') else 'green' if k in('park','forest','wood','grass','nature_reserve','cemetery','golf_course','garden','recreation_ground','pitch','zoo') else 'site'}
            elif n=='buildings' and z>=14 and k=='building': q={}
            elif n=='roads' and k!='ferry' and not(k=='path' and z<14): q={'k':{'highway':'h','major_road':'a','minor_road':'m','path':'p','rail':'r'}.get(k,'m'),**(names(p) if z>=13 and k!='path' else {})}
            elif n=='places' and p.get('name'): q={'k':'city' if k=='locality' else 'area','r':p.get('sort_key',0) and p.get('population_rank',0) or 0,'z':p.get('min_zoom',0),**names(p)}
            elif n=='pois' and k in POI and p.get('name') and z>=13: q=names(p); 
            kinds[(n,k)]+=1
            if q is not None: F.append({'geometry':f['geometry'],'properties':q})
        if F: L.append({'name':n,'features':F})
    if not L: continue
    e=gzip.compress(m.encode(L,default_options={'y_coord_down':True,'extents':4096}),9,mtime=0); out[f'{z}/{x}/{y}']=e; sz[z]+=len(e)
for r in('0-255','4608-4863','4864-5119','8192-8447'): out['g/'+r]=gzip.compress(urllib.request.urlopen(f'https://protomaps.github.io/basemaps-assets/fonts/Noto%20Sans%20Medium/{r}.pbf').read(),9,mtime=0)
idx={}; o=0; body=b''
for k,v in out.items(): idx[k]=[o,len(v)]; o+=len(v); body+=v
h=json.dumps(idx,separators=(',',':')).encode(); open(__import__('pathlib').Path(__file__).parent.parent/'map'/'addis.bin','wb').write(len(h).to_bytes(4,'little')+h+body)
print(sz,'MB',round((o+len(h))/1e6,2),len(out)); print(kinds.most_common(45))
