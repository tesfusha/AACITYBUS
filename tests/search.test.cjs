// node tests/search.test.cjs
const assert = require('assert'), B = require('../data.js'), X = require('../search.js')(B, require('../paths.js'));
const at = n => { const r = X.findPlaces(n, 1)[0]; assert(r !== undefined, 'not found: ' + n); return r; }, nm = i => B.places[i][0];
const same = { '4 Kilo': ['arat kilo', '4 kilo', '4 ኪሎ', 'አራት ኪሎ'], 'Tor Hailoch': ['torhayloch', 'Tor Hayloch', 'ጦር ሃይሎች', 'ጦር ኃይሎች'], 'Jemo 1': ['jemmo 1', 'ጀሞ 1'], 'Kality': ['kaliti', 'ቃሊቲ'],
  'Megenagna': ['megenagna', 'megenaga', 'መገናኛ'], 'Shiro Meda': ['shero meda', 'shiromeda', 'ሽሮ ሜዳ'], 'Autobis Tera': ['autobus tera', 'አውቶቡስ ተራ'], 'Coca Cola': ['cocacola', 'coka kola'], 'Piassa': ['piasa', 'piazza', 'ፒያሳ'], 'Mexico': ['mexico', 'ሜክሲኮ'], 'Bole': ['bole', 'ቦሌ'] };
for (const [k, v] of Object.entries(same)) for (const q of v) { const f = X.findPlaces(q, 3).map(nm); assert.equal(f[0], k, q + ' gave ' + f); }
// one number, one line
assert.equal(new Set(B.lines.map(l => l[0])).size, B.lines.length);
// every piece of street must begin and end at its own two stops
const PT = require('../paths.js'); let far = 0; for (const k in PT) { const [a, b] = k.split('_').map(Number); assert(B.stops[a] && B.stops[b], 'no stop for ' + k); const w = X.way(a, b); if (X.km(w[0], w[1]) > .3 || X.km(w[w.length - 1], w[w.length - 2]) > .3) far++; }
assert(far < 40, far + ' pieces of street lie away from their stops');
// every ride offered must exist: on before off, on the right places, and legs must join up
let pairs = 0, none = 0, dist = {}, slow = 0; const t0 = Date.now(), big = B.places.map((p, i) => i).filter(i => B.places[i][3] >= 6);
let seed = 7; const rnd = n => (seed = seed * 48271 % 2147483647) % n;
function check(a, z) {
  const t = Date.now(), r = X.trips(a, z); slow = Math.max(slow, Date.now() - t); pairs++;
  if (!r.length) { none++; return; }
  dist[r[0].changes] = (dist[r[0].changes] || 0) + 1;
  for (const f of r) {
    let here = null;
    for (const l of f.legs) {
      if (here !== null) assert.equal(l.from, here); else assert.equal(B.stops[l.from][2], a);
      if (l.walk) assert(l.km <= (f.mode === 'rail' ? 1.8 : .46)); else { assert(l.options.length); for (const o of l.options) { const D = X.dirs[o.d]; assert(o.on < o.off); assert.equal(B.stops[D.stops[o.on]][2], B.stops[l.from][2]); assert.equal(B.stops[D.stops[o.off]][2], B.stops[l.to][2]); } }
      here = l.to;
    }
    assert.equal(B.stops[here][2], z);
  }
}
for (let k = 0; k < 700; k++) { const a = big[rnd(big.length)], z = big[rnd(big.length)]; if (a !== z) check(a, z); }
// a line's own first and last stop must be joined without a change
let ends = 0; for (const D of X.dirs) { const a = B.stops[D.stops[0]][2], z = B.stops[D.stops[D.stops.length - 1]][2]; if (a === z) continue; ends++; assert(X.trips(a, z).some(f => !f.changes), nm(a) + ' > ' + nm(z)); }
// a way by train is offered where the train goes
{ const f = X.trips(at('Kality'), at('CMC')); assert(f.some(x => x.mode === 'rail'), 'no train from Kality to CMC'); assert(f.some(x => x.mode !== 'rail')); assert(f.length <= 5); }
console.log({ pairs, none, changes: dist, slowest_ms: slow, average_ms: Math.round((Date.now() - t0) / (pairs + ends)), line_ends_checked: ends });
if (process.argv[2]) for (const [a, z] of [['Megenagna', 'Mexico'], ['Bole', 'Merkato'], ['Jemo 1', 'CMC'], ['Shiro Meda', 'Kality'], ['Ayat', 'Tor Hailoch'], ['Bole Arabsa', 'Piassa'], ['Alem Bank', 'Summit']]) {
  console.log('\n' + a + ' > ' + z); X.trips(at(a), at(z)).forEach(f => console.log('  ', Math.round(f.cost), f.km.toFixed(1) + 'km', f.legs.map(l => l.walk ? `walk ${Math.round(l.km * 1000)}m to ${nm(B.stops[l.to][2])}` : `[${l.options.map(o => B.lines[o.line][1] + B.lines[o.line][0]).join(' ')}] ${nm(B.stops[l.from][2])}>${nm(B.stops[l.to][2])} ${l.options[0].stops}st`).join(' | '))); }

// the stops at Mexico as people know them: 78 stops past the square towards Jemo and at Buna ena Shay on the way back
{ const NEAR = require('../near.js'), l = X.L.findIndex(x => x[0] === '78'); const at = to => { const d = X.dirs.find(d => d.line === l && X.P[X.S[d.stops[d.stops.length - 1]][2]][0] === to); return (NEAR.names[NEAR.stops[d.stops.find(s => X.P[X.S[s][2]][0] === 'Mexico')]] || [])[0]; };
  require('assert').equal(at('Jemo 2'), 'Just past Mexico Square'); require('assert').equal(at('Megenagna'), 'At Buna ena Shay'); }
