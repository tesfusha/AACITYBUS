/* Rides 600 random trips by phone position and checks when the passenger is told to get off. node tests/alarm.test.cjs [file to write the rides to, for the Android twin] */
const assert = require('assert'), B = require('../data.js'), X = require('../search.js')(B, require('../paths.js')), { GetOff } = require('../alarm.js'), { P, S } = X;
let seed = 5; const rnd = n => { seed = (seed * 16807) % 2147483647; return seed % n; };
const named = P.map((p, i) => i).filter(i => P[i][0]), out = []; let trips = 0, points = 0, early = 0, worst = 0;
while (trips < 600) {
  const a = named[rnd(named.length)], b = named[rnd(named.length)], f = X.trips(a, b)[0]; if (!f) continue; trips++;
  const r = f.legs.filter(l => !l.walk).map(l => { const o = l.options[0]; return { st: X.dirs[o.d].stops.slice(o.on, o.off + 1), one: o.off - o.on === 1 }; });
  const pts = r.map(x => { const n = x.st.length, p = S[x.st[n - 1]]; return { lat: p[0], lon: p[1], gap: +X.km(p, S[x.st[n - 2]]).toFixed(3), one: x.one }; }), g = GetOff(pts), log = [], track = [];
  r.forEach((x, k) => {
    let soon = -1;
    for (let i = 1; i < x.st.length; i++) {
      const w = X.way(x.st[i - 1], x.st[i]);
      for (let j = 1; j < w.length; j++) { const n = Math.max(1, Math.round(X.km(w[j - 1], w[j]) / .05)); for (let q = 1; q <= n; q++) {
        const lat = +(w[j - 1][0] + (w[j][0] - w[j - 1][0]) * q / n + (rnd(100) - 50) * 2e-6).toFixed(6), lon = +(w[j - 1][1] + (w[j][1] - w[j - 1][1]) * q / n + (rnd(100) - 50) * 2e-6).toFixed(6), e = g.move(lat, lon, 20, track.length * 6); track.push([lat, lon]);
        if (e) { log.push(track.length + e); if (e === 'soon' && soon < 0) soon = i; }
      } }
    }
    points++; assert(soon > 0, `no word before ${P[S[x.st[x.st.length - 1]][2]][0]}`);
    const before = x.st.length - 1 - soon; worst = Math.max(worst, before); if (before > 1) early++;
  });
  const p = pts[pts.length - 1]; for (let q = 0; q < 8; q++) { const lat = +(p.lat + q * .0006).toFixed(6), e = g.move(lat, p.lon, 20, track.length * 6); track.push([lat, p.lon]); if (e) log.push(track.length + e); }
  assert(log.at(-1).endsWith('done'), log.join()); assert.equal(log.filter(x => x.endsWith('soon')).length, pts.length, log.join());
  out.push(pts.map(p => [p.lat, p.lon, p.gap, p.one ? 1 : 0].join(' ')).join(';') + '|' + track.map(x => x.join(' ')).join(';') + '|' + log.join(','));
}
assert(early / points < .06, `${early} of ${points} told more than one stop early`);
// the phone lost its position for ten minutes and woke near the second place to get off
{ const g = GetOff([{ lat: 9, lon: 38.7, gap: 1 }, { lat: 9.05, lon: 38.75, gap: 1 }]); assert.equal(g.move(8.9, 38.7, 20, 0), ''); assert.equal(g.move(9.047, 38.75, 20, 600), 'soon'); assert.equal(g.move(9.05, 38.75, 20, 660), 'done'); }
// a poor position is not believed
{ const g = GetOff([{ lat: 9, lon: 38.7, gap: 1 }]); assert.equal(g.move(9, 38.7, 900, 0), ''); assert.equal(g.move(9, 38.7, 30, 5), 'soon'); }
console.log({ trips, places_to_get_off: points, told_more_than_one_stop_early: early, most_stops_early: worst });
if (process.argv[2]) require('fs').writeFileSync(process.argv[2], out.join('\n'));
