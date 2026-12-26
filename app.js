(function () {
  'use strict';
  const X = makeSearch(BUS), P = X.P, S = X.S, L = X.L;
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const T = {
    am: {
      brand: 'አዲስ አውቶቡስ', trip: 'ጉዞ', lines: 'መስመሮች', other: 'English', ask: 'የትኛው አውቶቡስ ይወስደኛል?',
      from: 'ከየት?', to: 'ወዴት?', here: 'ካለሁበት ጀምር', swap: 'ቦታ ቀያይር', none: 'በዚህ ስም ቦታ አላገኘሁም። አቅራቢያ ያለ ሰፈር ሞክር።',
      near: n => n + ' አካባቢ', stopNear: n => n + ' አካባቢ ያለ ፌርማታ', nLines: n => n + ' መስመሮች',
      locating: 'ያለህበትን እየፈለግኩ ነው…', locFail: 'ያለህበትን ማወቅ አልተቻለም። የቦታውን ስም ጻፍ።', locFar: 'አቅራቢያህ ፌርማታ የለም። የቦታውን ስም ጻፍ።', locOk: (n, m) => `ቅርብ ፌርማታ፦ ${n}፣ ${m} ያህል`,
      direct: 'ሳይቀይር ይወስዳል', change: n => n === 1 ? 'አንድ ጊዜ መቀየር' : n + ' ጊዜ መቀየር', sum: (s, k) => `${s} ፌርማታ፣ ${k} ኪ.ሜ ያህል`,
      noTrip: 'በእነዚህ ሁለት ቦታዎች መካከል እስከ ሦስት አውቶቡስ ድረስ መንገድ አላገኘሁም። አቅራቢያ ያለ ሌላ ቦታ ሞክር።', same: 'መነሻና መድረሻው አንድ ቦታ ነው።',
      any: 'ከእነዚህ በማንኛውም መሄድ ትችላለህ፦', towards: n => 'ወደ ' + n, more: n => n + ' ተጨማሪ መስመሮች', less: 'ቀንስ', rideN: n => n === 1 ? 'በሚቀጥለው ፌርማታ ውረድ' : `በ${n}ኛው ፌርማታ ውረድ`, showStops: 'በመንገድ ያሉ ፌርማታዎች', hideStops: 'ፌርማታዎቹን ደብቅ',
      walk: (m, n) => n ? `ወደ ${n} ${m} ያህል በእግር` : `${m} ያህል በእግር`, changeHere: 'እዚህ ቀይር', arrive: 'ደርሰሃል',
      mine: 'የቅርብ ጉዞዎች', remove: 'አስወግድ', note: d => `<p>መስመሮቹ የተወሰዱት ከOpenStreetMap (${d}) ነው። መስመር ሊቀየር ይችላል፤ ከመሳፈርህ በፊት ሾፌሩን ጠይቅ።</p>`,
      private: 'የምትፈልጋቸው ቦታዎች ከስልክህ አይወጡም።', findLine: 'ቁጥር ወይም ቦታ', all: 'ሁሉም', A: 'አንበሳ', Sx: 'ሸገር', R: 'ቀላል ባቡር', noLine: 'በዚህ ቁጥር ወይም ቦታ መስመር የለም።', stopsN: n => n + ' ፌርማታ',
      back: 'ወደ መስመሮች', fromHere: 'ከዚህ ተነሳ', toHere: 'ወደዚህ ሂድ', stopsAt: 'እዚህ የሚቆሙ መስመሮች', m: 'ሜትር', km: 'ኪ.ሜ', ew: 'ባቡር', sn: 'ባቡር', atP: n => n + ' ላይ መቀየር'
    },
    en: {
      brand: 'Addis Bus', trip: 'Trip', lines: 'Lines', other: 'አማርኛ', ask: 'Which bus gets me there?',
      from: 'From', to: 'To', here: 'Start from where I am', swap: 'Swap places', none: 'No place with that name. Try a neighbourhood close by.',
      near: n => 'near ' + n, stopNear: n => 'Stop near ' + n, nLines: n => n + (n === 1 ? ' line' : ' lines'),
      locating: 'Finding where you are…', locFail: 'Your location is not available. Type a place instead.', locFar: 'There is no stop near you. Type a place instead.', locOk: (n, m) => `Closest stop: ${n}, about ${m} away`,
      direct: 'No change', change: n => n === 1 ? '1 change' : n + ' changes', sum: (s, k) => `${s} ${s === 1 ? 'stop' : 'stops'}, about ${k} km`,
      noTrip: 'No way found between these two places with up to three buses. Try another place close by.', same: 'You start and end at the same place.',
      any: 'Take any of these:', towards: n => 'towards ' + n, more: n => n + (n === 1 ? ' more line' : ' more lines'), less: 'Show fewer', rideN: n => n === 1 ? 'Get off at the next stop' : `Get off at stop ${n}`, showStops: 'Show stops on the way', hideStops: 'Hide stops',
      walk: (m, n) => n ? `Walk about ${m} to ${n}` : `Walk about ${m}`, changeHere: 'Change here', arrive: 'You are there',
      mine: 'Recent trips', remove: 'Remove', note: d => `<p>Lines come from OpenStreetMap (${d}). Lines can change, so ask the driver before you get on.</p>`,
      private: 'The places you search for never leave your phone.', findLine: 'Number or place', all: 'All', A: 'Anbessa', Sx: 'Sheger', R: 'Light rail', noLine: 'No line with that number or place.', stopsN: n => n + ' stops',
      back: 'All lines', fromHere: 'Start here', toHere: 'Go here', stopsAt: 'Lines that stop here', m: 'm', km: 'km', ew: 'E–W', sn: 'S–N', atP: n => 'Change at ' + n
    }
  };
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('bus.' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('bus.' + k, JSON.stringify(v)); } catch (e) {} } };
  let lang = new URLSearchParams(location.search).get('lang') || store.get('lang', 'am'); if (!T[lang]) lang = 'am';
  let t = T[lang], recent = store.get('trips', []);
  let from = null, to = null, openTrip = 0, who = '', lineText = '', said = '';

  const idOf = i => P[i][5], byId = {}; P.forEach((p, i) => { byId[p[5]] = i; });
  function name(i) { const p = P[i]; return (lang === 'am' ? p[1] || p[0] : p[0]) || t.stopNear(name(p[2])); }
  const twin = {}; P.forEach(p => { twin[p[0]] = (twin[p[0]] || 0) + 1; });
  const hint = i => P[i][0] && P[i][2] >= 0 && (twin[P[i][0]] > 1 || (lang === 'am' && !P[i][1])) ? t.near(name(P[i][2])) : '';
  const spot = s => name(S[s][2]);
  const dist = km => km < 1 ? Math.max(10, Math.round(km * 100) * 10) + ' ' + t.m : km.toFixed(1) + ' ' + t.km;
  const number = l => l[1] === 'R' ? (l[0] === 'E-W' ? t.ew : t.sn) : l[0];
  const plate = l => `<span class="plate ${l[1]}">${esc(number(l))}</span>`;
  const owner = l => l[1] === 'A' ? t.A : l[1] === 'S' ? t.Sx : t.R;
  const lineUrl = i => '#/line/' + L[i][1] + L[i][0];
  const ends = i => { const d = L[i][2][0]; return [spot(d[0]), spot(d[d.length - 1])]; };
  const ICON = {
    here: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 20V5M4 9l4-4 4 4M16 4v15M12 15l4 4 4-4"/></svg>'
  };
  const note = () => `<div class="note">${t.note(BUS.date).replace('OpenStreetMap', '<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>')}<p>${t.private}</p><p>© OpenStreetMap contributors</p></div>`;

  // ---------------------------------------------------------------- trip page
  function tripPage() {
    const view = $('#view');
    view.innerHTML = `<section class="ask"><h1>${t.ask}</h1><div class="fields">
      ${field('from', from, ICON.here, t.here)}${field('to', to, ICON.swap, t.swap)}</div><p class="said" role="status">${esc(said)}</p></section><div id="slot"></div><section class="pad" id="out"></section>`;
    wire($('.from'), i => { from = i; said = ''; go(); }); wire($('.to'), i => { to = i; go(); });
    $('.from .in').onclick = locate;
    $('.to .in').onclick = () => { [from, to] = [to, from]; said = ''; go(); };
    seat(); results();
  }
  // on a phone the map sits inside the page, on a wide screen beside it
  const wide = matchMedia('(min-width:900px)'), mapBox = $('#map');
  function seat() { const s = $('#slot'); if (wide.matches || !s) $('main').append(mapBox); else s.append(mapBox); }
  wide.onchange = () => { seat(); dispatchEvent(new Event('resize')); };
  const field = (k, v, icon, label) => `<div class="field ${k}"><input id="f-${k}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="l-${k}" value="${v === null ? '' : esc(name(v))}"><label for="f-${k}">${t[k]}</label><button class="in" type="button" aria-label="${label}" title="${label}">${icon}</button><ul class="list" id="l-${k}" role="listbox" hidden></ul></div>`;
  function wire(box, pick) {
    const input = $('input', box), list = $('ul', box), old = input.value; let hits = [], sel = 0;
    const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); };
    const draw = () => {
      list.innerHTML = hits.length ? hits.map((i, k) => `<li role="option" data-i="${i}" aria-selected="${k === sel}"><b>${esc(name(i))}</b> <small>${esc([lang === 'am' ? (P[i][1] ? P[i][0] : '') : P[i][1], hint(i)].filter(Boolean).join(', '))}</small></li>`).join('') : `<li class="none">${t.none}</li>`;
      list.hidden = false; input.setAttribute('aria-expanded', 'true');
    };
    input.onfocus = () => input.select();
    input.oninput = () => { sel = 0; hits = X.findPlaces(input.value, 6); input.value.trim() ? draw() : close(); };
    input.onkeydown = e => {
      if (list.hidden) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : hits.length - 1)) % (hits.length || 1); draw(); }
      else if (e.key === 'Enter' && hits.length) { e.preventDefault(); pick(hits[sel]); }
      else if (e.key === 'Escape') { input.value = old; close(); }
    };
    list.onpointerdown = e => { e.preventDefault(); };
    list.onclick = e => { const li = e.target.closest('[data-i]'); if (li) pick(+li.dataset.i); };
    input.onblur = () => { if (!list.hidden) { input.value = old; close(); } };
  }
  function locate() {
    const say = m => { said = m; const p = $('.said'); if (p) p.textContent = m; };
    if (!navigator.geolocation) return say(t.locFail);
    say(t.locating);
    navigator.geolocation.getCurrentPosition(g => {
      const n = X.nearestPlace(g.coords.latitude, g.coords.longitude);
      if (n.km > 5) return say(t.locFar);
      from = n.place; said = t.locOk(name(from), dist(n.km)); go();
    }, () => say(t.locFail), { timeout: 15000, maximumAge: 60000 });
  }
  // the address holds the trip, so it can be shared and the back button works
  function go() {
    openTrip = 0;
    const h = '#/' + (from === null && to === null ? '' : `trip/${from === null ? '' : idOf(from)}/${to === null ? '' : idOf(to)}`);
    if (location.hash === h) tripPage(); else location.hash = h;
    if (from !== null && to === null) setTimeout(() => $('#f-to') && $('#f-to').focus(), 0);
  }
  function results() {
    const out = $('#out');
    if (from === null || to === null) {
      const mine = recent.filter(r => byId[r[0]] !== undefined && byId[r[1]] !== undefined);
      out.innerHTML = (mine.length ? `<h2 class="head">${t.mine}</h2><ul class="mine">${mine.map((r, k) => `<li><a href="#/trip/${r[0]}/${r[1]}">${tripName(byId[r[0]], byId[r[1]])}</a><button type="button" data-k="${k}" aria-label="${t.remove}">×</button></li>`).join('')}</ul>` : '') + note();
      $$('.mine button', out).forEach(b => { b.onclick = () => { const r = mine[b.dataset.k]; recent = recent.filter(x => x !== r); store.set('trips', recent); results(); }; });
      return Map.city(from);
    }
    if (from === to) { out.innerHTML = `<p>${t.same}</p>`; return Map.city(from); }
    const list = X.trips(from, to);
    if (!list.length) { out.innerHTML = `<p>${t.noTrip}</p>${note()}`; return Map.city(from); }
    const key = [idOf(from), idOf(to)];
    recent = [key, ...recent.filter(r => r[0] !== key[0] || r[1] !== key[1])].slice(0, 6); store.set('trips', recent);
    const draw = () => {
      out.innerHTML = list.map((f, k) => tripCard(f, k)).join('') + note();
      $$('.trip>button', out).forEach((b, k) => { b.onclick = () => { openTrip = k; draw(); }; });
      $$('[data-flip]', out).forEach(b => { b.onclick = () => { const e = b.dataset.flip === 'take' ? b.previousElementSibling : b.nextElementSibling, on = e.classList.toggle('all') ; if (b.dataset.flip === 'take') $$('a', e).forEach((a, i) => { a.hidden = !on && i >= 3; }); else e.hidden = !on; b.textContent = on ? b.dataset.less : b.dataset.more; b.setAttribute('aria-expanded', on); }; });
      Map.trip(list[openTrip]);
    };
    draw();
  }
  const tripName = (a, b) => `${esc(name(a))} <span>${lang === 'am' ? 'ወደ' : 'to'}</span> ${esc(name(b))}`;
  function tripCard(f, k) {
    const rides = f.legs.filter(l => !l.walk), stops = rides.reduce((a, l) => a + l.options[0].stops, 0), on = k === openTrip;
    return `<article class="trip${on ? ' open' : ''}"><button type="button" aria-expanded="${on}"><span class="buses">${rides.map(l => plate(L[l.options[0].line])).join('<i></i>')}</span><span class="sum"><b>${f.changes === 1 ? esc(t.atP(name(f.at[0]))) : f.changes ? t.change(f.changes) : t.direct}</b>${lang === 'am' ? '፣ ' : ', '}${t.sum(stops, Math.max(1, Math.round(f.km)))}</span></button>${on ? steps(f) : ''}</article>`;
  }
  function steps(f) {
    let h = '';
    f.legs.forEach((l, n) => {
      const last = f.legs[n - 1], again = last && last.walk && S[last.from][2] === S[last.to][2];
      if (l.walk) {
        const same = S[l.from][2] === S[l.to][2];
        h += `<div class="leg walk"><i class="dot"></i><h3>${esc(spot(l.from))}</h3><p>${t.walk(dist(l.km), same ? '' : esc(spot(l.to)))}</p></div>`; return;
      }
      const o = l.options, D = X.dirs[o[0].d], mid = D.stops.slice(o[0].on + 1, o[0].off);
      h += `<div class="leg c-${L[o[0].line][1]}">${again ? '' : `<i class="dot"></i><h3>${esc(spot(l.from))}</h3>`}${last && !last.walk ? `<p>${t.changeHere}</p>` : ''}${o.length > 1 ? `<p>${t.any}</p>` : ''}
        <div class="take">${o.map((x, i) => { const d = X.dirs[x.d].stops; return `<a href="${lineUrl(x.line)}"${i > 2 ? ' hidden' : ''}>${plate(L[x.line])}<span>${esc(t.towards(spot(d[d.length - 1])))}</span></a>`; }).join('')}</div>${o.length > 3 ? `<button class="link" type="button" data-flip="take" data-more="${t.more(o.length - 3)}" data-less="${t.less}">${t.more(o.length - 3)}</button>` : ''}
        ${o.length > 1 ? '' : `<p>${t.rideN(o[0].stops)}</p>`}${mid.length && o.length === 1 ? `<button class="link" type="button" data-flip="mid" data-more="${t.showStops}" data-less="${t.hideStops}" aria-expanded="false">${t.showStops}</button><ol class="mid" hidden>${mid.map(s => `<li>${esc(spot(s))}</li>`).join('')}</ol>` : ''}</div>`;
    });
    return `<div class="steps">${h}<div class="leg end"><i class="dot"></i><h3>${esc(name(to))}</h3><p>${t.arrive}</p></div></div>`;
  }

  // ---------------------------------------------------------------- lines
  const order = L.map((l, i) => i).sort((a, b) => { const n = i => parseInt(L[i][0]) || 900, w = 'ASR'; return w.indexOf(L[a][1]) - w.indexOf(L[b][1]) || n(a) - n(b) || L[a][0].localeCompare(L[b][0]); });
  const row = i => { const e = ends(i); return `<a href="${lineUrl(i)}">${plate(L[i])}<span>${esc(e[0])} – ${esc(e[1])}<small>${owner(L[i])}${lang === 'am' ? '፣ ' : ', '}${t.stopsN(L[i][2][0].length)}</small></span></a>`; };
  const at = P.map(() => new Set()); X.dirs.forEach(d => d.stops.forEach(s => at[S[s][2]].add(d.line)));
  function linesPage() {
    $('#view').innerHTML = `<section class="pad"><div class="find"><input id="q" type="text" autocomplete="off" aria-label="${t.findLine}" placeholder="${t.findLine}" value="${esc(lineText)}"></div>
      <div class="who">${['', 'A', 'S', 'R'].map(k => `<button type="button" data-w="${k}" aria-pressed="${who === k}">${k === '' ? t.all : k === 'S' ? t.Sx : t[k]}</button>`).join('')}</div><div class="rows" id="rows"></div>${note()}</section>`;
    const draw = () => {
      const q = lineText.trim().toLowerCase(); let list = order;
      if (q) {
        const num = order.filter(i => L[i][0].toLowerCase() === q), pre = order.filter(i => L[i][0].toLowerCase().startsWith(q) && !num.includes(i));
        const pl = /^\d+$/.test(q) ? [] : X.findPlaces(q, 1); list = [...new Set([...num, ...pre, ...pl.flatMap(p => order.filter(i => at[p].has(i)))])];
      }
      list = list.filter(i => !who || L[i][1] === who);
      $('#rows').innerHTML = list.length ? list.map(row).join('') : `<p>${t.noLine}</p>`;
    };
    $('#q').oninput = e => { lineText = e.target.value; draw(); };
    $$('.who button').forEach(b => { b.onclick = () => { who = b.dataset.w; $$('.who button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }; });
    draw(); seat(); Map.city(null);
  }
  function linePage(i) {
    let d = 0; const l = L[i];
    const draw = () => {
      const s = l[2][d];
      $('#view').innerHTML = `<div id="slot"></div><section class="pad"><a class="link" href="#/lines">${t.back}</a><div class="line-head">${plate(l)}<div><h1>${esc(ends(i)[0])} – ${esc(ends(i)[1])}</h1><p>${owner(l)}</p></div></div>
        <div class="dirs">${l[2].map((x, k) => `<button type="button" aria-pressed="${k === d}">${esc(t.towards(spot(x[x.length - 1])))}</button>`).join('')}</div>
        <ol class="stops c-${l[1]}">${s.map(x => `<li><a href="#/place/${idOf(S[x][2])}">${esc(spot(x))}</a></li>`).join('')}</ol>${note()}</section>`;
      $$('.dirs button').forEach((b, k) => { b.onclick = () => { d = k; draw(); }; });
      seat(); Map.line(l, s);
    };
    draw();
  }
  function placePage(i) {
    const h = hint(i);
    $('#view').innerHTML = `<div id="slot"></div><section class="pad"><h1>${esc(name(i))}</h1>${h ? `<p>${esc(h)}</p>` : ''}<div class="two" style="margin-top:14px"><a class="btn" href="#/trip/${idOf(i)}/">${t.fromHere}</a><a class="btn" href="#/trip//${idOf(i)}">${t.toHere}</a></div><h2 class="head">${t.stopsAt}</h2><div class="rows">${order.filter(k => at[i].has(k)).map(row).join('')}</div></section>`;
    seat(); Map.place(i);
  }

  // ---------------------------------------------------------------- the map: the city drawn only from its bus lines
  const Map = (function () {
    const box = mapBox, KX = Math.cos(9 * Math.PI / 180), xy = s => [(S[s][1] - 38.76) * KX * 1000, (9.0 - S[s][0]) * 1000];
    const seen = new Set(); let net = '';
    L.forEach(l => l[2].forEach(d => { for (let i = 1; i < d.length; i++) { const k = d[i - 1] < d[i] ? d[i - 1] + '_' + d[i] : d[i] + '_' + d[i - 1]; if (!seen.has(k)) { seen.add(k); const a = xy(d[i - 1]), b = xy(d[i]); net += `M${a.map(v => v.toFixed(1))}L${b.map(v => v.toFixed(1))}`; } } }));
    box.innerHTML = `<svg><g><path class="net" d="${net}"/></g><g class="over"></g></svg><div class="names"></div>`;
    const g = $('g', box), over = $('.over', box), names = $('.names', box);
    const hubs = P.map((p, i) => i).filter(i => P[i][1] && P[i][3] >= 10).sort((a, b) => P[b][3] - P[a][3]);
    const mid = i => { const s = X.stopsOf[i], v = s.map(xy); return [v.reduce((a, x) => a + x[0], 0) / v.length, v.reduce((a, x) => a + x[1], 0) / v.length]; };
    let view = null, want = [-72, -62, 118, 96], paint = () => {}, raf = 0;
    const calm = matchMedia('(prefers-reduced-motion:reduce)');
    function frame() {
      const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return;
      const k = Math.min(w / view[2], h / view[3]), ox = w / 2 - (view[0] + view[2] / 2) * k, oy = h / 2 - (view[1] + view[3] / 2) * k;
      g.setAttribute('transform', `translate(${ox} ${oy}) scale(${k})`); paint(p => [p[0] * k + ox, p[1] * k + oy], w, h);
    }
    function move(v) {
      want = v; cancelAnimationFrame(raf);
      if (!view || calm.matches || !box.clientWidth) { view = v.slice(); return frame(); }
      const a = view.slice(), t0 = performance.now();
      const step = now => { const u = Math.min(1, (now - t0) / 550), e = 1 - Math.pow(1 - u, 3); view = a.map((x, i) => x + (v[i] - x) * e); frame(); if (u < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }
    const fit = pts => { const x = pts.map(p => p[0]), y = pts.map(p => p[1]), a = Math.min(...x), b = Math.min(...y), w = Math.max(...x) - a, h = Math.max(...y) - b, m = Math.max(w, h) * .16 + 4; return [a - m, b - m, w + 2 * m, h + 2 * m]; };
    const COL = { A: '#FFC629', S: '#14589C', R: '#1E7A46' };
    const path = (pts, c) => `<path class="way" d="M${pts.map(p => p.map(v => v.toFixed(1))).join('L')}" stroke="#1B1F24" stroke-width="9"/><path class="way" d="M${pts.map(p => p.map(v => v.toFixed(1))).join('L')}" stroke="${c}" stroke-width="5.5"/>`;
    const ring = (p, full) => `<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="${full ? '#1B1F24' : '#fff'}" stroke="#1B1F24" stroke-width="3.5"/>`;
    function tags(list, w, h) {          // keep every label inside the map and off the others
      names.innerHTML = list.map(x => `<span class="tag">${esc(x[1])}</span>`).join(''); const put = [];
      $$('.tag', names).forEach((e, i) => {
        const [x, y] = list[i][0], a = e.offsetWidth, b = e.offsetHeight, tries = [[14, -b / 2], [-a - 14, -b / 2], [-a / 2, -b - 14], [-a / 2, 14]];
        const at = tries.map(q => [Math.min(Math.max(x + q[0], 6), w - a - 6), Math.min(Math.max(y + q[1], 6), h - b - 6)]);
        const bad = q => list.reduce((n, o) => n + (o[0][0] > q[0] - 9 && o[0][0] < q[0] + a + 9 && o[0][1] > q[1] - 9 && o[0][1] < q[1] + b + 9 ? 2 : 0), 0) + put.reduce((n, r) => n + (q[0] < r[0] + r[2] + 3 && r[0] < q[0] + a + 3 && q[1] < r[1] + r[3] + 3 && r[1] < q[1] + b + 3 ? 3 : 0), 0);
        const best = at.reduce((m, q) => bad(q) < bad(m) ? q : m); put.push([...best, a, b]); e.style.left = best[0] + 'px'; e.style.top = best[1] + 'px';
      });
    }
    names.onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; if (from === null || to !== null) { from = i; to = null; } else to = i; said = ''; go(); };
    addEventListener('resize', () => { if (view) { view = want.slice(); frame(); } });
    return {
      city(start) {
        paint = (px, w, h) => {
          over.innerHTML = start !== null && start !== undefined ? ring(px(mid(start)), true) : '';
          const taken = []; let out = '';
          for (const i of hubs) {
            const p = px(mid(i)), n = name(i), a = n.length * (lang === 'am' ? 6.2 : 4.4) + 8; if (p[0] < a || p[0] > w - a || p[1] < 16 || p[1] > h - 16) continue;
            if (taken.some(q => Math.abs(q[0] - p[0]) < q[2] + a && Math.abs(q[1] - p[1]) < 30)) continue;
            taken.push([p[0], p[1], a]); out += `<button type="button" tabindex="-1" data-i="${i}" style="left:${p[0]}px;top:${p[1]}px">${esc(n)}</button>`;
          }
          names.innerHTML = out;
        };
        move([-72, -62, 118, 96].map((v, i) => i === 0 ? -95 : i === 1 ? -75 : i === 2 ? 215 : 190));
      },
      trip(f) {
        const parts = f.legs.map(l => l.walk ? { w: [xy(l.from), xy(l.to)] } : { p: X.dirs[l.options[0].d].stops.slice(l.options[0].on, l.options[0].off + 1).map(xy), c: COL[L[l.options[0].line][1]], a: l.options[0] });
        const rides = parts.filter(q => q.p), pts = parts.flatMap(q => q.p || q.w), marks = [];
        const first = f.legs[0], end = f.legs[f.legs.length - 1];
        marks.push([xy(first.from), name(from)]); rides.slice(1).forEach((r, i) => marks.push([r.p[0], name(f.at[i])])); marks.push([xy(end.to), name(to)]);
        marks[0][0] = parts[0].p ? parts[0].p[0] : marks[0][0]; const z = parts[parts.length - 1]; if (z.p) marks[marks.length - 1][0] = z.p[z.p.length - 1];
        paint = (px, w, h) => {
          over.innerHTML = parts.map(q => q.p ? path(q.p.map(px), q.c) : (a => `<path class="foot" d="M${a[0]}L${a[1]}"/>`)(q.w.map(px))).join('') + marks.map((m, i) => ring(px(m[0]), i === marks.length - 1)).join('');
          tags(marks.map(m => [px(m[0]), m[1]]), w, h);
        };
        move(fit(pts));
      },
      line(l, stops) {
        const pts = stops.map(xy), n = pts.length;
        paint = (px, w, h) => { const q = pts.map(px); over.innerHTML = path(q, COL[l[1]]) + q.slice(1, -1).map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.4" fill="#fff" stroke="#1B1F24" stroke-width="2"/>`).join('') + ring(q[0]) + ring(q[n - 1], true); tags([[q[0], spot(stops[0])], [q[n - 1], spot(stops[n - 1])]], w, h); };
        move(fit(pts));
      },
      place(i) {
        const c = mid(i), ls = [...at[i]].map(k => [L[k][2][0].map(xy), COL[L[k][1]]]);
        paint = (px, w, h) => { over.innerHTML = ls.map(q => `<path class="way" d="M${q[0].map(px).join('L')}" stroke="${q[1]}" stroke-width="3"/>`).join('') + ring(px(c), true); tags([[px(c), name(i)]], w, h); };
        move([c[0] - 60, c[1] - 50, 120, 100]);
      }
    };
  })();

  // ---------------------------------------------------------------- pages
  let lastPage = '';
  function route() {
    const [page, a, b] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
    document.documentElement.lang = lang; t = T[lang]; document.title = t.brand; $('#brand').textContent = t.brand; $('#lang').textContent = t.other; $('#lang').lang = lang === 'am' ? 'en' : 'am';
    $$('[data-nav]').forEach(n => { n.textContent = t[n.dataset.nav]; const on = (n.dataset.nav === 'lines') === ['lines', 'line'].includes(page); n.classList.toggle('on', on && page !== 'place'); });
    const li = page === 'line' ? L.findIndex(l => l[1] + l[0] === a) : -1, pi = page === 'place' ? byId[a] : undefined;
    if (page === 'lines') linesPage(); else if (li >= 0) linePage(li); else if (pi !== undefined) placePage(pi);
    else { from = page === 'trip' && byId[a] !== undefined ? byId[a] : null; to = page === 'trip' && byId[b] !== undefined ? byId[b] : null; tripPage(); }
    const now = page + (page === 'line' || page === 'place' ? a : ''); if (now !== lastPage) scrollTo(0, 0); lastPage = now;
  }
  $('#lang').onclick = () => { lang = lang === 'am' ? 'en' : 'am'; store.set('lang', lang); said = ''; route(); };
  addEventListener('hashchange', route); route();
  if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
