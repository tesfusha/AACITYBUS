/* Finding places and trips. No page code here, so it can be tested on its own. */
(function (root, make) {
  if (typeof module !== 'undefined') module.exports = make; else root.makeSearch = make;
})(this, function (B, PATHS) {
  'use strict';
  const P = B.places, S = B.stops, L = B.lines;
  const WALK = 0.45;                       // longest walk between two stops, km
  const FAR = 1.8;                         // longest walk to or from a train, offered only as a way of its own
  const WALK_MIN = 14, RIDE_MIN = 4, BOARD = 14; // only used to compare trips; never shown as times
  const COS = Math.cos(9 * Math.PI / 180) * 111.32;
  const km = (a, b) => Math.hypot((a[0] - b[0]) * 111.32, (a[1] - b[1]) * COS);

  const stopsOf = P.map(() => []);
  S.forEach((s, i) => stopsOf[s[2]].push(i));

  // the street from one stop to the next; a straight line where it is not known
  const known = {};
  function way(a, b) {
    const k = a + '_' + b; if (known[k]) return known[k];
    const e = PATHS && PATHS[k], out = [[S[a][0], S[a][1]]];
    if (e) { let i = 0, la = 0, lo = 0; const next = () => { let v = 0, sh = 0, c; do { c = e.charCodeAt(i++) - 63; v |= (c & 31) << sh; sh += 5; } while (c >= 32); return v & 1 ? ~(v >> 1) : v >> 1; }; while (i < e.length) { la += next(); lo += next(); out.push([la / 1e5, lo / 1e5]); } }
    out.push([S[b][0], S[b][1]]);
    return (known[k] = out);
  }
  const lengths = {};
  const length = (a, b) => lengths[a + '_' + b] !== undefined ? lengths[a + '_' + b] : lengths[a + '_' + b] = (w => { let d = 0; for (let i = 1; i < w.length; i++) d += km(w[i - 1], w[i]); return d; })(way(a, b));

  // every line in one direction: stops, and distance from its first stop
  const dirs = [];
  L.forEach((l, li) => l[2].forEach((stops, di) => {
    const at = [0];
    for (let i = 1; i < stops.length; i++) at.push(at[i - 1] + length(stops[i - 1], stops[i]));
    dirs.push({ line: li, dir: di, stops, at });
  }));
  const dirsAt = S.map(() => []);
  dirs.forEach((d, k) => d.stops.forEach((s, i) => dirsAt[s].push([k, i])));

  // stops within a short walk, found through a coarse grid
  const cell = {}, ck = (a, b) => Math.floor(a / .0045) + ',' + Math.floor(b / .0045);
  S.forEach((s, i) => { const k = ck(s[0], s[1]); (cell[k] = cell[k] || []).push(i); });
  const near = S.map((s, i) => {
    const out = [];
    for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++)
      for (const t of cell[ck(s[0] + a * .0045, s[1] + b * .0045)] || []) if (t !== i) {
        const d = km(s, S[t]); if (d <= WALK) out.push([t, d]);
      }
    return out;
  });

  // ---- places by name
  const HOMO = { 'ሐ': 'ሀ', 'ኀ': 'ሀ', 'ሠ': 'ሰ', 'ዐ': 'አ', 'ፀ': 'ጸ' };
  function fold(t) {
    let o = '';
    for (const c of t.toLowerCase().replace(/(\d) ?ኪሎ/g, '$1 kilo').normalize('NFD')) { // people write 4 ኪሎ
      const n = c.codePointAt(0);
      if (n >= 0x1200 && n < 0x1360) {
        const base = String.fromCodePoint(n & ~7);
        let k = HOMO[base] ? HOMO[base].codePointAt(0) + (n & 7) : n;
        if (k === 0x1203) k = 0x1200;           // ሃ = ሀ
        if (k === 0x12A3) k = 0x12A0;           // ኣ = አ
        o += String.fromCodePoint(k);
      } else if (/[a-z0-9]/.test(c)) o += c;
      else if (/\s|[-/(),]/.test(c)) o += ' ';
    }
    return o.replace(/ph/g, 'f').replace(/y/g, 'i').replace(/q/g, 'k').replace(/ou|oo/g, 'u').replace(/([a-z])\1+/g, '$1').replace(/\s+/g, ' ').trim();
  }
  // consonants only: lets "Jemmo", "Jamo" and "Torhayloch", "Tor Hailoch" meet
  const bones = f => f.replace(/[aeiouh\s]/g, '').replace(/ck|c(?!h)/g, 'k').replace(/z/g, 's').replace(/([a-z])\1+/g, '$1');
  const index = P.map((p, i) => ({ i, names: [p[0], p[1], ...p[4]].filter(Boolean).map(fold) }))
    .filter(x => x.names.length);
  function findPlaces(text, max = 7) {
    const q = fold(text); if (!q) return [];
    const b = /[a-z]/.test(q) ? bones(q) : '', out = [];
    for (const x of index) {
      let best = 0;
      x.names.forEach((n, k) => {
        const own = k < 2 ? 0 : -6;
        let s = n === q ? 100 : n.startsWith(q) ? 80 : (' ' + n).includes(' ' + q) ? 64 : q.length > 2 && n.replace(/ /g, '').includes(q.replace(/ /g, '')) ? 46 : 0;
        if (!s && b.length > 1) { const m = bones(n); s = m === b ? 40 : b.length > 2 && m.startsWith(b) ? 28 : 0; }
        if (s) best = Math.max(best, s + own);
      });
      if (best) out.push([best + Math.min(P[x.i][3], 30) / 2.5, x.i]);
    }
    return out.sort((a, c) => c[0] - a[0]).slice(0, max).map(x => x[1]);
  }
  function nearestPlace(lat, lon) {
    let best = -1, d = 1e9;
    S.forEach(s => { const k = km([lat, lon], s); if (k < d && P[s[2]][0]) { d = k; best = s[2]; } });
    return { place: best, km: d };
  }

  // ---- trips: up to three buses, in rounds
  // m narrows a search to one way of travelling: m.use says which lines may be taken, m.far lets people walk a longer way to a railway station and from it
  const rails = k => L[dirs[k].line][1] === 'R', railStops = [...new Set(dirs.flatMap((D, k) => rails(k) ? D.stops : []))], ANY = { use: () => true };
  const reach = (stops, m) => !m.far ? [] : railStops.map(t => { let b = null; stops.forEach(s => { const d = km(S[s], S[t]); if (!b || d < b.d) b = { s, t, d }; }); return b; }).filter(x => x.d > 0 && x.d <= m.far);
  function run(from, to, banned, m = ANY) {
    const goal = new Set(stopsOf[to]), start = stopsOf[from], n = S.length;
    let prev = new Float64Array(n).fill(1e9); const back = [new Array(n)];
    start.forEach(s => { prev[s] = 0; });
    start.forEach(s => near[s].forEach(([t, d]) => {
      const c = d * WALK_MIN + 3; if (c < prev[t]) { prev[t] = c; back[0][t] = { walk: s, km: d }; }
    }));
    reach(start, m).forEach(x => { const c = x.d * WALK_MIN + 3; if (c < prev[x.t]) { prev[x.t] = c; back[0][x.t] = { walk: x.s, km: x.d }; } });
    const out = reach(stopsOf[to], m), found = [];
    for (let r = 1; r <= 3; r++) {
      const ride = new Float64Array(n).fill(1e9), bk = new Array(n);
      dirs.forEach((D, k) => {
        if (!m.use(k)) return; let on = -1, c0 = 1e9;
        for (let i = 0; i < D.stops.length; i++) {
          const s = D.stops[i];
          if (on >= 0 && S[s][2] !== S[D.stops[on]][2]) { const c = c0 + (D.at[i] - D.at[on]) * RIDE_MIN + (i - on) * .4; if (c < ride[s]) { ride[s] = c; bk[s] = { d: k, on, off: i }; } }
          const b = prev[s] + BOARD;
          if (prev[s] < 1e9 && !(r > 1 && banned.has(S[s][2])) && (on < 0 || b < c0 + (D.at[i] - D.at[on]) * RIDE_MIN + (i - on) * .4)) { on = i; c0 = b; }
        }
      });
      const next = Float64Array.from(ride), walked = new Array(n);
      for (let s = 0; s < n; s++) if (ride[s] < 1e9) for (const [t, d] of near[s]) {
        const c = ride[s] + d * WALK_MIN + 3; if (c < next[t]) { next[t] = c; walked[t] = { walk: s, km: d }; }
      }
      out.forEach(x => { const c = ride[x.t] + x.d * WALK_MIN + 3; if (ride[x.t] < 1e9 && c < next[x.s]) { next[x.s] = c; walked[x.s] = { walk: x.t, km: x.d }; } });
      back[r] = { bk, walked };
      let end = -1; goal.forEach(s => { if (next[s] < 1e9 && (end < 0 || next[s] < next[end])) end = s; });
      if (end >= 0) found.push({ rides: r, cost: next[end], legs: trace(back, r, end) });
      prev = next;
    }
    return found;
  }
  function trace(back, r, s) {
    const legs = [];
    for (; r > 0; r--) {
      const w = back[r].walked[s]; if (w) { legs.unshift({ walk: true, from: w.walk, to: s, km: w.km }); s = w.walk; }
      const b = back[r].bk[s], D = dirs[b.d];
      legs.unshift({ from: D.stops[b.on], to: D.stops[b.off], d: b.d, on: b.on, off: b.off });
      s = D.stops[b.on];
    }
    const w = back[0][s]; if (w) legs.unshift({ walk: true, from: w.walk, to: s, km: w.km });
    return legs;
  }
  // every line that does the same ride, shortest first
  function linesFor(leg, m = ANY) {
    const A = S[leg.from][2], Z = S[leg.to][2], best = {};
    dirs.forEach((D, k) => {
      if (!m.use(k)) return; let on = -1;
      D.stops.forEach((s, i) => {
        if (S[s][2] === A) on = i;
        else if (S[s][2] === Z && on >= 0) {
          const len = D.at[i] - D.at[on], o = best[D.line];
          if (!o || len < o.km) best[D.line] = { line: D.line, d: k, on, off: i, km: len, stops: i - on };
        }
      });
    });
    const all = Object.values(best).sort((a, b) => a.km - b.km), min = all[0].km;
    return all.filter(x => x.km <= min * 1.6 + 1.5);
  }
  function trips(from, to) {
    if (from === to) return [];
    const list = [], seen = new Set(), banned = new Set();
    const add = (f, m) => {
      f.legs.forEach(l => { if (!l.walk) l.options = linesFor(l, m); });
      const rides = f.legs.filter(l => !l.walk);
      f.km = f.legs.reduce((a, l) => a + (l.walk ? l.km : l.options[0].km), 0);
      f.changes = rides.length - 1; f.walk = f.legs.reduce((a, l) => a + (l.walk ? l.km : 0), 0);
      const by = rides.map(l => rails(l.options[0].d)); f.mode = by.every(x => x) ? 'rail' : by.some(x => x) ? 'both' : 'bus';
      if (f.mode === 'rail') rides.forEach(l => { l.options = l.options.filter(o => rails(o.d)); });
      f.at = rides.slice(1).map(l => S[l.from][2]);
      const id = rides.map((l, i) => S[l.from][2] + '>' + S[l.to][2] + (by[i] ? 'r' : '')).join('|');
      f.fresh = !seen.has(id); if (f.fresh) { seen.add(id); list.push(f); }
      return f;
    };
    for (let k = 0; k < 3; k++) {
      const found = run(from, to, banned); if (!found.length) break;
      let best = Infinity, fresh = [];
      for (const f of found) if (f.cost < best - (f.rides > 1 ? 6 : 0)) { best = f.cost; fresh.push(add(f)); }
      fresh.forEach(f => f.at.forEach(p => { if (p !== from && p !== to) banned.add(p); }));
      if (!fresh.some(f => f.changes)) break;
    }
    if (!list.length) return [];
    const low = Math.min(...list.map(f => f.cost)), few = Math.min(...list.map(f => f.changes));
    const direct = list.find(f => !f.changes);       // a bus without a change is always worth showing
    const out = list.filter(f => f === direct || ((f.changes === few || f.cost <= low * 1.25 + 4) && f.cost <= low * 1.7 + 15))
      .sort((a, b) => (a.cost + a.changes * 8) - (b.cost + b.changes * 8)).slice(0, 3);
    if (direct && !out.includes(direct)) out[out.length - 1] = direct;
    // then the other ways to go, when nobody has offered them yet: by train alone, by bus alone
    const other = (mode, m, limit) => {
      if (out.some(f => f.mode === mode)) return;
      const found = run(from, to, new Set(), m); let best = null; found.forEach(f => { if (!best || f.cost < best.cost - 6) best = f; });
      if (best && best.cost <= low * limit + 25) { const f = add(best, m); if (f.mode === mode && !out.includes(f)) out.push(f); }
    };
    if (low < 1e9) { other('rail', { use: rails, far: FAR }, 1.8); other('bus', { use: k => !rails(k) }, 1.8); }
    // the best one, then one of every other kind, then a second of a kind; never a third that differs only by a stop
    if (new Set(out.map(f => f.mode)).size > 1) {
      const n = {}; out.forEach(f => { n[f.mode] = (n[f.mode] || 0) + 1; f.nth = n[f.mode]; });
      const keep = out.filter(f => f.nth < 3 || f === direct).sort((a, b) => a.nth - b.nth); out.length = 0; out.push(...keep);
    }
    // what each is best at, said only where it sets one apart
    if (out.length > 1) [['few', f => f.changes], ['near', f => f.walk], ['short', f => f.km]].forEach(([k, v]) => { const b = Math.min(...out.map(v)), w = out.filter(f => v(f) <= b + { few: 0, near: .15, short: 1 }[k]); if (w.length === 1) (w[0].best = w[0].best || []).push(k); });
    return out;
  }
  return { way, P, S, L, dirs, stopsOf, km, fold, bones, findPlaces, nearestPlace, trips, linesFor };
});
