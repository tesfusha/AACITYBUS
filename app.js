(function () {
  'use strict';
  const X = makeSearch(BUS, typeof PATHS === 'undefined' ? null : PATHS), P = X.P, S = X.S, L = X.L;
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const T = {
    am: {
      brand: 'አዲስ አውቶቡስ', home: 'መነሻ', trip: 'ጉዞ', lines: 'መስመሮች', saved: 'የኔ', help: 'እገዛ',
      hero: 'አዲስ አበባን በአውቶቡስ', lead: (l, s) => `${l} መስመሮችና ${s} ፌርማታዎች፣ በአንድ ቦታ። የት እንደምትሳፈር፣ የት እንደምትቀይርና የት እንደምትወርድ ታያለህ።`, byTrip: 'ከየት ወዴት', byNum: 'በመስመር ቁጥር', numIn: 'የመስመር ቁጥር', numEg: 'ለምሳሌ 105', numHint: 'የአውቶቡሱ ፊት ላይ ያለውን ቁጥር ጻፍ።', numNone: q => `ቁጥር ${q} የለም። ከታች ያሉትን ተመልከት።`, numAll: 'ሁሉንም መስመሮች እይ', find: 'አውቶቡሱን አሳየኝ', pick: 'መነሻህንና መድረሻህን ምረጥ።',
      homeP: 'ቤት', workP: 'ሥራ', addHome: 'ቤትህን ጨምር', addWork: 'ሥራ ቦታህን ጨምር', hi: n => `ሰላም ${n}፣ ዛሬ ወዴት?`,
      rideH: 'ወደ የት እንሂድ?', kmN: n => n + ' ኪ.ሜ ያህል', atH: 'የት ነህ ያለኸው?', board: 'ከዚህ የሚነሱና የሚያልፉ መስመሮች', bNo: 'መስመር', bTo: 'መድረሻ', bVia: 'በዚህ በኩል', allAt: (n, p) => `በ${p} የሚያልፉትን ${n} መስመሮች ሁሉ እይ`,
      netH: 'መላው ከተማ፣ በአንድ ካርታ', netP: 'እያንዳንዱ መስመር ከፌርማታ ወደ ፌርማታ። ቦታ ንካና መስመሮቹን እይ።', nStops: 'ፌርማታዎች', nPlaces: 'ቦታዎች',
      tryH: 'እነዚህን ጉዞዎች ሞክር', ownH: 'በምን ትሄዳለህ?', ownA: 'ቀይና ቢጫ። ከተማዋን ለረጅም ዓመታት ያገለገለው አውቶቡስ።', ownS: 'ሰማያዊ። በዋና ዋና መንገዶችና ወደ አዳዲስ ሰፈሮች።', ownR: 'ሁለት መስመር፦ ከአያት ጦር ኃይሎች፣ ከቃሊቲ አትክልት ተራ።', see: n => `${n} መስመሮችን እይ`,
      askH: 'በራስህ አነጋገር ጠይቅ', askP: 'የመስመር ቁጥር፣ የቦታ ስም ወይም ሙሉ ጉዞ ጻፍ። መልሱ ከመስመሮቹ ዝርዝር ነው የሚመጣው።', askIn: 'ቁጥር፣ ቦታ ወይም ጉዞ', send: 'ጠይቅ', faqH: 'ብዙ ጊዜ የሚጠየቁ',
      ex: ['ከመገናኛ ወደ ፒያሳ', '78 ቁጥር', 'ወደ ቦሌ የሚሄድ'], a0: 'ሰላም! የመስመር ቁጥር፣ የቦታ ስም ወይም "ከ… ወደ…" ብለህ ጻፍልኝ።', aLine: n => n > 1 ? `በዚህ ቁጥር ${n} መስመሮች አሉ፦` : 'ይኸውና መስመሩ፦', aPlace: (p, n) => `በ${p} ${n} መስመሮች ያልፋሉ፦`, aTrip: (a, b) => `ከ${a} ወደ ${b}፦`, aNone: 'ይህን አላገኘሁትም። የመስመር ቁጥር ወይም የሰፈር ስም ብቻ ጽፈህ ሞክር።', open: 'ሙሉውን እይ',
      faq: [['ያለ ኢንተርኔት ይሠራል?', 'አዎ። አንድ ጊዜ በኢንተርኔት ከከፈትከው በኋላ ስልክህ ላይ ይቀመጣል።'], ['አውቶቡሱ መቼ እንደሚመጣ ይነግረኛል?', 'አይ። የትኛውን መስመር እንደምትይዝና የት እንደምትወርድ ብቻ ነው የሚነግርህ። የመድረሻ ሰዓት የሚያሳይ መረጃ የለንም።'], ['መስመሩ ተቀይሮ ከሆነስ?', 'ሊሆን ይችላል። ከመሳፈርህ በፊት ሾፌሩን ጠይቅ።'], ['ስሜንና ቦታዎቼን ማን ያያል?', 'አንተ ብቻ። ስምህ፣ ቤትህ፣ ሥራህና ጉዞዎችህ ከስልክህ አይወጡም።' + ((window.MAPS || {}).key ? ' ካርታው ግን ከGoogle ነው፤ የምታየውን የካርታ ክፍል ያውቃል።' : '')], ['እንዴት ነው የምጠቀመው?', 'ከየት ወዴት እንደምትሄድ ጻፍ። ቁጥሩን፣ የምትቀይርበትንና የምትወርድበትን ታያለህ።']],
      meH: 'የኔ ገጽ', meP: 'ቤትህንና ሥራ ቦታህን አንዴ አስቀምጥ፣ ከዚያ በአንድ ንክኪ መንገዱን ታያለህ።', name: 'ስም (ግዴታ አይደለም)', favH: 'ያስቀመጥካቸው መስመሮች', favNone: 'መስመር ስትከፍት ኮከቡን ንካ፣ እዚህ ይቀመጣል።', recNone: 'የፈለግካቸው ጉዞዎች እዚህ ይቀመጣሉ።', clear: 'ሁሉንም ሰርዝ', fav: 'አስቀምጥ', faved: 'ተቀምጧል', goWork: 'ከቤት ወደ ሥራ', goHome: 'ከሥራ ወደ ቤት', footP: 'የአዲስ አበባን አውቶቡስና ቀላል ባቡር መስመሮች በአማርኛና በእንግሊዝኛ።', unoff: 'ይህ የአንበሳ፣ የሸገር ወይም የቀላል ባቡር ይፋዊ አፕ አይደለም።', other: 'English', ask: 'የትኛው አውቶቡስ ይወስደኛል?',
      from: 'ከየት?', to: 'ወዴት?', here: 'ካለሁበት ጀምር', swap: 'ቦታ ቀያይር', none: 'በዚህ ስም ቦታ አላገኘሁም። አቅራቢያ ያለ ሰፈር ሞክር።',
      near: n => n + ' አካባቢ', stopNear: n => n + ' አካባቢ ያለ ፌርማታ', nLines: n => n + ' መስመሮች',
      locating: 'ያለህበትን እየፈለግኩ ነው…', locFail: 'ያለህበትን ማወቅ አልተቻለም። የቦታውን ስም ጻፍ።', locFar: 'አቅራቢያህ ፌርማታ የለም። የቦታውን ስም ጻፍ።', locOk: (n, m) => `ቅርብ ፌርማታ፦ ${n}፣ ${m} ያህል`,
      direct: 'ሳይቀይር ይወስዳል', change: n => n === 1 ? 'አንድ ጊዜ መቀየር' : n + ' ጊዜ መቀየር', sum: (s, k) => `${s} ፌርማታ፣ ${k} ኪ.ሜ ያህል`,
      noTrip: 'በእነዚህ ሁለት ቦታዎች መካከል እስከ ሦስት አውቶቡስ ድረስ መንገድ አላገኘሁም። አቅራቢያ ያለ ሌላ ቦታ ሞክር።', same: 'መነሻና መድረሻው አንድ ቦታ ነው።',
      any: 'ከእነዚህ በማንኛውም መሄድ ትችላለህ፦', towards: n => 'ወደ ' + n, more: n => n + ' ተጨማሪ መስመሮች', less: 'ቀንስ', rideN: n => n === 1 ? 'በሚቀጥለው ፌርማታ ውረድ' : `በ${n}ኛው ፌርማታ ውረድ`, showStops: 'በመንገድ ያሉ ፌርማታዎች', hideStops: 'ፌርማታዎቹን ደብቅ',
      walk: (m, n) => n ? `ወደ ${n} ${m} ያህል በእግር` : `${m} ያህል በእግር`, changeHere: 'እዚህ ቀይር', arrive: 'ደርሰሃል',
      mine: 'የቅርብ ጉዞዎች', remove: 'አስወግድ', note: `<p>መስመር ሊቀየር ይችላል፤ ከመሳፈርህ በፊት ሾፌሩን ጠይቅ።</p>`,
      private: 'የምትጽፋቸው ቦታዎች ከስልክህ አይወጡም።', byGoogle: 'ካርታው የሚመጣው ከGoogle ነው፤ የምታየውን የካርታ ክፍል Google ያውቃል።', terms: 'የGoogle ካርታ ውሎች', priv: 'የGoogle ግላዊነት', findLine: 'ቁጥር ወይም ቦታ', all: 'ሁሉም', A: 'አንበሳ', Sx: 'ሸገር', R: 'ቀላል ባቡር', noLine: 'በዚህ ቁጥር ወይም ቦታ መስመር የለም።', stopsN: n => n + ' ፌርማታ',
      back: 'ወደ መስመሮች', fromHere: 'ከዚህ ተነሳ', toHere: 'ወደዚህ ሂድ', stopsAt: 'እዚህ የሚቆሙ መስመሮች', m: 'ሜትር', km: 'ኪ.ሜ', ew: 'ባቡር', sn: 'ባቡር', atP: n => n + ' ላይ መቀየር'
    },
    en: {
      brand: 'Addis Bus', home: 'Home', trip: 'Trip', lines: 'Lines', saved: 'Mine', help: 'Help',
      hero: 'Addis Ababa, by bus', lead: (l, s) => `${l} lines and ${s} stops in one place. See where to get on, where to change and where to get off.`, byTrip: 'From and to', byNum: 'Line number', numIn: 'Line number', numEg: 'For example 105', numHint: 'Type the number on the front of the bus.', numNone: q => `There is no line ${q}. Close ones:`, numAll: 'See all lines', find: 'Show me the bus', pick: 'Choose where you start and where you are going.',
      homeP: 'Home', workP: 'Work', addHome: 'Add your home', addWork: 'Add your work', hi: n => `Hello ${n}, where to today?`,
      rideH: 'Ways across the city', kmN: n => 'about ' + n + ' km', atH: 'Where are you now?', board: 'Lines that start or pass here', bNo: 'Line', bTo: 'Going to', bVia: 'By way of', allAt: (n, p) => `See all ${n} lines at ${p}`,
      netH: 'The whole city on one map', netP: 'Every line, drawn from stop to stop. Tap a place to see its lines.', nStops: 'stops', nPlaces: 'places',
      tryH: 'Try one of these trips', ownH: 'What will you ride?', ownA: 'Red and yellow. The bus that has carried the city for generations.', ownS: 'Blue. On the main roads and out to the new neighbourhoods.', ownR: 'Two lines: Ayat to Tor Hailoch, and Kality to Atikilt Tera.', see: n => `See ${n} lines`,
      askH: 'Ask in your own words', askP: 'Type a line number, a place or a whole trip. The answer comes from the list of lines.', askIn: 'Line, place or trip', send: 'Ask', faqH: 'Common questions',
      ex: ['From Megenagna to Piassa', 'Line 78', 'Which bus goes to Bole?'], a0: 'Hello! Type a line number, a place, or “from … to …”.', aLine: n => n > 1 ? `${n} lines have this number:` : 'Here is the line:', aPlace: (p, n) => `${n} ${n === 1 ? 'line stops' : 'lines stop'} at ${p}:`, aTrip: (a, b) => `From ${a} to ${b}:`, aNone: 'That is not in the list. Try only a line number or a neighbourhood.', open: 'See it all',
      faq: [['Does it work without internet?', 'Yes. Open it once with internet and it stays on your phone.'], ['Does it tell me when the bus will come?', 'No. It tells you which line to take and where to get off. There is no arrival data to show.'], ['What if a line has changed?', 'That can happen. Ask the driver before you get on.'], ['Who sees my name and places?', 'Only you. Your name, home, work and trips never leave your phone.' + ((window.MAPS || {}).key ? ' The map comes from Google, which can tell what part of it you look at.' : '')], ['How do I use it?', 'Type where you are and where you are going. You see the line number, where to change and where to get off.']],
      meH: 'My page', meP: 'Save your home and work once, then see the way with one tap.', name: 'Name (optional)', favH: 'Saved lines', favNone: 'Open a line and tap the star to keep it here.', recNone: 'Trips you look up are kept here.', clear: 'Clear all', fav: 'Save', faved: 'Saved', goWork: 'Home to work', goHome: 'Work to home', footP: 'The bus and light rail lines of Addis Ababa, in Amharic and English.', unoff: 'This is not the official app of Anbessa, Sheger or the light rail.', other: 'አማርኛ', ask: 'Which bus gets me there?',
      from: 'From', to: 'To', here: 'Start from where I am', swap: 'Swap places', none: 'No place with that name. Try a neighbourhood close by.',
      near: n => 'near ' + n, stopNear: n => 'Stop near ' + n, nLines: n => n + (n === 1 ? ' line' : ' lines'),
      locating: 'Finding where you are…', locFail: 'Your location is not available. Type a place instead.', locFar: 'There is no stop near you. Type a place instead.', locOk: (n, m) => `Closest stop: ${n}, about ${m} away`,
      direct: 'No change', change: n => n === 1 ? '1 change' : n + ' changes', sum: (s, k) => `${s} ${s === 1 ? 'stop' : 'stops'}, about ${k} km`,
      noTrip: 'No way found between these two places with up to three buses. Try another place close by.', same: 'You start and end at the same place.',
      any: 'Take any of these:', towards: n => 'towards ' + n, more: n => n + (n === 1 ? ' more line' : ' more lines'), less: 'Show fewer', rideN: n => n === 1 ? 'Get off at the next stop' : `Get off at stop ${n}`, showStops: 'Show stops on the way', hideStops: 'Hide stops',
      walk: (m, n) => n ? `Walk about ${m} to ${n}` : `Walk about ${m}`, changeHere: 'Change here', arrive: 'You are there',
      mine: 'Recent trips', remove: 'Remove', note: `<p>Lines can change, so ask the driver before you get on.</p>`,
      private: 'What you type stays on your phone.', byGoogle: 'The map comes from Google, which can tell what part of it you look at.', terms: 'Google Maps terms', priv: 'Google privacy policy', findLine: 'Number or place', all: 'All', A: 'Anbessa', Sx: 'Sheger', R: 'Light rail', noLine: 'No line with that number or place.', stopsN: n => n + ' stops',
      back: 'All lines', fromHere: 'Start here', toHere: 'Go here', stopsAt: 'Lines that stop here', m: 'm', km: 'km', ew: 'E–W', sn: 'S–N', atP: n => 'Change at ' + n
    }
  };
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('bus.' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('bus.' + k, JSON.stringify(v)); } catch (e) {} } };
  let lang = new URLSearchParams(location.search).get('lang') || store.get('lang', 'am'); if (!T[lang]) lang = 'am';
  let t = T[lang], recent = store.get('trips', []), me = store.get('me', {}), favs = store.get('fav', []);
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
  // the licence of the map data asks for this credit, so it stays: small, in the corner of the map and in the footer
  const credit = '<a class="credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>';
  const note = () => `<div class="note">${t.note}<p>${t.private}${(window.MAPS || {}).key ? ` ${t.byGoogle} <a href="https://maps.google.com/help/terms_maps/" target="_blank" rel="noopener">${t.terms}</a>, <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">${t.priv}</a>` : ''}</p></div>`;

  // ---------------------------------------------------------------- trip page
  function tripPage() {
    const view = $('#view');
    view.innerHTML = `<section class="ask"><h1>${t.ask}</h1><div class="fields">
      ${field('from', from, ICON.here, t.here)}${field('to', to, ICON.swap, t.swap)}</div><p class="said" role="status">${esc(said)}</p></section><div id="slot"></div><section class="pad" id="out"></section>`;
    wire($('.from'), i => { from = i; said = ''; go(); }); wire($('.to'), i => { to = i; go(); });
    $('.from .in').onclick = () => locate();
    $('.to .in').onclick = () => { [from, to] = [to, from]; said = ''; go(); };
    seat(); results();
  }
  // on a phone the map sits inside the page, on a wide screen beside it
  const road = st => { const o = []; for (let i = 1; i < st.length; i++) o.push(...X.way(st[i - 1], st[i])); return o; };
  const wide = matchMedia('(min-width:900px)'), mapBox = $('#map');
  function seat() { const s = $('#slot'); if (wide.matches || !s) $('main').append(mapBox); else s.append(mapBox); }
  wide.onchange = () => { seat(); dispatchEvent(new Event('resize')); };
  const field = (k, v, icon, label) => `<div class="field ${k}"><input id="f-${k}" type="text" placeholder=" " autocomplete="off" autocapitalize="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="l-${k}" value="${v === null ? '' : esc(name(v))}"><label for="f-${k}">${t[k]}</label><button class="in" type="button" aria-label="${label}" title="${label}">${icon}</button><ul class="list" id="l-${k}" role="listbox" hidden></ul></div>`;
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
  function locate(done) {
    const say = m => { said = m; const p = $('.said'); if (p) p.textContent = m; };
    if (!navigator.geolocation) return say(t.locFail);
    say(t.locating);
    navigator.geolocation.getCurrentPosition(g => {
      const n = X.nearestPlace(g.coords.latitude, g.coords.longitude);
      if (n.km > 5) return say(t.locFar);
      if (typeof done === 'function') { say(t.locOk(name(n.place), dist(n.km))); return done(n.place); }
      from = n.place; said = t.locOk(name(from), dist(n.km)); go();
    }, () => say(t.locFail), { timeout: 15000, maximumAge: 60000 });
  }
  // the address holds the trip, so it can be shared and the back button works
  function go() {
    openTrip = 0;
    const h = '#/trip/' + (from === null && to === null ? '' : `${from === null ? '' : idOf(from)}/${to === null ? '' : idOf(to)}`);
    if (location.hash === h) tripPage(); else location.hash = h;
    if (from !== null && to === null) setTimeout(() => $('#f-to') && $('#f-to').focus(), 0);
  }
  function results() {
    const out = $('#out');
    if (from === null || to === null) {
      const mine = recent.filter(r => byId[r[0]] !== undefined && byId[r[1]] !== undefined);
      out.innerHTML = (mine.length ? `<h2 class="head">${t.mine}</h2><ul class="mine">${mine.map((r, k) => `<li><a href="#/trip/${r[0]}/${r[1]}">${tripName(byId[r[0]], byId[r[1]])}</a><button type="button" data-k="${k}" aria-label="${t.remove}">×</button></li>`).join('')}</ul>` : '');
      $$('.mine button', out).forEach(b => { b.onclick = () => { const r = mine[b.dataset.k]; recent = recent.filter(x => x !== r); store.set('trips', recent); results(); }; });
      return Map.city(from);
    }
    if (from === to) { out.innerHTML = `<p>${t.same}</p>`; return Map.city(from); }
    const list = X.trips(from, to);
    if (!list.length) { out.innerHTML = `<p>${t.noTrip}</p>`; return Map.city(from); }
    const key = [idOf(from), idOf(to)];
    recent = [key, ...recent.filter(r => r[0] !== key[0] || r[1] !== key[1])].slice(0, 6); store.set('trips', recent);
    const draw = () => {
      out.innerHTML = list.map((f, k) => tripCard(f, k)).join('') ;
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
      <div class="who">${['', 'A', 'S', 'R'].map(k => `<button type="button" data-w="${k}" aria-pressed="${who === k}">${k === '' ? t.all : k === 'S' ? t.Sx : t[k]}</button>`).join('')}</div><div class="rows" id="rows"></div></section>`;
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
      $('#view').innerHTML = `<section class="line-top o-${l[1]}"><a class="link" href="#/lines">${t.back}</a>${star(i)}<div class="line-head">${plate(l)}<div><h1>${esc(ends(i)[0])} – ${esc(ends(i)[1])}</h1><p>${owner(l)}</p></div></div><div class="ride">${Scene.pic(l[1], esc(l[0]), l[0])}</div></section><div id="slot"></div><section class="pad">
        <div class="dirs">${l[2].map((x, k) => `<button type="button" aria-pressed="${k === d}">${esc(t.towards(spot(x[x.length - 1])))}</button>`).join('')}</div>
        <ol class="stops c-${l[1]}">${s.map(x => `<li><a href="#/place/${idOf(S[x][2])}">${esc(spot(x))}</a></li>`).join('')}</ol></section>`;
      $$('.dirs button').forEach((b, k) => { b.onclick = () => { d = k; draw(); }; });
      wireStar(); seat(); Map.line(l, s);
    };
    draw();
  }
  function placePage(i) {
    const h = hint(i);
    $('#view').innerHTML = `<div id="slot"></div><section class="pad"><h1>${esc(name(i))}</h1>${h ? `<p>${esc(h)}</p>` : ''}<div class="two" style="margin-top:14px"><a class="btn" href="#/trip/${idOf(i)}/">${t.fromHere}</a><a class="btn" href="#/trip//${idOf(i)}">${t.toHere}</a></div><h2 class="head">${t.stopsAt}</h2><div class="rows">${order.filter(k => at[i].has(k)).map(row).join('')}</div></section>`;
    seat(); Map.place(i);
  }

  // ---------------------------------------------------------------- saved lines
  const key = i => L[i][1] + L[i][0], keyed = {}; L.forEach((l, i) => { keyed[key(i)] = i; });
  const star = i => `<button type="button" class="star" data-star="${key(i)}" aria-pressed="${favs.includes(key(i))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2 6.4 20.3l1.2-6.3L3 9.6l6.3-.8z"/></svg><span>${favs.includes(key(i)) ? t.faved : t.fav}</span></button>`;
  function wireStar() { $$('[data-star]').forEach(b => { b.onclick = () => { const k = b.dataset.star; favs = favs.includes(k) ? favs.filter(x => x !== k) : [k, ...favs]; store.set('fav', favs); const on = favs.includes(k); b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? t.faved : t.fav; }; }); }

  // ---------------------------------------------------------------- home page
  const named = n => P.findIndex(p => p[0] === n && p[3] === Math.max(...P.filter(q => q[0] === n).map(q => q[3])));
  const HUBS = ['Megenagna', 'Mexico', 'Piassa', 'Merkato', 'Bole', 'Tor Hailoch', 'Kality'].map(named).filter(i => i >= 0);
  const TRY = [['Jemo 1', 'CMC'], ['Bole', 'Merkato'], ['Ayat', 'Mexico'], ['Bole Arabsa', 'Piassa'], ['Shiro Meda', 'Kality'], ['Alem Bank', 'Megenagna']].map(p => p.map(named)).filter(p => p[0] >= 0 && p[1] >= 0);
  const nOf = k => L.filter(l => l[1] === k).length, big = n => n.toLocaleString('en-US');
  let planMode = 'trip';
  function mode(m) { planMode = m; $$('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m)); $('.bynum').hidden = m !== 'num'; $('.bytrip').hidden = m === 'num'; if (m === 'num') hits(); }
  // exact number first, then those that begin with it; if none, the nearest numbers
  function byNumber(q) {
    q = q.toLowerCase().replace(/^(sh|ab)\s*(?=\d)/, '').replace(/[^a-z0-9-]/g, ''); if (!q) return { list: [], none: false };
    const is = i => L[i][0].toLowerCase(), list = [...order.filter(i => is(i) === q), ...order.filter(i => is(i) !== q && is(i).startsWith(q))];
    if (list.length) return { list, none: false };
    const n = parseInt(q.replace(/\D/g, '')); return { list: isNaN(n) ? [] : order.filter(i => /^\d/.test(L[i][0])).sort((a, b) => Math.abs(parseInt(L[a][0]) - n) - Math.abs(parseInt(L[b][0]) - n)), none: true };
  }
  function hits() {
    const q = $('#num').value.trim(), r = byNumber(q);
    $('#hits').innerHTML = !q ? `<p class="small">${t.numHint}</p>` : (r.none ? `<p class="small">${esc(t.numNone(q))}</p>` : '') + `<div class="rows">${r.list.slice(0, 3).map(row).join('')}</div>` + (r.list.length > 3 || !r.list.length ? `<a class="link" href="#/lines" id="morenum">${t.numAll}</a>` : '');
    if ($('#morenum')) $('#morenum').onclick = () => { lineText = r.none ? '' : q; who = ''; };
  }
  let hub = 0;
  const PIN = [[74, 40], [42, 52], [38, 22], [16, 44], [64, 70], [15, 74], [42, 88]];
  const SHOW = ['A78', 'SD25', 'RE-W', 'A126', 'S10', 'A52', 'RS-N', 'S28', 'A56', 'SA24'].map(k => L.findIndex(l => l[1] + l[0] === k)).filter(i => i >= 0);
  function deck(k) {
    $$('[data-ride]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ride === k));
    $('#deck').innerHTML = SHOW.filter(i => !k || L[i][1] === k).map(i => { const l = L[i], e = ends(i), d = X.dirs.find(x => x.line === i); return `<a class="ridecard r-${l[1]}" href="${lineUrl(i)}"><span class="tags"><b>${esc(number(l))}</b><span>${t.stopsN(l[2][0].length)}</span><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg></i></span><strong><span>${esc(e[0])}</span><span>${esc(e[1])}</span></strong><span class="stage">${Scene.angled(l[1], esc(l[1] === 'R' ? (lang === 'am' ? 'ባቡር' : l[0]) : l[0]), l[0])}</span><span class="foot"><span>${owner(l)}</span><span>${t.kmN(Math.round(d.at[d.at.length - 1]))}</span></span></a>`; }).join('');
    $('#deck').scrollLeft = 0;
  }
  const homeIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>', workIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 7V4h6v3h6v13H3V7zM11 7h2V6h-2z"/></svg>';
  const saved = k => me[k] !== undefined && byId[me[k]] !== undefined ? byId[me[k]] : null;
  function homePage() {
    from = to = null; said = '';
    const h = new Date().getHours(), night = h >= 19 || h < 6, H = saved('home'), W = saved('work');
    $('#view').innerHTML = `<section class="hero${night ? ' night' : ''}">${Scene.city(...(lang === 'am' ? ['መገናኛ', 'ጀሞ'] : ['MEGENAGNA', 'JEMO']))}<div class="wrap"><div class="say"><h1>${me.name ? esc(t.hi(me.name)) : t.hero}</h1><p>${t.lead(L.length, big(S.length))}</p></div>
      <div class="plan"><div class="seg" role="group"><button type="button" data-mode="trip">${t.byTrip}</button><button type="button" data-mode="num">${t.byNum}</button></div><form class="bynum" hidden><div class="numbox"><label for="num">${t.numIn}</label><input id="num" type="text" inputmode="text" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${t.numEg}"></div><div id="hits" aria-live="polite"></div></form><form class="bytrip"><div class="fields">${field('from', null, ICON.here, t.here)}${field('to', null, ICON.swap, t.swap)}</div><div class="quick">${H === null ? `<a href="#/saved">${homeIcon}${t.addHome}</a>` : `<button type="button" data-to="${H}">${homeIcon}${t.homeP}</button>`}${W === null ? `<a href="#/saved">${workIcon}${t.addWork}</a>` : `<button type="button" data-to="${W}">${workIcon}${t.workP}</button>`}</div><button class="btn wide" type="submit">${t.find}</button><p class="said" role="status"></p></form></div></div></section>
      <section class="rides"><div class="wrap ridehead"><h2>${t.rideH}</h2><div class="pills">${['', 'A', 'S', 'R'].map(k => `<button type="button" data-ride="${k}" aria-pressed="${k === ''}">${k ? `<i class="d-${k}"></i>` : ''}${k === '' ? t.all : k === 'S' ? t.Sx : t[k]}</button>`).join('')}</div></div><div class="deck" id="deck" tabindex="0" role="group" aria-label="${t.rideH}"></div></section>
      <section class="wrap boardband"><div class="crossing">${Scene.crossing()}<h2>${t.atH}</h2>${HUBS.map((i, k) => `<button type="button" data-hub="${k}" style="--x:${PIN[k][0]};--y:${PIN[k][1]}"><svg viewBox="0 0 40 50" aria-hidden="true"><path d="M20 1C9 1 1 9 1 20c0 13 19 29 19 29s19-16 19-29C39 9 31 1 20 1z"/><circle cx="20" cy="19" r="8" fill="#fff"/></svg><span>${esc(name(i))}</span></button>`).join('')}</div><div class="boardside"><h2>${t.board}</h2><div id="board"></div></div></section>
      <section class="wrap tries"><h2>${t.tryH}</h2><div class="trygrid">${TRY.map(([a, z]) => { const f = X.trips(a, z)[0]; if (!f) return ''; const rides = f.legs.filter(l => !l.walk); return `<a href="#/trip/${idOf(a)}/${idOf(z)}"><b>${esc(name(a))}</b><span class="track">${rides.map(l => `<i class="c-${L[l.options[0].line][1]}">${plate(L[l.options[0].line])}</i>`).join('')}</span><b>${esc(name(z))}</b><small>${f.changes ? esc(t.atP(name(f.at[0]))) : t.direct}</small></a>`; }).join('')}</div></section>
      <section class="net"><div class="wrap"><div class="nethead"><h2>${t.netH}</h2><p>${t.netP}</p><div class="who dark">${['A', 'S', 'R'].map(k => `<button type="button" data-net="${k}" aria-pressed="true" class="k-${k}">${k === 'S' ? t.Sx : t[k]}</button>`).join('')}</div><dl><div><dt>${t.lines}</dt><dd>${L.length}</dd></div><div><dt>${t.nStops}</dt><dd>${big(S.length)}</dd></div><div><dt>${t.nPlaces}</dt><dd>${P.filter(p => p[0]).length}</dd></div></dl></div><div id="netmap"></div></div></section>
      <section class="askband"><div class="wrap"><div><h2>${t.askH}</h2><p>${t.askP}</p></div><form class="askform"><input id="ask1" type="text" autocomplete="off" aria-label="${t.askH}" placeholder="${t.askIn}"><button class="btn" type="submit">${t.send}</button><div class="exs">${t.ex.map(e => `<button type="button" data-ex="${esc(e)}">${esc(e)}</button>`).join('')}</div></form></div></section>`;
    const set = (k, i) => { if (k === 'from') from = i; else to = i; $('#f-' + k).value = name(i); $('.' + k + ' .list').hidden = true; if (from !== null && to !== null) go(); else $('#f-' + (k === 'from' ? 'to' : 'from')).focus(); };
    wire($('.from'), i => set('from', i)); wire($('.to'), i => set('to', i));
    $('.from .in').onclick = () => locate(i => set('from', i));
    $('.to .in').onclick = () => { [from, to] = [to, from]; $('#f-from').value = from === null ? '' : name(from); $('#f-to').value = to === null ? '' : name(to); };
    $$('[data-to]').forEach(b => { b.onclick = () => set('to', +b.dataset.to); });
    $('.bytrip').onsubmit = e => { e.preventDefault(); if (from !== null && to !== null) go(); else { $('.plan .said').textContent = t.pick; $('#f-' + (from === null ? 'from' : 'to')).focus(); } };
    $$('[data-hub]').forEach(b => { b.onclick = () => { hub = +b.dataset.hub; board(); }; });
    $$('[data-ride]').forEach(b => { b.onclick = () => deck(b.dataset.ride); });
    $('.askform').onsubmit = e => { e.preventDefault(); toAsk($('#ask1').value); }; $$('.exs button').forEach(b => { b.onclick = () => toAsk(b.dataset.ex); });
    $$('[data-mode]').forEach(b => { b.onclick = () => { mode(b.dataset.mode); $(b.dataset.mode === 'num' ? '#num' : '#f-from').focus(); }; });
    $('#num').oninput = hits; $('.bynum').onsubmit = e => { e.preventDefault(); const a = $('#hits a'); if (a && $('#num').value.trim()) location.hash = a.getAttribute('href'); };
    if (window.IntersectionObserver) new IntersectionObserver((e, o) => { const h = $('.hero'); if (!h) return o.disconnect(); h.classList.toggle('rest', !e[e.length - 1].isIntersecting); }).observe($('.hero'));
    mode(planMode); deck(''); board(); netMap();
  }
  function board() {
    $$('[data-hub]').forEach((b, k) => b.setAttribute('aria-pressed', k === hub));
    const p = HUBS[hub], rows = {};
    X.dirs.forEach(d => { const i = d.stops.findIndex(s => S[s][2] === p), end = S[d.stops[d.stops.length - 1]][2]; if (i < 0 || end === p) return; const o = rows[d.line], left = d.stops.length - i; if (!o || left > o.left) rows[d.line] = { line: d.line, end, left, via: [...new Set(d.stops.slice(i + 1, -1).map(s => S[s][2]))].filter(x => x !== end && x !== p && P[x][1] && P[x][0] !== 'Menaheria').sort((a, b) => P[b][3] - P[a][3]).slice(0, 2) }; });
    const all = order.filter(i => rows[i]), ends = new Set(), left = { A: 5, S: 2, R: 1 };
    // a mix: well-known destinations, each once, from every company
    const pick = [...all].sort((a, b) => P[rows[b].end][3] - P[rows[a].end][3]).filter(i => { const k = L[i][1]; if (!left[k] || ends.has(rows[i].end)) return false; left[k]--; ends.add(rows[i].end); return true; }).sort((a, b) => all.indexOf(a) - all.indexOf(b));
    $('#board').innerHTML = `<div class="led"><div class="lh"><span>${t.bNo}</span><span>${t.bTo}</span><span>${t.bVia}</span></div>${pick.map((i, k) => `<a href="${lineUrl(i)}" style="--k:${k}"><b class="n-${L[i][1]}">${esc(number(L[i]))}</b><strong>${esc(name(rows[i].end))}</strong><span>${rows[i].via.map(x => esc(name(x))).join(lang === 'am' ? '፣ ' : ', ')}</span></a>`).join('')}</div><a class="link" href="#/place/${idOf(p)}">${esc(t.allAt(at[p].size, name(p)))}</a>`;
  }
  function netMap() {
    const box = $('#netmap'), narrow = innerWidth < 700, KX = Math.cos(9 * Math.PI / 180), xy = s => [(S[s][1] - 38.76) * KX * 1000, (9.0 - S[s][0]) * 1000];
    const v = narrow ? [-78, -78, 172, 215] : [-104, -78, 236, 215], done = {};
    let g = '';
    ['A', 'S', 'R'].forEach(k => { let d = ''; const seen = new Set(); L.filter(l => l[1] === k).forEach(l => l[2].forEach(x => { for (let i = 1; i < x.length; i++) { const id = [Math.min(x[i], x[i - 1]), Math.max(x[i], x[i - 1])].join(); if (seen.has(id)) continue; seen.add(id); d += 'M' + X.way(x[i - 1], x[i]).map(p => [(p[1] - 38.76) * KX * 1000, (9.0 - p[0]) * 1000].map(q => q.toFixed(1))).join('L'); } })); g += `<path class="nk-${k}" d="${d}"/>`; });
    const used = new Set(); S.forEach((s, i) => { used.add(i); }); let dots = ''; used.forEach(i => { const p = xy(i); if (p[0] > v[0] && p[0] < v[0] + v[2] && p[1] > v[1] && p[1] < v[1] + v[3]) dots += `M${p[0].toFixed(1)} ${p[1].toFixed(1)}h.01`; });
    const taken = [], names = P.map((p, i) => i).filter(i => P[i][1] && P[i][3] >= 9).sort((a, b) => (HUBS.includes(b) - HUBS.includes(a)) || P[b][3] - P[a][3]).map(i => { const q = X.stopsOf[i].map(xy), x = q.reduce((a, p) => a + p[0], 0) / q.length, y = q.reduce((a, p) => a + p[1], 0) / q.length, px = (x - v[0]) / v[2] * 100, py = (y - v[1]) / v[3] * 100, w = (name(i).length * (lang === 'am' ? .8 : .56) + 1.5) * (narrow ? 3.7 : 1.9), hh = narrow ? 7 : 5; if (px < w / 2 || px > 100 - w / 2 || py < 3 || py > 96 || taken.some(o => Math.abs(o[0] - px) < (o[2] + w) / 2 && Math.abs(o[1] - py) < hh)) return ''; taken.push([px, py, w]); return `<a href="#/place/${idOf(i)}" class="${HUBS.includes(i) ? 'hub' : ''}" style="left:${px}%;top:${py}%">${esc(name(i))}</a>`; }).join('');
    box.style.aspectRatio = v[2] + '/' + v[3];
    box.innerHTML = `<svg viewBox="${v.join(' ')}" aria-hidden="true">${g}<path class="dots" d="${dots}"/></svg>${names}${credit}`;
    $$('[data-net]').forEach(b => { b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); $('.nk-' + b.dataset.net, box).style.opacity = on ? '' : 0; }; });
  }

  // ---------------------------------------------------------------- my page
  function savedPage() {
    from = saved('home'); to = saved('work');
    const mine = recent.filter(r => byId[r[0]] !== undefined && byId[r[1]] !== undefined), fl = favs.filter(k => keyed[k] !== undefined).map(k => keyed[k]);
    $('#view').innerHTML = `<section class="wrap page"><h1>${t.meH}</h1><p class="lead">${t.meP}</p><div class="mecols"><div class="card"><label class="nm"><span>${t.name}</span><input id="nm" type="text" maxlength="24" autocomplete="off" value="${esc(me.name || '')}"></label>
      <div class="set">${homeIcon}${field('from', from, '×', t.remove).replace(`>${t.from}</label>`, `>${t.homeP}</label>`)}</div><div class="set">${workIcon}${field('to', to, '×', t.remove).replace(`>${t.to}</label>`, `>${t.workP}</label>`)}</div>
      ${from !== null && to !== null ? `<div class="two"><a class="btn" href="#/trip/${idOf(from)}/${idOf(to)}">${t.goWork}</a><a class="btn line" href="#/trip/${idOf(to)}/${idOf(from)}">${t.goHome}</a></div>` : ''}<p class="small">${t.private}</p></div>
      <div><div class="head"><h2>${t.mine}</h2>${mine.length ? `<button type="button" class="link" id="clr">${t.clear}</button>` : ''}</div>${mine.length ? `<ul class="mine">${mine.map(r => `<li><a href="#/trip/${r[0]}/${r[1]}">${tripName(byId[r[0]], byId[r[1]])}</a></li>`).join('')}</ul>` : `<p class="empty">${t.recNone}</p>`}
      <div class="head" style="margin-top:32px"><h2>${t.favH}</h2></div>${fl.length ? `<div class="rows">${fl.map(row).join('')}</div>` : `<p class="empty">${t.favNone}</p>`}</div></div></section>`;
    const keep = (k, v) => { if (v === null) delete me[k]; else me[k] = v; store.set('me', me); savedPage(); };
    wire($('.from'), i => keep('home', idOf(i))); wire($('.to'), i => keep('work', idOf(i)));
    $('.from .in').onclick = () => keep('home', null); $('.to .in').onclick = () => keep('work', null);
    $('#nm').oninput = e => { const v = e.target.value.trim(); if (v) me.name = v; else delete me.name; store.set('me', me); };
    if ($('#clr')) $('#clr').onclick = () => { recent = []; store.set('trips', recent); savedPage(); };
  }

  // ---------------------------------------------------------------- ask: answers come from the list of lines, on the phone
  let talk = [], pending = '';
  function toAsk(q) { if (!q.trim()) return; pending = q; if (location.hash === '#/help') route(); else location.hash = '#/help'; }
  const STOP = /^(the|a|an|how|do|does|i|to|get|go|goes|going|which|what|bus|buses|line|route|number|no|from|at|in|for|me|is|there|can|take|please|where|ቁጥር|አውቶቡስ|ባስ|የሚሄድ|የሚሄደው|የትኛው|ነው|መስመር|እንዴት|ልሂድ|መሄድ|እፈልጋለሁ|ይሄዳል|ወደ|ከ|አለ)$/i;
  function placeIn(text) {
    const w = text.replace(/[?!.,፣።፤"“”]/g, ' ').split(/\s+/).filter(x => x && !STOP.test(x));
    for (let n = Math.min(4, w.length); n > 0; n--) for (let i = 0; i + n <= w.length; i++) {
      const part = w.slice(i, i + n).join(' '), forms = [part, part.replace(/^(ከ|ለ|በ|ወደ)/, '')].filter(x => x.length > 1);
      for (const f of forms) { const p = X.findPlaces(f, 1)[0]; if (p === undefined) continue; const q = X.fold(f).replace(/ /g, ''), ok = [P[p][0], P[p][1], ...P[p][4]].filter(Boolean).some(z => { const m = X.fold(z).replace(/ /g, ''); return m.startsWith(q) || (q.length > 3 && m.length > 3 && X.bones(q) === X.bones(m) && X.bones(q).length > 1); }); if (ok) return p; }
    }
    return null;
  }
  function answer(q) {
    const s = q.trim(), am = s.match(/^\s*ከ\s*(.+?)\s+(?:ወደ|እስከ)\s*(.+)$/), en = s.match(/(?:from\s+)?(.+?)\s+(?:to|>|→|-)\s+(.+)$/i), pair = am || (/\bfrom\b|>|→| - /i.test(s) || !/\b(how|which|what|goes?|get)\b/i.test(s) ? en : null);
    if (pair) { const a = placeIn(pair[1].replace(/^.*\bfrom\s+/i, '')), b = placeIn(pair[2]); if (a !== null && b !== null && a !== b) { const f = X.trips(a, b)[0]; if (f) return { text: t.aTrip(name(a), name(b)), html: tripMini(f, a, b) }; } }
    const num = (s.match(/\b([a-d]?\d{1,3}[a-z]{0,3})\b/i) || [])[1];
    if (num) { const hit = order.filter(i => L[i][0].toLowerCase() === num.toLowerCase()); if (hit.length) return { text: t.aLine(hit.length), html: `<div class="rows">${hit.map(row).join('')}</div>` }; }
    const p = placeIn(s); if (p !== null) { const l = order.filter(i => at[p].has(i)); return { text: t.aPlace(name(p), l.length), html: `<div class="rows">${l.slice(0, 5).map(row).join('')}</div>${l.length > 5 ? `<a class="link" href="#/place/${idOf(p)}">${esc(t.allAt(l.length, name(p)))}</a>` : ''}` }; }
    return { text: t.aNone, html: '' };
  }
  function tripMini(f, a, b) { const r = f.legs.filter(l => !l.walk); return `<ol class="mini">${r.map(l => `<li>${plate(L[l.options[0].line])}<span>${esc(spot(l.from))} – ${esc(spot(l.to))}</span></li>`).join('')}</ol><a class="link" href="#/trip/${idOf(a)}/${idOf(b)}">${t.open}</a>`; }
  function helpPage() {
    $('#view').innerHTML = `<section class="wrap page helpcols"><div class="chat"><h1>${t.askH}</h1><div class="talk" role="log" aria-live="polite"></div><form class="askform"><input id="ask1" type="text" autocomplete="off" aria-label="${t.askH}" placeholder="${t.askIn}"><button class="btn" type="submit">${t.send}</button></form><div class="exs">${t.ex.map(e => `<button type="button" data-ex="${esc(e)}">${esc(e)}</button>`).join('')}</div></div>
      <div class="faq"><h2>${t.faqH}</h2>${t.faq.map((q, i) => `<details${i ? '' : ' open'}><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('')}</div></section>`;
    const box = $('.talk'), draw = () => { box.innerHTML = `<div class="it"><p>${t.a0}</p></div>` + talk.map(q => { const a = answer(q); return `<div class="you"><p>${esc(q)}</p></div><div class="it"><p>${esc(a.text)}</p>${a.html}</div>`; }).join(''); const last = $$('.you', box).pop(); if (last) box.scrollTop = last.offsetTop - box.offsetTop - 8; };
    const say = q => { if (!q.trim()) return; talk = [...talk, q.trim()].slice(-12); draw(); };
    $('.askform').onsubmit = e => { e.preventDefault(); say($('#ask1').value); $('#ask1').value = ''; }; $$('.exs button').forEach(b => { b.onclick = () => say(b.dataset.ex); });
    if (pending) { const q = pending; pending = ''; say(q); } else draw();
  }

  // ---------------------------------------------------------------- the map: the city drawn only from its bus lines
  const Drawn = (function () {
    const box = mapBox, KX = Math.cos(9 * Math.PI / 180), xy = s => [(S[s][1] - 38.76) * KX * 1000, (9.0 - S[s][0]) * 1000];
    const street = st => road(st).map(p => [(p[1] - 38.76) * KX * 1000, (9.0 - p[0]) * 1000]);
    const seen = new Set(); let net = '';
    L.forEach(l => l[2].forEach(d => { for (let i = 1; i < d.length; i++) { const k = d[i - 1] < d[i] ? d[i - 1] + '_' + d[i] : d[i] + '_' + d[i - 1]; if (!seen.has(k)) { seen.add(k); net += 'M' + street([d[i - 1], d[i]]).map(p => p.map(v => v.toFixed(1))).join('L'); } } }));
    box.innerHTML = `<svg><g><path class="net" d="${net}"/></g><g class="over"></g></svg><div class="names"></div>${credit}`;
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
    const COL = { A: '#FFC629', S: '#0D77AB', R: '#148350' };
    const path = (pts, c) => `<path class="way" d="M${pts.map(p => p.map(v => v.toFixed(1))).join('L')}" stroke="#1B1F24" stroke-width="9"/><path class="way" d="M${pts.map(p => p.map(v => v.toFixed(1))).join('L')}" stroke="${c}" stroke-width="5.5"/>`;
    const ring = (p, full) => `<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="${full ? '#1B1F24' : '#fff'}" stroke="#1B1F24" stroke-width="3.5"/>`;
    function tags(list, w, h) {          // keep every label inside the map and off the others
      names.innerHTML = list.map(x => `<span class="tag">${esc(x[1])}</span>`).join(''); const put = [];
      $$('.tag', names).forEach((e, i) => {
        const [x, y] = list[i][0], a = e.offsetWidth, b = e.offsetHeight, tries = [[14, -b / 2], [-a - 14, -b / 2], [-a / 2, -b - 14], [-a / 2, 14]];
        const at = tries.map(q => [Math.min(Math.max(x + q[0], 6), w - a - 6), Math.min(Math.max(y + q[1], 6), h - b - 52)]);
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
        const parts = f.legs.map(l => l.walk ? { w: [xy(l.from), xy(l.to)] } : { p: street(X.dirs[l.options[0].d].stops.slice(l.options[0].on, l.options[0].off + 1)), c: COL[L[l.options[0].line][1]], a: l.options[0] });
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
        const pts = stops.map(xy), n = pts.length, line = street(stops);
        paint = (px, w, h) => { const q = pts.map(px); over.innerHTML = path(line.map(px), COL[l[1]]) + q.slice(1, -1).map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.4" fill="#fff" stroke="#1B1F24" stroke-width="2"/>`).join('') + ring(q[0]) + ring(q[n - 1], true); tags([[q[0], spot(stops[0])], [q[n - 1], spot(stops[n - 1])]], w, h); };
        move(fit(line));
      },
      place(i) {
        const c = mid(i), ls = [...at[i]].map(k => [street(L[k][2][0]), COL[L[k][1]]]);
        paint = (px, w, h) => { over.innerHTML = ls.map(q => `<path class="way" d="M${q[0].map(px).join('L')}" stroke="${q[1]}" stroke-width="3"/>`).join('') + ring(px(c), true); tags([[px(c), name(i)]], w, h); };
        move([c[0] - 60, c[1] - 50, 120, 100]);
      }
    };
  })();

  // Google's map when there is a key and internet; otherwise the drawn one, so the pages always have a map
  const COLOR = { A: '#FFC629', S: '#0D77AB', R: '#148350' }, spotAt = s => [S[s][0], S[s][1]];
  const Map = (function () {
    let G = null, asked = false, last = null;
    const onGoogle = {
      city(start) {
        const hubs = P.map((p, i) => i).filter(i => P[i][1] && P[i][3] >= 9 && P[i][0] !== 'Menaheria'), mid = i => { const s = X.stopsOf[i]; return [0, 1].map(k => s.reduce((a, x) => a + S[x][k], 0) / s.length); };
        hubs.forEach(i => G.mark(mid(i), i === start ? 'end' : 'hub', name(i), () => { if (from === null || to !== null) { from = i; to = null; } else to = i; said = ''; go(); }, 100 + P[i][3] + (HUBS.includes(i) ? 100 : 0)));
        if (start !== null && start !== undefined && !hubs.includes(start)) G.mark(mid(start), 'end', name(start)); G.fit([[9.07, 38.67], [8.91, 38.87]]);
      },
      trip(f) {
        let all = []; const rides = f.legs.filter(l => !l.walk);
        f.legs.forEach(l => { if (l.walk) { const w = [spotAt(l.from), spotAt(l.to)]; G.walk(w); all.push(...w); return; } const o = l.options[0], st = X.dirs[o.d].stops.slice(o.on, o.off + 1), w = road(st); G.way(w, COLOR[L[o.line][1]]); st.slice(1, -1).forEach(s => G.mark(spotAt(s), 'stop', spot(s))); all.push(...w); });
        G.mark(spotAt(f.legs[0].from), 'start', name(from)); rides.slice(1).forEach((l, i) => G.mark(spotAt(l.from), 'start', name(f.at[i]))); G.mark(spotAt(f.legs[f.legs.length - 1].to), 'end', name(to)); G.fit(all);
      },
      line(l, st) { const w = road(st), n = st.length; G.way(w, COLOR[l[1]]); st.slice(1, -1).forEach(s => G.mark(spotAt(s), 'stop', spot(s), () => { location.hash = '#/place/' + idOf(S[s][2]); })); G.mark(spotAt(st[0]), 'start', spot(st[0])); G.mark(spotAt(st[n - 1]), 'end', spot(st[n - 1])); G.fit(w); },
      place(i) { [...at[i]].forEach(k => G.thin(road(L[k][2][0]), COLOR[L[k][1]])); const s = X.stopsOf[i]; s.forEach(x => G.mark(spotAt(x), 'stop', name(i))); G.mark(spotAt(s[0]), 'end', name(i)); const c = spotAt(s[0]); G.fit([[c[0] + .02, c[1] - .02], [c[0] - .02, c[1] + .02]]); }
    };
    const show = () => { if (!last) return; if (G) { G.clear(); onGoogle[last[0]](...last[1]); } else Drawn[last[0]](...last[1]); };
    const call = k => (...a) => {
      last = [k, a]; show();
      if (!asked) { asked = true; googleMap(mapBox, lang, !wide.matches, g => { G = g; mapBox.classList.add('google'); mapBox.removeAttribute('aria-hidden'); show(); }, () => { G = null; mapBox.classList.remove('google'); const e = $('.gmap', mapBox); if (e) e.remove(); show(); }); }
    };
    return { city: call('city'), trip: call('trip'), line: call('line'), place: call('place') };
  })();

  // ---------------------------------------------------------------- pages
  let lastPage = '';
  const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const NI = { '': ic('M4 11l8-7 8 7v9h-5v-6H9v6H4z'), trip: ic('M6 3a3 3 0 0 1 1 5.8V13h10V9.8a3 3 0 1 1 2 0V15H7v.2A3 3 0 1 1 5 15.200V8.800A3 3 0 0 1 6 3z'), lines: ic('M5 4h14v12a2 2 0 0 1-1 1.700V20h-3v-2H9v2H6v-2.300A2 2 0 0 1 5 16zM7 6v5h10V6zM8 13v2h2v-2zM14 13v2h2v-2z'), saved: ic('M12 3l2.700 5.800 6.300.800-4.600 4.400 1.200 6.300L12 17.200 6.400 20.300l1.200-6.300L3 9.600l6.300-.800z'), help: ic('M4 4h16v12h-8l-5 4v-4H4zM8 8v2h8V8zM8 11.500v1.500h5v-1.500z') };
  function route() {
    const [page, a, b] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
    document.documentElement.lang = lang; t = T[lang]; document.title = t.brand; $('#logo').src = `logo-${lang}.svg`; $('#logo').alt = t.brand; $('#lang').textContent = t.other; $('#lang').lang = lang === 'am' ? 'en' : 'am';
    const NAV = [['', t.home], ['trip', t.trip], ['lines', t.lines], ['saved', t.saved], ['help', t.help]], cur = page === 'line' || page === 'place' ? 'lines' : page || '';
    $('#nav').innerHTML = NAV.map(n => `<a href="#/${n[0]}"${cur === n[0] ? ' class="on" aria-current="page"' : ''}>${NI[n[0]]}<span>${n[1]}</span></a>`).join('');
    $('#foot').innerHTML = `<div class="wrap"><div><img src="logo-${lang}.svg" alt="${t.brand}" class="flogo"><p>${t.footP}</p></div><nav>${NAV.map(n => `<a href="#/${n[0]}">${n[1]}</a>`).join('')}</nav><div>${note()}<p>${t.unoff} ${credit}</p></div></div>`;
    const li = page === 'line' ? L.findIndex(l => l[1] + l[0] === a) : -1, pi = page === 'place' ? byId[a] : undefined;
    const split = page === 'trip' || page === 'lines' || li >= 0 || pi !== undefined; document.body.classList.toggle('split', split); if (!split) $('main').append(mapBox);
    if (page === 'saved') savedPage(); else if (page === 'help') helpPage(); else if (!split) homePage(); else if (page === 'lines') linesPage(); else if (li >= 0) linePage(li); else if (pi !== undefined) placePage(pi);
    else { from = byId[a] !== undefined ? byId[a] : null; to = byId[b] !== undefined ? byId[b] : null; tripPage(); }
    const now = page + '|' + (page === 'line' || page === 'place' ? a : ''); if (now !== lastPage) scrollTo(0, 0); lastPage = now;
  }
  $('#lang').onclick = () => { lang = lang === 'am' ? 'en' : 'am'; store.set('lang', lang); said = ''; route(); };
  addEventListener('hashchange', route); route();
  if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
