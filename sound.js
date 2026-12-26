/* The sound of the street on the home page, only after a tap on the speaker. street.js holds what is always there (the street far behind, now a church bell, now the call to prayer);
   the buses and the taxi are played live by the phone, in step with the picture. */
(function (root) {
  'use strict';
  const LONG = 104, EDGE = .5, LEVEL = .22, LIVE = .4;
  function noise(c, sec, brown) { const b = c.createBuffer(1, Math.ceil(sec * c.sampleRate), c.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { l = (l + .02 * w) / 1.02; d[i] = l * 3.4; } else d[i] = w; } return b; }
  const gain = (c, v, to) => { const g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const filter = (c, type, f, q, to) => { const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; if (to) x.connect(to); return x; };
  // ---- what is always there: a recording in street.js, fetched and unpacked while the page is idle, so a tap is answered at once
  let ready = null;
  function prepare() {
    return ready = ready || new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'street.js'; e.onload = ok; e.onerror = no; document.head.append(e); }).then(() => {
      const b = atob(root.STREET), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); root.STREET = '';
      const C = root.OfflineAudioContext || root.webkitOfflineAudioContext, x = new C(1, 1, 24000); return new Promise((ok, no) => { const p = x.decodeAudioData(u.buffer, ok, no); if (p && p.catch) p.catch(no); });
    }).catch(e => { ready = null; throw e; });
  }
  // ---- played live: engine and tyres with a swell, the hiss of the doors, two taps on a horn
  let c = null, out = null, live = null, src = null, hush = null, want = false, timer = 0, last = -1, clock = () => null;
  function pass(at, sec, low, vol, from, to, shape) {
    const g = gain(c, 0), pan = c.createStereoPanner ? c.createStereoPanner() : gain(c, 1), n = c.createBufferSource(), o = c.createOscillator(); g.connect(pan); pan.connect(live);
    if (pan.pan) { pan.pan.setValueAtTime(from, at); pan.pan.linearRampToValueAtTime(to, at + sec); }
    n.buffer = hush; n.loop = true; n.connect(filter(c, 'bandpass', low * 9, .7, gain(c, .5, g))); o.type = 'sawtooth'; o.frequency.setValueAtTime(low * shape[0], at); o.frequency.linearRampToValueAtTime(low * shape[1], at + sec); o.connect(filter(c, 'lowpass', low * 11, .6, gain(c, .5, g)));
    const pk = at + sec * shape[2]; g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, pk); g.gain.exponentialRampToValueAtTime(.0001, at + sec); n.start(at); o.start(at); n.stop(at + sec); o.stop(at + sec);
  }
  function hiss(at) { const n = c.createBufferSource(), g = gain(c, 0, live); n.buffer = hush; n.connect(filter(c, 'highpass', 2600, .5, g)); g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(.05, at + .04); g.gain.exponentialRampToValueAtTime(.0001, at + .7); n.start(at); n.stop(at + .8); }
  function horn(at, v = 1) { [0, .24].forEach(d => [430, 540].forEach(f => { const o = c.createOscillator(), g = gain(c, 0); o.type = 'triangle'; o.frequency.value = f; o.connect(g); g.connect(filter(c, 'lowpass', 1700, .5, live)); g.gain.setValueAtTime(0, at + d); g.gain.linearRampToValueAtTime(.11 * v, at + d + .015); g.gain.setValueAtTime(.11 * v, at + d + .12); g.gain.linearRampToValueAtTime(0, at + d + .17); o.start(at + d); o.stop(at + d + .2); })); }
  // seconds into the 34 second loop of the picture
  const LOOP = 34, CUES = [[.1, t => pass(t, 3.6, 52, .34, -.9, .1, [1.5, .75, .55])], [3.5, t => hiss(t)], [6.6, t => horn(t, .35)], [8.9, t => hiss(t)], [9.4, t => pass(t, 3.9, 50, .36, .1, .9, [.8, 1.9, .45])], [11.7, t => pass(t, 6, 74, .2, .9, -.9, [1.25, 1.1, .5])], [14.2, t => horn(t, .8)], [17.1, t => pass(t, 3.6, 56, .34, -.9, .1, [1.5, .75, .55])], [20.5, t => hiss(t)], [24.1, t => horn(t, .3)], [25.9, t => hiss(t)], [26.4, t => pass(t, 3.9, 54, .36, .1, .9, [.8, 1.9, .45])]];
  function tick() { const ms = clock(); if (ms === null || !want) return; const s = (ms / 1000) % LOOP; if (last >= 0 && (s - last + LOOP) % LOOP < 2) CUES.forEach(([at, f]) => { if ((at - last + LOOP) % LOOP < (s - last + LOOP) % LOOP) f(c.currentTime + .03); }); last = s; }
  // on: from a tap only, as browsers ask. show(false) fades it when the street is out of sight
  async function on() {
    if (!c) { c = new (root.AudioContext || root.webkitAudioContext)(); out = gain(c, 0, c.destination); live = gain(c, LIVE, out); hush = noise(c, 2); }
    c.resume(); want = true;
    show(true); clearInterval(timer); timer = setInterval(tick, 200);
    if (!src) { const b = await prepare(); if (!src) { src = c.createBufferSource(); src.buffer = b; src.loop = true; src.loopStart = EDGE; src.loopEnd = EDGE + LONG; src.connect(gain(c, 1, out)); src.start(0, EDGE); } }
  }
  function show(yes) { if (!c || !want && yes) return; if (yes) c.resume(); out.gain.cancelScheduledValues(c.currentTime); out.gain.setTargetAtTime(yes ? LEVEL : 0, c.currentTime, yes ? .12 : .15); if (!yes) setTimeout(() => { if (out.gain.value < .01) c.suspend(); }, 1400); }
  function off() { want = false; clearInterval(timer); last = -1; show(false); }
  root.Sound = { on, off, show, prepare, get playing() { return want; }, set clock(f) { clock = f; }, ok: !!(root.AudioContext || root.webkitAudioContext) && !!(root.OfflineAudioContext || root.webkitOfflineAudioContext) };
})(window);
