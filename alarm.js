/* "Tell me when to get off". Works from the phone's own position: the passenger sits in the bus, so the phone is where the bus is.
   GetOff holds the rule and nothing else, so it can be tested; the Android app has the same rule in GetOff.java and keeps it running while the phone is locked. */
(function (root, make) { const m = make(root); if (typeof module !== 'undefined') module.exports = m; else root.Alarm = m; })(typeof window === 'undefined' ? {} : window, function (root) {
  'use strict';
  const km = (a, b, c, d) => Math.hypot((a - c) * 111.32, (b - d) * 111.32 * Math.cos(9 * Math.PI / 180));
  // points: where to get off, in order. { lat, lon, gap: km from the stop before, one: true when the ride is a single stop }
  function GetOff(points) {
    let i = 0, told = false, near = Infinity, last = null;
    const reach = p => p.one ? Math.min(.9, p.gap * .6) : Math.max(.3, Math.min(.9, p.gap * .85));
    return {
      get at() { return i; }, get told() { return told; },
      // returns 'soon' once when the next stop is the one, 'there' when it is reached and another ride follows, 'done' at the last
      move(lat, lon, acc, now) {   // now: seconds
        if (i >= points.length || acc > 500) return '';
        const lost = last !== null && now - last > 150; last = now;
        // after a long stretch without a position a later stop may already be the near one
        if (lost) for (let j = points.length - 1; j > i; j--) if (km(lat, lon, points[j].lat, points[j].lon) <= reach(points[j]) && km(lat, lon, points[i].lat, points[i].lon) > 1.5) { i = j; told = false; near = Infinity; break; }
        const p = points[i], d = km(lat, lon, p.lat, p.lon);
        if (!told) { if (d > reach(p)) return ''; told = true; near = d; return 'soon'; }
        near = Math.min(near, d);
        if (d > .1 && !(near < .3 && d > near + .15) && d < near + 1) return '';
        i++; told = false; near = Infinity; return i === points.length ? 'done' : 'there';
      },
      left(lat, lon) { const p = points[Math.min(i, points.length - 1)]; return km(lat, lon, p.lat, p.lon); }
    };
  }
  // ---- the driver. job: { title, points: [{ name, lat, lon, gap, one, then }], say: {…} }; tell(state) draws the bar
  let job = null, state = null, tell = () => {}, rule = null, id = null, lock = null, sound = null;
  const app = root.AddisApp;
  const set = s => { state = s; tell(s); };
  function buzz() {
    if (root.navigator.vibrate) root.navigator.vibrate([600, 250, 600, 250, 900]);
    if (sound) [0, .35, .7].forEach(d => { const o = sound.createOscillator(), g = sound.createGain(), t = sound.currentTime + d; o.frequency.value = 880; o.connect(g); g.connect(sound.destination); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.35, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + .28); o.start(t); o.stop(t + .3); });
  }
  const awake = async () => { try { if (job && root.navigator.wakeLock && !root.document.hidden) lock = await root.navigator.wakeLock.request('screen'); } catch (e) { /* the screen may go dark then */ } };
  function start(j) {
    stop(true); job = j;
    if (app) { const r = app.watch(JSON.stringify(j)); if (r) { job = null; set({ fail: r }); } else set({ i: 0, wait: true, job: j }); return; }
    if (!root.navigator.geolocation) { job = null; return set({ fail: 'none' }); }
    const A = root.AudioContext || root.webkitAudioContext; if (A && !sound) sound = new A(); if (sound) sound.resume();
    rule = GetOff(j.points); set({ i: 0, wait: true, job: j }); awake();
    id = root.navigator.geolocation.watchPosition(g => {
      const { latitude: a, longitude: b, accuracy: c } = g.coords, e = rule.move(a, b, c, Date.now() / 1000); if (e === 'soon') buzz(); else if (e && root.navigator.vibrate) root.navigator.vibrate(400);
      if (e === 'done') { stop(true); return set({ done: true, job: j }); }
      set({ i: rule.at, km: rule.left(a, b), soon: rule.told, job: j });
    }, e => { if (e.code === 1) { stop(true); set({ fail: 'denied' }); } }, { enableHighAccuracy: true, maximumAge: 3000 });
  }
  function stop(quiet) {
    if (app && job && !quiet) app.stop(); if (id !== null) { root.navigator.geolocation.clearWatch(id); id = null; }
    if (lock) { lock.release().catch(() => {}); lock = null; } job = null; if (!quiet) set(null);
  }
  // the Android app reports here: { i, km, soon } while riding, { done }, { off } or { fail }
  root.onWatch = s => { if (s.job) job = s.job; if (s.off) { job = null; return set(null); } if (s.fail || s.done) { const j = job; job = null; return set(Object.assign({ job: j }, s)); } if (job) set(Object.assign({ job }, s)); };
  if (root.document) root.document.addEventListener('visibilitychange', () => { if (!app) awake(); });
  return { GetOff, start, stop, get on() { return job; }, get state() { return state; }, set tell(f) { tell = f; }, native: !!app, resume() { if (app && app.state) { const s = app.state(); if (s) root.onWatch(JSON.parse(s)); } } };
});
