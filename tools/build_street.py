"""Mixes the sound of the street into street.js. Needs numpy and ffmpeg.
python3 tools/build_street.py MOODIST ADHAN [OUT.mp3]
MOODIST: github.com/remvze/moodist, for public/sounds/urban (CC0 and Pixabay Content License). ADHAN: "Call to Prayer - Marrakech" by brightonmatt2, Freesound, CC0 (sounds/adhan-marrakech.mp3 in github.com/othmanben01/mawaqit-salat).
104 seconds: the street far behind; first a church bell, later the call to prayer, never together and never cut inside a phrase; a hardly heard tune of our own. Half a second is repeated at each end, so the loop has no seam."""
import base64, pathlib, subprocess, sys, numpy as np
R, LONG, HALF, FADE, PAD = 24000, 104, 52, 3, .5; src = pathlib.Path(sys.argv[1])/'public/sounds/urban'; OUT = pathlib.Path(__file__).parent.parent/'street.js'
def read(f, chain, start=0, sec=None):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(start)] + (['-t', str(sec)] if sec else []) + ['-i', str(f), '-af', chain, '-ac', '1', '-ar', str(R), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)
def load(name, start, chain, sec=LONG):      # a piece whose end runs into its own beginning
    x = read(src/name, chain, start, sec+FADE); x = np.pad(x, (0, max(0, (sec+FADE)*R-len(x))))[:(sec+FADE)*R]
    f = np.sin(np.linspace(0, np.pi/2, FADE*R)); o = x[:sec*R].copy(); o[:FADE*R] = o[:FADE*R]*f + x[sec*R:]*f[::-1]; return o
def far(x, sec, wet):                         # the air between: a fading echo
    n = int(sec*R); h = np.random.default_rng(3).standard_normal(n)*np.exp(-np.arange(n)/R*5/sec); h /= np.sqrt((h**2).sum()); m = 1 << (len(x)+n).bit_length()
    return np.pad(x, (0, n))*(1-wet) + np.fft.irfft(np.fft.rfft(x, m)*np.fft.rfft(h, m), m)[:len(x)+n]*wet
def level(x, db): return x/np.sqrt((x**2).mean())*10**(db/20)
def ring(parts, t, sec):                      # sine partials with a quick start and a long fade, folded round the loop
    n = int(sec*1.2*R); k = np.arange(n)/R; y = sum(a*np.exp(-k*5.5/s)*np.sin(2*np.pi*f*k) for f, a, s in parts); y[:200] *= np.linspace(0, 1, 200); return int(t*R), y
def lay(events):
    o = np.zeros(LONG*R)
    for i, y in events: np.add.at(o, (i+np.arange(len(y))) % len(o), y)
    return o
PART = ((.5, .4, 6), (1, 1, 4.6), (1.19, .55, 3.6), (1.5, .35, 3), (2, .5, 2.4), (2.52, .22, 1.7), (3.01, .16, 1.2))
strokes = lay([ring([(392*r, a, s) for r, a, s in PART], 3+i*3.3, 6) for i in range(7)] + [ring([(523*r, a*.5, s*.8) for r, a, s in PART], 4.6+i*3.3, 5) for i in range(6)])
N = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21]; hz = lambda i: 196*2**(N[i]/12); beat = HALF/96
TUNE = [4,-1,5,3,-1,2,3,-1,-1,2,-1,0,4,-1,5,7,-1,6,5,-1,-1,3,-1,-1,7,-1,6,5,-1,4,5,-1,-1,3,-1,2,3,-1,4,2,-1,1,0,-1,-1,-1,-1,-1]
pluck = lambda f, t, a, s: ring([(f*r, a*k, s/np.sqrt(r)) for r, k in ((1, 1), (2, .42), (3, .2), (4, .08))], t, s); ev = []
for h in (0, 1, 2, 3):
    for i, x in enumerate(TUNE):
        t = (h*48+i)*beat
        if x >= 0: ev.append(pluck(hz(x)*2, t, .75, 1.9))
        if i % 12 == 0: ev.append(pluck(hz([0, 3, 2, 0][i//12])/2, t, .8, 3))
crowd = np.tile(load('crowd.mp3', 14, 'highpass=f=170,lowpass=f=5000,acompressor=threshold=-34dB:ratio=3:attack=20:release=250', HALF), 2)
street = load('busy-street.mp3', 0, 'highpass=f=110,lowpass=f=6000,acompressor=threshold=-26dB:ratio=3:attack=10:release=250')
def loud(x): e = x[np.abs(x) > np.abs(x).max()*.08]; return x/np.sqrt((e**2).mean())
mix = level(crowd, -31) + level(street, -32); tune = lay(ev); mix += tune/abs(tune).max()*.02
b_ = far(strokes, 2.6, .45)[:len(mix)]; mix += loud(b_)*10**(-20/20)
a_ = read(sys.argv[2], 'highpass=f=240,lowpass=f=3400,afade=t=in:d=0.4,afade=t=out:st=35.6:d=1.2', 11.3, 36.8); a_ = far(a_, 2.2, .35); at = 30*R; mix[at:at+len(a_)] += loud(a_)*10**(-16/20)
print('street', np.sqrt((mix[72*R:100*R]**2).mean()), 'bell', np.sqrt((mix[3*R:25*R]**2).mean()), 'adhan', np.sqrt((mix[30*R:66*R]**2).mean()), 'peak', abs(mix).max())
p = int(PAD*R); mix = np.concatenate([mix[-p:], mix, mix[:p]]).astype(np.float32)
mp3 = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(R), '-ac', '1', '-i', '-', '-b:a', '40k', '-f', 'mp3', '-'], input=mix.tobytes(), capture_output=True, check=True).stdout
if len(sys.argv) > 3: pathlib.Path(sys.argv[3]).write_bytes(mp3)
OUT.write_text('/* The street of the home page: the street, a church bell, the call to prayer (CC0, brightonmatt2). Made by tools/build_street.py */\nvar STREET="'+base64.b64encode(mp3).decode()+'";\n'); print('mp3 KB', len(mp3)//1024, 'js KB', OUT.stat().st_size//1024)
