/* The sound of the street on the home page. Made by the phone itself when the speaker is tapped, no sound files.
   A 52 second loop holds what is always there (far traffic, voices, a church bell, a slow tune); buses and the taxi are played live, in step with the picture. */
(function (root) {
  'use strict';
  const LONG = 52, TAIL = 5, LEVEL = .5;
  let seed = 11; const rnd = (a = 1, b = 0) => { seed = (seed * 16807) % 2147483647; return b + (seed / 2147483647) * (a - b); };
  function noise(c, sec, brown) { const b = c.createBuffer(1, Math.ceil(sec * c.sampleRate), c.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { l = (l + .02 * w) / 1.02; d[i] = l * 3.4; } else d[i] = w; } return b; }
  const gain = (c, v, to) => { const g = c.createGain(); g.gain.value = v; if (to) g.connect(to); return g; };
  const filter = (c, type, f, q, to) => { const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; x.Q.value = q; if (to) x.connect(to); return x; };
  function room(c, sec) { const b = noise(c, sec), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] *= Math.pow(1 - i / d.length, 3); const v = c.createConvolver(); v.buffer = b; return v; }
  // ---- what is always there
  async function bed(rate) {
    const C = root.OfflineAudioContext || root.webkitOfflineAudioContext, c = new C(1, (LONG + TAIL) * rate, rate); seed = 11;
    const out = gain(c, 1, c.destination), air = room(c, 1.6), wet = gain(c, .5, out); air.connect(wet);
    // the noise fades out in the tail while its own beginning fades in, so the loop has no seam
    const both = gain(c, 0, out), n = c.createBufferSource(); n.buffer = noise(c, LONG + TAIL, true); n.connect(filter(c, 'lowpass', 420, .3, both)); n.start();
    const up = Float32Array.from({ length: 65 }, (_, i) => Math.sin(i / 64 * Math.PI / 2) * .17), dn = up.slice().reverse(); both.gain.setValueCurveAtTime(up, 0, TAIL); both.gain.setValueAtTime(.17, TAIL + .01); both.gain.setValueCurveAtTime(dn, LONG, TAIL);
    // voices: a few people talking far off. Pitch, two vowels' worth of colour, syllables and pauses; no words
    const crowd = gain(c, .3); crowd.connect(filter(c, 'lowpass', 2300, .4, out)); crowd.connect(air);
    const VOW = [[700, 1200], [450, 1900], [330, 2200], [480, 950], [360, 800], [600, 1700]];
    for (let v = 0; v < 8; v++) {
      const o = c.createOscillator(), base = [112, 205, 128, 228, 98, 185, 142, 250][v], g = gain(c, 0), f1 = filter(c, 'bandpass', 500, 5), f2 = filter(c, 'bandpass', 1500, 8); o.type = 'sawtooth'; o.connect(g); g.connect(f1); g.connect(f2); f1.connect(gain(c, 1, crowd)); f2.connect(gain(c, .55, crowd));
      let t = rnd(3), left = 0, loud = 1;
      while (t < LONG - .4) {
        if (left <= 0) { t += rnd(2.8, .5); left = Math.round(rnd(13, 4)); loud = rnd(1, .35); }
        const d = rnd(.27, .11), w = VOW[Math.floor(rnd(5.99))], p = base * (1 + left * .012) * rnd(1.12, .94);
        o.frequency.setTargetAtTime(p, t, .03); f1.frequency.setTargetAtTime(w[0], t, .025); f2.frequency.setTargetAtTime(w[1], t, .025);
        g.gain.setTargetAtTime(loud * rnd(1, .6), t, .02); g.gain.setTargetAtTime(.02, t + d * .65, .025); t += d; left--;
      }
      g.gain.setTargetAtTime(0, Math.min(t, LONG), .04); o.start(); o.stop(LONG + 1);
    }
    // a church bell from across the city: four slow strokes, once in the loop
    const bell = gain(c, .045); bell.connect(filter(c, 'lowpass', 2600, .3, out)); bell.connect(air);
    [31, 33.6, 36.2, 38.8].forEach((t, k) => [[.5, 1, 6], [1, .8, 4.6], [1.19, .55, 3.6], [1.5, .35, 3], [2, .5, 2.4], [2.52, .22, 1.7], [3.01, .16, 1.2]].forEach(([r, a, s]) => {
      const o = c.createOscillator(), g = gain(c, 0, bell); o.frequency.value = 392 * r; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * (k === 3 ? .8 : 1), t + .008); g.gain.exponentialRampToValueAtTime(.0004, t + s * 1.15); o.connect(g); o.start(t); o.stop(t + s * 1.2);
    }));
    // a slow tune on plucked strings, five notes to the octave. Our own, written for this page
    const harp = gain(c, .06); harp.connect(filter(c, 'lowpass', 3000, .3, out)); harp.connect(air);
    const N = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21], hz = i => 196 * Math.pow(2, N[i] / 12), beat = LONG / 96;
    const TUNE = [4, -1, 5, 3, -1, 2, 3, -1, -1, 2, -1, 0, 4, -1, 5, 7, -1, 6, 5, -1, -1, 3, -1, -1, 7, -1, 6, 5, -1, 4, 5, -1, -1, 3, -1, 2, 3, -1, 4, 2, -1, 1, 0, -1, -1, -1, -1, -1];
    const pluck = (f, t, a, s) => [[1, 1], [2, .42], [3, .2], [4, .08]].forEach(([r, k]) => { const o = c.createOscillator(), g = gain(c, 0, harp); o.type = r === 1 ? 'triangle' : 'sine'; o.frequency.value = f * r * (1 + r * .0006); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(a * k, t + .006); g.gain.exponentialRampToValueAtTime(.0004, t + s / Math.sqrt(r)); o.connect(g); o.start(t); o.stop(t + s + .05); });
    for (let half = 0; half < 2; half++) TUNE.forEach((x, i) => { const t = (half * 48 + i) * beat; if (x >= 0) pluck(hz(x) * 2, t, rnd(.9, .6), 1.9); if (i % 12 === 0) pluck(hz([0, 3, 2, 0][i / 12 % 4]) / 2, t, .8, 3); if (i % 12 === 6) pluck(hz([3, 1, 4, 3][Math.floor(i / 12) % 4]) / 2, t, .5, 2.4); });
    const r = await new Promise((ok, no) => { c.oncomplete = e => ok(e.renderedBuffer); const p = c.startRendering(); if (p && p.catch) p.catch(no); });
    const d = r.getChannelData(0), L = LONG * rate; for (let i = 0; i < TAIL * rate; i++) d[i] += d[L + i];
    return r;
  }
  // ---- played live: engine and tyres with a swell, the hiss of the doors, two taps on a horn
  let c = null, out = null, src = null, hush = null, want = false, making = null, timer = 0, last = -1, clock = () => null;
  function pass(at, sec, low, vol, from, to, shape) {
    const g = gain(c, 0), pan = c.createStereoPanner ? c.createStereoPanner() : gain(c, 1), n = c.createBufferSource(), o = c.createOscillator(); g.connect(pan); pan.connect(out);
    if (pan.pan) { pan.pan.setValueAtTime(from, at); pan.pan.linearRampToValueAtTime(to, at + sec); }
    n.buffer = hush; n.loop = true; n.connect(filter(c, 'bandpass', low * 9, .7, gain(c, .5, g))); o.type = 'sawtooth'; o.frequency.setValueAtTime(low * shape[0], at); o.frequency.linearRampToValueAtTime(low * shape[1], at + sec); o.connect(filter(c, 'lowpass', low * 5, .6, gain(c, .5, g)));
    const pk = at + sec * shape[2]; g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(vol, pk); g.gain.exponentialRampToValueAtTime(.0001, at + sec); n.start(at); o.start(at); n.stop(at + sec); o.stop(at + sec);
  }
  function hiss(at) { const n = c.createBufferSource(), g = gain(c, 0, out); n.buffer = hush; n.connect(filter(c, 'highpass', 2600, .5, g)); g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(.05, at + .04); g.gain.exponentialRampToValueAtTime(.0001, at + .7); n.start(at); n.stop(at + .8); }
  function horn(at) { [0, .24].forEach(d => [430, 540].forEach(f => { const o = c.createOscillator(), g = gain(c, 0); o.type = 'triangle'; o.frequency.value = f; o.connect(g); g.connect(filter(c, 'lowpass', 1700, .5, out)); g.gain.setValueAtTime(0, at + d); g.gain.linearRampToValueAtTime(.05, at + d + .015); g.gain.setValueAtTime(.05, at + d + .12); g.gain.linearRampToValueAtTime(0, at + d + .17); o.start(at + d); o.stop(at + d + .2); })); }
  // seconds into the 26 second loop of the picture
  const CUES = [[.1, t => pass(t, 3.6, 52, .2, -.9, .1, [1.5, .75, .55])], [3.6, t => hiss(t)], [6.9, t => pass(t, 3.9, 50, .22, .1, .9, [.8, 1.9, .45])], [8.8, t => pass(t, 5.6, 74, .12, .9, -.9, [1.25, 1.1, .5])], [10.6, t => horn(t)], [13.1, t => pass(t, 3.6, 56, .2, -.9, .1, [1.5, .75, .55])], [16.6, t => hiss(t)], [19.9, t => pass(t, 3.9, 54, .22, .1, .9, [.8, 1.9, .45])]];
  function tick() { const ms = clock(); if (ms === null || !want) return; const s = (ms / 1000) % 26; if (last >= 0 && (s - last + 26) % 26 < 2) CUES.forEach(([at, f]) => { if ((at - last + 26) % 26 < (s - last + 26) % 26) f(c.currentTime + .03); }); last = s; }
  // on: from a tap only, as browsers ask. show(false) fades it when the street is out of sight
  async function on() {
    if (!c) { c = new (root.AudioContext || root.webkitAudioContext)(); out = gain(c, 0, c.destination); hush = noise(c, 2); }
    c.resume(); want = true;
    if (!src) { making = making || bed(24000).catch(() => bed(c.sampleRate)); const b = await making; if (!src) { src = c.createBufferSource(); src.buffer = b; src.loop = true; src.loopEnd = LONG; src.connect(gain(c, 1, out)); src.start(); } }
    if (want) show(true); clearInterval(timer); timer = setInterval(tick, 200);
  }
  function show(yes) { if (!c || !want && yes) return; if (yes) c.resume(); out.gain.cancelScheduledValues(c.currentTime); out.gain.setTargetAtTime(yes ? LEVEL : 0, c.currentTime, yes ? .7 : .2); if (!yes) setTimeout(() => { if (out.gain.value < .01) c.suspend(); }, 1400); }
  function off() { want = false; clearInterval(timer); last = -1; show(false); }
  root.Sound = { on, off, show, bed, get playing() { return want; }, set clock(f) { clock = f; }, ok: !!(root.AudioContext || root.webkitAudioContext) && !!(root.OfflineAudioContext || root.webkitOfflineAudioContext), LONG };
})(window);
