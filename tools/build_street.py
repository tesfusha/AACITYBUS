"""Mixes the sound of the street into street.js. python3 tools/build_street.py PATH_TO_MOODIST (github.com/remvze/moodist, public/sounds; CC0 and Pixabay Content License). Needs numpy and ffmpeg.
52 seconds: people talking and passing, traffic, a far church bell and a very quiet tune of our own. The first and last half second are repeated outside the loop, so it has no seam."""
import base64, pathlib, subprocess, sys, numpy as np
R, LONG, FADE, PAD = 32000, 52, 3, .5; src = pathlib.Path(sys.argv[1])/'public/sounds/urban'; OUT = pathlib.Path(__file__).parent.parent/'street.js'
def load(name, start, chain):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(start), '-t', str(LONG+FADE), '-i', str(src/name), '-af', chain, '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).copy(); x = np.pad(x, (0, max(0, (LONG+FADE)*R-len(x))))[:(LONG+FADE)*R]
    f = np.sin(np.linspace(0, np.pi/2, FADE*R)); o = x[:LONG*R].copy(); o[:FADE*R] = o[:FADE*R]*f + x[LONG*R:]*f[::-1]; return o
def level(x, db): return x/np.sqrt((x**2).mean())*10**(db/20)
def ring(parts, t, sec):                      # sine partials with a quick start and a long fade, folded round the loop
    n = int(sec*1.2*R); k = np.arange(n)/R; y = sum(a*np.exp(-k*5.5/s)*np.sin(2*np.pi*f*k) for f, a, s in parts); y[:200] *= np.linspace(0, 1, 200); return int(t*R), y
def lay(events):
    o = np.zeros(LONG*R)
    for i, y in events: np.add.at(o, (i+np.arange(len(y))) % len(o), y)
    return o
bell = lay([ring([(392*r, a, s) for r, a, s in ((.5, 1, 6), (1, .8, 4.6), (1.19, .55, 3.6), (1.5, .35, 3), (2, .5, 2.4), (2.52, .22, 1.7), (3.01, .16, 1.2))], t, 6) for t in (31, 33.6, 36.2, 38.8)])
N = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21]; hz = lambda i: 196*2**(N[i]/12); beat = LONG/96
TUNE = [4,-1,5,3,-1,2,3,-1,-1,2,-1,0,4,-1,5,7,-1,6,5,-1,-1,3,-1,-1,7,-1,6,5,-1,4,5,-1,-1,3,-1,2,3,-1,4,2,-1,1,0,-1,-1,-1,-1,-1]
pluck = lambda f, t, a, s: ring([(f*r, a*k, s/np.sqrt(r)) for r, k in ((1, 1), (2, .42), (3, .2), (4, .08))], t, s); ev = []
for h in (0, 1):
    for i, x in enumerate(TUNE):
        t = (h*48+i)*beat
        if x >= 0: ev.append(pluck(hz(x)*2, t, .75, 1.9))
        if i % 12 == 0: ev.append(pluck(hz([0, 3, 2, 0][i//12])/2, t, .8, 3))
crowd = load('crowd.mp3', 14, 'highpass=f=170,equalizer=f=1500:t=q:w=.8:g=5,lowpass=f=6500,acompressor=threshold=-34dB:ratio=3:attack=20:release=250')
street = load('busy-street.mp3', 0, 'highpass=f=110,lowpass=f=7000,acompressor=threshold=-26dB:ratio=3:attack=10:release=250')
mix = level(crowd, -21) + level(street, -24.5) + bell/abs(bell).max()*.045 + (lambda m: m/abs(m).max()*.024)(lay(ev))
# a free recording of the call to prayer, very quiet and far: --adhan FILE.  Whole phrases, never cut short
if '--adhan' in sys.argv:
    f = sys.argv[sys.argv.index('--adhan')+1]; raw = subprocess.run(['ffmpeg', '-v', 'error', '-t', '24', '-i', f, '-af', 'highpass=f=220,lowpass=f=2600,aecho=.8:.6:180|320:.3|.18,afade=t=in:d=2,afade=t=out:st=20:d=4', '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32); mix[2*R:2*R+len(a)] += level(a, -33)
mix = np.tanh(mix*1.25)/1.25; mix *= .8/abs(mix).max(); p = int(PAD*R); mix = np.concatenate([mix[-p:], mix, mix[:p]]).astype(np.float32)
mp3 = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-b:a', '64k', '-f', 'mp3', '-'], input=mix.tobytes(), capture_output=True, check=True).stdout
if len(sys.argv) > 2 and sys.argv[2][0] != '-': pathlib.Path(sys.argv[2]).write_bytes(mp3)
OUT.write_text('/* The street of the home page: people, traffic, a bell, a tune. Made by tools/build_street.py */\nvar STREET="'+base64.b64encode(mp3).decode()+'";\n'); print('mp3 KB', len(mp3)//1024, 'js KB', OUT.stat().st_size//1024, 'rms', np.sqrt((mix**2).mean()))
