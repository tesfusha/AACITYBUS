(function () {
  'use strict';
  const X = makeSearch(BUS, typeof PATHS === 'undefined' ? null : PATHS), P = X.P, S = X.S, L = X.L;
  const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const T = {
    am: {
      brand: 'አዲስ አውቶቡስ', home: 'መነሻ', trip: 'ጉዞ', lines: 'መስመሮች', saved: 'የኔ', help: 'ጠይቅ', askT: 'ወዴት መሄድ ትፈልጋለህ?', askS: 'የቦታውን ስም ጻፍ፣ ወይም ከታች ምረጥ።', whereF: 'ከየት ነው የምትነሳው?', whereT: 'ወዴት ነው የምትሄደው?', orAsk: 'እንዲህ ብለህም መጠየቅ ትችላለህ', onMap: 'በካርታ እይ', newQ: 'አዲስ ጥያቄ', yourQ: 'እዚህ ጻፍ',
      hero: 'አዲስ አበባን በአውቶቡስ', lead: (l, s) => `${l} መስመሮችና ${s} ፌርማታዎች፣ በአንድ ቦታ። የት እንደምትሳፈር፣ የት እንደምትቀይርና የት እንደምትወርድ ታያለህ።`, byTrip: 'ከየት ወዴት', byNum: 'በቁጥር', byAsk: 'ጠይቅ', askEg: 'ቦሌ መሄድ እፈልጋለሁ', askQ: 'ወዴት መሄድ ትፈልጋለህ?', askHint: 'እንደምታወራው ጻፍ፣ መንገዱን እናሳይሃለን።', numIn: 'የመስመር ቁጥር', numEg: 'ለምሳሌ 105', numHint: 'የአውቶቡሱ ፊት ላይ ያለውን ቁጥር ጻፍ።', numNone: q => `ቁጥር ${q} የለም። ከታች ያሉትን ተመልከት።`, numAll: 'ሁሉንም መስመሮች እይ', find: 'አውቶቡሱን አሳየኝ', pick: 'መነሻህንና መድረሻህን ምረጥ።',
      homeP: 'ቤት', workP: 'ሥራ', addHome: 'ቤትህን ጨምር', addWork: 'ሥራ ቦታህን ጨምር', hi: n => `ሰላም ${n}፣ ዛሬ ወዴት?`,
      rideH: 'ወደ የት እንሂድ?', kmN: n => n + ' ኪ.ሜ ያህል', atH: 'የት ነህ ያለኸው?', board: 'ከዚህ የሚነሱና የሚያልፉ መስመሮች', bNo: 'መስመር', bTo: 'መድረሻ', bVia: 'በዚህ በኩል', allAt: (n, p) => `በ${p} የሚያልፉትን ${n} መስመሮች ሁሉ እይ`,
      netH: 'መላው ከተማ፣ በአንድ ካርታ', netP: 'እያንዳንዱ መስመር ከፌርማታ ወደ ፌርማታ። ቦታ ንካና መስመሮቹን እይ።', nStops: 'ፌርማታዎች', nPlaces: 'ቦታዎች',
      ownH: 'በምን ትሄዳለህ?', ownA: 'ቀይና ቢጫ። ከተማዋን ለረጅም ዓመታት ያገለገለው አውቶቡስ።', ownS: 'ሰማያዊ። በዋና ዋና መንገዶችና ወደ አዳዲስ ሰፈሮች።', ownR: 'ሁለት መስመር፦ ከአያት ጦር ኃይሎች፣ ከቃሊቲ አትክልት ተራ።', see: n => `${n} መስመሮችን እይ`,
      askH: 'በራስህ አነጋገር ጠይቅ', askP: 'የመስመር ቁጥር፣ የቦታ ስም ወይም ሙሉ ጉዞ ጻፍ። መልሱ ከመስመሮቹ ዝርዝር ነው የሚመጣው።', askIn: 'ቁጥር፣ ቦታ ወይም ጉዞ', send: 'ጠይቅ', faqH: 'ብዙ ጊዜ የሚጠየቁ',
      ex: ['ቦሌ መሄድ እፈልጋለሁ', 'ከመገናኛ ወደ ፒያሳ', '78 ቁጥር'], hereC: 'ካለሁበት', goTo: (p, n) => `ወደ ${p} የሚሄዱ ${n} መስመሮች አሉ፦`, aLine: n => n > 1 ? `በዚህ ቁጥር ${n} መስመሮች አሉ፦` : 'ይኸውና መስመሩ፦', aNone: 'ይህን አላገኘሁትም። የመስመር ቁጥር ወይም የሰፈር ስም ብቻ ጽፈህ ሞክር።',
      about: ['ይሄ ይፋዊ አፕ ነው?', 'አይደለም። የሲቲ ባስ ወይም የቀላል ባቡር ድርጅት አፕ አይደለም። ካርታና መስመሮች፦ <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>። ምልክቶች፦ <a href="https://www.flaticon.com/uicons" target="_blank" rel="noopener">Uicons by Flaticon</a>።'], faq: [['ያለ ኢንተርኔት ይሠራል?', 'አዎ። አንድ ጊዜ በኢንተርኔት ከከፈትከው በኋላ ስልክህ ላይ ይቀመጣል።'], ['አውቶቡሱ መቼ እንደሚመጣ ይነግረኛል?', 'አይ። የትኛውን መስመር እንደምትይዝና የት እንደምትወርድ ብቻ ነው የሚነግርህ። የመድረሻ ሰዓት የሚያሳይ መረጃ የለንም።'], ['መስመሩ ተቀይሮ ከሆነስ?', 'ሊሆን ይችላል። ከመሳፈርህ በፊት ሾፌሩን ጠይቅ።'], ['ስሜንና ቦታዎቼን ማን ያያል?', 'አንተ ብቻ። ስምህ፣ ቤትህ፣ ሥራህና ጉዞዎችህ ከስልክህ አይወጡም።'], ['እንዴት ነው የምጠቀመው?', 'ከየት ወዴት እንደምትሄድ ጻፍ። ቁጥሩን፣ የምትቀይርበትንና የምትወርድበትን ታያለህ።']],
      meH: 'የኔ ገጽ', meP: 'ቤትህንና ሥራ ቦታህን አንዴ አስቀምጥ፣ ከዚያ በአንድ ንክኪ መንገዱን ታያለህ።', name: 'ስም (ግዴታ አይደለም)', favH: 'ያስቀመጥካቸው መስመሮች', favNone: 'መስመር ስትከፍት ኮከቡን ንካ፣ እዚህ ይቀመጣል።', recNone: 'የፈለግካቸው ጉዞዎች እዚህ ይቀመጣሉ።', clear: 'ሁሉንም ሰርዝ', fav: 'አስቀምጥ', faved: 'ተቀምጧል', goWork: 'ከቤት ወደ ሥራ', goHome: 'ከሥራ ወደ ቤት', other: 'English', ask: 'የትኛው አውቶቡስ ይወስደኛል?',
      from: 'ከየት?', to: 'ወዴት?', here: 'ካለሁበት ጀምር', swap: 'ቦታ ቀያይር', none: 'በዚህ ስም ቦታ አላገኘሁም። አቅራቢያ ያለ ሰፈር ሞክር።',
      near: n => n + ' አካባቢ', stopNear: n => n + ' አካባቢ ያለ ፌርማታ', nLines: n => n + ' መስመሮች',
      locating: 'ያለህበትን እየፈለግኩ ነው…', locFail: 'ያለህበትን ማወቅ አልተቻለም። የቦታውን ስም ጻፍ።', locFar: 'አቅራቢያህ ፌርማታ የለም። የቦታውን ስም ጻፍ።', locOk: (n, m) => `ቅርብ ፌርማታ፦ ${n}፣ ${m} ያህል`,
      direct: 'ሳይቀይር ይወስዳል', change: n => n === 1 ? 'አንድ ጊዜ መቀየር' : n + ' ጊዜ መቀየር', sum: (s, k) => `${s} ፌርማታ፣ ${k} ኪ.ሜ ያህል`,
      noTrip: 'በእነዚህ ሁለት ቦታዎች መካከል እስከ ሦስት አውቶቡስ ድረስ መንገድ አላገኘሁም። አቅራቢያ ያለ ሌላ ቦታ ሞክር።', same: 'መነሻና መድረሻው አንድ ቦታ ነው።',
      any: 'ከእነዚህ በማንኛውም መሄድ ትችላለህ፦', towards: n => 'ወደ ' + n, more: n => n + ' ተጨማሪ መስመሮች', less: 'ቀንስ', showStops: 'በመንገድ ያሉ ፌርማታዎች', hideStops: 'ፌርማታዎቹን ደብቅ',
      walk: (m, n) => n ? `ወደ ${n} ${m} ያህል በእግር` : `${m} ያህል በእግር`, changeHere: { bb: 'እዚህ አውቶቡስ ቀይር', br: 'እዚህ ወደ ባቡር ቀይር', rb: 'እዚህ ወደ አውቶቡስ ቀይር', rr: 'እዚህ ባቡር ቀይር' }, changeP: 'ውረድና ሌላውን ያዝ', getOn: 'እዚህ ተሳፈር', offAt: (p, n) => n === 1 ? `በሚቀጥለው ፌርማታ ውረድ፦ ${p}` : `${p} ላይ ውረድ፣ ${n}ኛው ፌርማታ ነው`, offP: p => `${p} ላይ ውረድ`, onP: p => `${p} ላይ ተሳፈር`, mapCh: p => `${p}፦ ቀይር`, then: 'ከዚያ', arrive: 'ደርሰሃል', goback: 'ተመለስ', anb: 'አንበሳ', shg: 'ሸገር', either: 'ከሁለቱ አንዱ ሊመጣ ይችላል', busN: n => `${n} ባስ`, fixL: 'ስህተት አለ? ንገረን', fixLP: 'ቁጥር፣ ፌርማታ ወይም ተርሚናል ተቀይሮ ከሆነ', fixH: 'ማስተካከያ', fixP: 'መስመሮቹ ይቀያየራሉ። የምታውቀውን ንገረን፣ አፑን እናስተካክላለን።', fixWhat: 'ምን ተቀየረ?', fixK: { num: 'የመስመር ቁጥር', stop: 'የሚቆምበት ቦታ', term: 'ተርሚናል', road: 'መንገዱ', other: 'ሌላ' }, fixWhere: 'የትኛው መስመር ወይም ቦታ?', fixWhereE: 'ለምሳሌ 78 ወይም ሜክሲኮ', fixText: 'ትክክለኛው ምንድን ነው?', fixTextE: 'ለምሳሌ፦ 78 አሁን የሚቆመው አደባባዩን አለፍ ብሎ ነው።', fixSend: 'በኢሜይል ላክ', fixNeed: 'ምን እንደተቀየረ ጻፍ።', fixOpen: 'ኢሜይልህ ተከፍቷል? እዚያ "ላክ" የሚለውን ንካ።', fixNo: 'ኢሜይል ካልተከፈተ ጽሑፉን ቅዳና ወደዚህ ላክ፦', fixCopy: 'ቅዳ', fixCopied: 'ተቀድቷል', fixSub: 'የአዲስ አውቶቡስ ማስተካከያ', terms: 'ተርሚናል', termsP: 'ከየትኛው ተርሚናል የትኛው አውቶቡስ እንደሚነሳ እይ።', findTerm: 'ተርሚናል ፈልግ', termN: n => `${n} መስመሮች እዚህ ይነሳሉ ወይም ያርፋሉ`, leave: 'የሚነሱ', come: 'የሚያርፉ', pass: 'የሚያልፉ', fromP: n => `ከ${n}`, noTerm: 'በዚህ ስም ተርሚናል የለም።', noneHere: 'እዚህ የለም።', accH: 'መግቢያ', accP: 'አዲስ ስልክ ብትይዝም ቤትህ፣ ሥራ ቦታህና ያስቀመጥካቸው መስመሮች አብረውህ ይመጣሉ።', accNew: 'አዲስ ፍጠር', accIn: 'ግባ', accPhone: 'ስልክ ቁጥር', accPass: 'ፓስወርድ', accShow: 'አሳይ', accNote: 'ፓስወርድህን አትርሳ። ከጠፋብህ መልሶ ማግኛ ገና የለም።', accBad: 'ስልክ ቁጥሩን አስተካክል፣ ለምሳሌ 0911 22 33 44።', accShort: 'ፓስወርዱ ቢያንስ 6 ፊደል ወይም ቁጥር ይሁን።', accOk: 'ገብተሃል', accAs: 'የገባኸው በ', accOut: 'ውጣ', accDel: 'መግቢያዬን ሰርዝ', accSure: 'እርግጠኛ ነህ? ንካው ይሰረዛል', accGone: 'መግቢያህ ተሰርዟል', accErr: { taken: 'በዚህ ቁጥር መግቢያ አለ። "ግባ" የሚለውን ተጠቀም።', wrong: 'ቁጥሩ ወይም ፓስወርዱ ትክክል አይደለም።', wait: 'ብዙ ጊዜ ተሞክሯል። ከ15 ደቂቃ በኋላ ሞክር።', net: 'ኢንተርኔት የለም። ተገናኝተህ ሞክር።', other: 'አልተሳካም። ትንሽ ቆይተህ ሞክር።' }, accKeep: 'የምትጽፋቸው ቦታዎች በመግቢያህ ውስጥ ይቀመጣሉ።', al: 'ስደርስ አንቃኝ', alOn: 'እየተከታተልኩህ ነው', alP: 'ከመውረድህ አንድ ፌርማታ በፊት ስልክህ ይንቀጠቀጣል።', alSoon: n => `ቀጣዩ ላይ ውረድ፦ ${n}`, alLeft: (n, d) => `${n} ${d} ይቀራል`, alWait: 'ያለህበትን እየፈለግኩ ነው', alStop: 'አቁም', alDone: n => `ደርሰሃል፦ ${n}`, alEnd: 'ጉዞህ እዚያ ያበቃል', alOpen: 'ይህ ገጽ ክፍት ይሁን', alDenied: 'ያለህበትን ለማወቅ ፈቃድ ያስፈልጋል።', alOff: 'የስልክህን ሎኬሽን ክፈትና እንደገና ሞክር።', m: 'ሜትር', km: 'ኪ.ሜ', ways: n => n + ' አማራጮች አሉ', waysP: 'አንዱን ንካና ዝርዝሩን እይ።', mode: { rail: 'በባቡር ብቻ', bus: 'በአውቶቡስ ብቻ', both: 'አውቶቡስና ባቡር' }, best: { few: 'ትንሽ መቀየር', near: 'ትንሽ በእግር', short: 'አጭሩ መንገድ' }, afoot: d => `${d} በእግር`, station: n => `${n} የባቡር ጣቢያ`, others: n => n === 1 ? 'ሌላ አንድ አማራጭም አለ' : `ሌሎች ${n} አማራጮችም አሉ`, okFav: 'ተቀምጧል። "የኔ" ውስጥ ታገኘዋለህ።', okUnfav: 'ከተቀመጡት ወጥቷል።', okSwap: 'መነሻና መድረሻ ተቀያይረዋል።', okHome: 'ቤትህ ተቀምጧል።', okWork: 'ሥራ ቦታህ ተቀምጧል።', okGone: 'ተሰርዟል።', sndOn: 'የከተማውን ድምፅ ክፈት', sndOff: 'ድምፁን ዝጋ', okSnd: 'የከተማው ድምፅ በርቷል።',
      mine: 'የቅርብ ጉዞዎች', remove: 'አስወግድ',
      private: 'የምትጽፋቸው ቦታዎች ከስልክህ አይወጡም።', findLine: 'ቁጥር ወይም ቦታ', all: 'ሁሉም', C: 'ሲቲ ባስ', two: 'አንበሳ ወይም ሸገር ቢጻፍበትም ሁለቱም ሲቲ ባስ ናቸው። የሚያስፈልግህ ቁጥሩ ብቻ ነው።', G: 'ግሪን አዲስ', soon: 'በቅርቡ', soonP: 'መስመሮቹን እየሰበሰብን ነው።', gWas: 'የድሮው ቬሎሲቲ። በኤሌክትሪክ የሚሄዱ አውቶቡሶች።', R: 'ቀላል ባቡር', noLine: 'በዚህ ቁጥር ወይም ቦታ መስመር የለም።', stopsN: n => n + ' ፌርማታ',
      back: 'ወደ መስመሮች', fromHere: 'ከዚህ ተነሳ', toHere: 'ወደዚህ ሂድ', stopsAt: 'እዚህ የሚቆሙ መስመሮች', m: 'ሜትር', km: 'ኪ.ሜ', ew: 'ባቡር', sn: 'ባቡር', atP: (n, k) => n + { bb: ' ላይ አውቶቡስ መቀየር', br: ' ላይ ወደ ባቡር መቀየር', rb: ' ላይ ወደ አውቶቡስ መቀየር', rr: ' ላይ ባቡር መቀየር' }[k]
    },
    en: {
      brand: 'Addis Bus', home: 'Home', trip: 'Trip', lines: 'Lines', saved: 'Mine', help: 'Ask', askT: 'Where do you want to go?', askS: 'Type a place, or pick one below.', whereF: 'Where do you start?', whereT: 'Where are you going?', orAsk: 'You can also ask like this', onMap: 'See it on the map', newQ: 'New question', yourQ: 'Type here',
      hero: 'Addis Ababa, by bus', lead: (l, s) => `${l} lines and ${s} stops in one place. See where to get on, where to change and where to get off.`, byTrip: 'From and to', byNum: 'Line number', byAsk: 'Ask', askEg: 'I want to go to Bole', askQ: 'Where do you want to go?', askHint: 'Write it the way you would say it.', numIn: 'Line number', numEg: 'For example 105', numHint: 'Type the number on the front of the bus.', numNone: q => `There is no line ${q}. Close ones:`, numAll: 'See all lines', find: 'Show me the bus', pick: 'Choose where you start and where you are going.',
      homeP: 'Home', workP: 'Work', addHome: 'Add your home', addWork: 'Add your work', hi: n => `Hello ${n}, where to today?`,
      rideH: 'Ways across the city', kmN: n => 'about ' + n + ' km', atH: 'Where are you now?', board: 'Lines that start or pass here', bNo: 'Line', bTo: 'Going to', bVia: 'By way of', allAt: (n, p) => `See all ${n} lines at ${p}`,
      netH: 'The whole city on one map', netP: 'Every line, drawn from stop to stop. Tap a place to see its lines.', nStops: 'stops', nPlaces: 'places',
      ownH: 'What will you ride?', ownA: 'Red and yellow. The bus that has carried the city for generations.', ownS: 'Blue. On the main roads and out to the new neighbourhoods.', ownR: 'Two lines: Ayat to Tor Hailoch, and Kality to Atikilt Tera.', see: n => `See ${n} lines`,
      askH: 'Ask in your own words', askP: 'Type a line number, a place or a whole trip. The answer comes from the list of lines.', askIn: 'Line, place or trip', send: 'Ask', faqH: 'Common questions',
      ex: ['I want to go to Bole', 'From Megenagna to Piassa', 'Line 78'], hereC: 'Where I am now', goTo: (p, n) => `${n} ${n === 1 ? 'line goes' : 'lines go'} to ${p}:`, aLine: n => n > 1 ? `${n} lines have this number:` : 'Here is the line:', aNone: 'That is not in the list. Try only a line number or a neighbourhood.',
      about: ['Is this an official app?', 'No, it does not belong to City Bus or the light rail. Map and lines: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>. Icons: <a href="https://www.flaticon.com/uicons" target="_blank" rel="noopener">Uicons by Flaticon</a>.'], faq: [['Does it work without internet?', 'Yes. Open it once with internet and it stays on your phone.'], ['Does it tell me when the bus will come?', 'No. It tells you which line to take and where to get off. There is no arrival data to show.'], ['What if a line has changed?', 'That can happen. Ask the driver before you get on.'], ['Who sees my name and places?', 'Only you. Your name, home, work and trips never leave your phone.'], ['How do I use it?', 'Type where you are and where you are going. You see the line number, where to change and where to get off.']],
      meH: 'My page', meP: 'Save your home and work once, then see the way with one tap.', name: 'Name (optional)', favH: 'Saved lines', favNone: 'Open a line and tap the star to keep it here.', recNone: 'Trips you look up are kept here.', clear: 'Clear all', fav: 'Save', faved: 'Saved', goWork: 'Home to work', goHome: 'Work to home', other: 'አማርኛ', ask: 'Which bus gets me there?',
      from: 'From', to: 'To', here: 'Start from where I am', swap: 'Swap places', none: 'No place with that name. Try a neighbourhood close by.',
      near: n => 'near ' + n, stopNear: n => 'Stop near ' + n, nLines: n => n + (n === 1 ? ' line' : ' lines'),
      locating: 'Finding where you are…', locFail: 'Your location is not available. Type a place instead.', locFar: 'There is no stop near you. Type a place instead.', locOk: (n, m) => `Closest stop: ${n}, about ${m} away`,
      direct: 'No change', change: n => n === 1 ? '1 change' : n + ' changes', sum: (s, k) => `${s} ${s === 1 ? 'stop' : 'stops'}, about ${k} km`,
      noTrip: 'No way found between these two places with up to three buses. Try another place close by.', same: 'You start and end at the same place.',
      any: 'Take any of these:', towards: n => 'towards ' + n, more: n => n + (n === 1 ? ' more line' : ' more lines'), less: 'Show fewer', showStops: 'Show stops on the way', hideStops: 'Hide stops',
      walk: (m, n) => n ? `Walk about ${m} to ${n}` : `Walk about ${m}`, changeHere: { bb: 'Change bus here', br: 'Change to the train here', rb: 'Change to a bus here', rr: 'Change trains here' }, changeP: 'Get off and take the other one', getOn: 'Get on here', offAt: (p, n) => n === 1 ? `Get off at the next stop, ${p}` : `Get off at ${p}, stop ${n}`, offP: p => `Get off at ${p}`, onP: p => `Get on at ${p}`, mapCh: p => `${p}: change`, then: 'Then', arrive: 'You are there', goback: 'Back', anb: 'Anbessa', shg: 'Sheger', either: 'Either one may come', busN: n => n === 1 ? '1 bus line' : `${n} bus lines`, fixL: 'Something wrong? Tell us', fixLP: 'If a number, stop or terminal has changed', fixH: 'Correction', fixP: 'Lines change. Tell us what you know and we will correct the app.', fixWhat: 'What has changed?', fixK: { num: 'Line number', stop: 'Where it stops', term: 'Terminal', road: 'The route', other: 'Something else' }, fixWhere: 'Which line or place?', fixWhereE: 'For example 78 or Mexico', fixText: 'What is right?', fixTextE: 'For example: 78 now stops just past the square.', fixSend: 'Send by e-mail', fixNeed: 'Write what has changed.', fixOpen: 'Did your e-mail open? Tap send there.', fixNo: 'If it did not open, copy the text and send it to:', fixCopy: 'Copy', fixCopied: 'Copied', fixSub: 'Addis Bus correction', terms: 'Terminals', termsP: 'See which buses leave from each terminal.', findTerm: 'Find a terminal', termN: n => n === 1 ? '1 line starts or ends here' : `${n} lines start or end here`, leave: 'Leaving', come: 'Arriving', pass: 'Passing', fromP: n => `from ${n}`, noTerm: 'There is no terminal with this name.', noneHere: 'None here.', accH: 'Account', accP: 'Your home, work and saved lines come with you to a new phone.', accNew: 'Create', accIn: 'Sign in', accPhone: 'Phone number', accPass: 'Password', accShow: 'Show', accNote: 'Remember your password. There is no way to recover it yet.', accBad: 'Check the phone number, for example 0911 22 33 44.', accShort: 'Use at least 6 letters or numbers for the password.', accOk: 'You are signed in', accAs: 'Signed in as', accOut: 'Sign out', accDel: 'Delete my account', accSure: 'Sure? Tap to delete it', accGone: 'Your account is deleted', accErr: { taken: 'This number has an account. Use "Sign in".', wrong: 'The number or the password is not right.', wait: 'Too many tries. Try again in 15 minutes.', net: 'No internet. Connect and try again.', other: 'That did not work. Try again in a moment.' }, accKeep: 'The places you type are kept in your account.', al: 'Tell me when to get off', alOn: 'Watching your ride', alP: 'Your phone will shake one stop before you get off.', alSoon: n => `Get off at the next stop: ${n}`, alLeft: (n, d) => `${d} to ${n}`, alWait: 'Finding where you are', alStop: 'Stop', alDone: n => `You are at ${n}`, alEnd: 'Your trip ends there', alOpen: 'Keep this page open', alDenied: 'Location permission is needed for this.', alOff: 'Turn on Location on your phone and try again.', m: 'm', km: 'km', ways: n => n + ' ways to go', waysP: 'Tap one to see it step by step.', mode: { rail: 'Train only', bus: 'Bus only', both: 'Bus and train' }, best: { few: 'Fewest changes', near: 'Least walking', short: 'Shortest' }, afoot: d => `${d} on foot`, station: n => `${n} station`, others: n => n === 1 ? 'There is one more way' : `There are ${n} more ways`, okFav: 'Saved. Find it under Mine.', okUnfav: 'Taken off your list.', okSwap: 'Start and end swapped.', okHome: 'Home saved.', okWork: 'Work saved.', okGone: 'Removed.', sndOn: 'Turn on street sound', sndOff: 'Turn off sound', okSnd: 'Street sound is on.',
      mine: 'Recent trips', remove: 'Remove',
      private: 'What you type stays on your phone.', findLine: 'Number or place', all: 'All', C: 'City Bus', two: 'Whether Anbessa or Sheger is painted on it, it is a City Bus. The number is all you need.', G: 'Green Addis', soon: 'Coming soon', soonP: 'We are collecting its lines.', gWas: 'Formerly Velocity. Electric buses.', R: 'Light rail', noLine: 'No line with that number or place.', stopsN: n => n + ' stops',
      back: 'All lines', fromHere: 'Start here', toHere: 'Go here', stopsAt: 'Lines that stop here', m: 'm', km: 'km', ew: 'E–W', sn: 'S–N', atP: (n, k) => ({ bb: 'Change bus at ', br: 'Change to the train at ', rb: 'Change to a bus at ', rr: 'Change trains at ' })[k] + n
    }
  };
  const KEPT = ['me', 'fav', 'trips'];
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('bus.' + k)) ?? d; } catch (e) { return d; } }, set(k, v, quiet) { try { localStorage.setItem('bus.' + k, JSON.stringify(v)); } catch (e) {} if (!quiet && KEPT.includes(k)) Account.changed(); } };
  let lang = new URLSearchParams(location.search).get('lang') || store.get('lang', 'am'); if (!T[lang]) lang = 'am';
  let t = T[lang], recent = store.get('trips', []), me = store.get('me', {}), favs = store.get('fav', []);
  Account.wire(() => Object.assign({}, me, { favs, trips: recent }), d => { me = {}; ['name', 'home', 'work'].forEach(k => { if (d[k] !== undefined) me[k] = d[k]; }); favs = d.favs || []; recent = d.trips || []; store.set('me', me, true); store.set('fav', favs, true); store.set('trips', recent, true); });
  let from = null, to = null, openTrip = 0, who = '', lineText = '', said = '';

  const idOf = i => P[i][5], byId = {}; P.forEach((p, i) => { byId[p[5]] = i; });
  function name(i) { const p = P[i]; return (lang === 'am' ? p[1] || p[0] : p[0]) || t.stopNear(name(p[2])); }
  const twin = {}; P.forEach(p => { twin[p[0]] = (twin[p[0]] || 0) + 1; });
  const hint = i => P[i][0] && P[i][2] >= 0 && (twin[P[i][0]] > 1 || (lang === 'am' && !P[i][1])) ? t.near(name(P[i][2])) : '';
  const spot = s => name(S[s][2]);
  const dist = km => km < 1 ? Math.max(10, Math.round(km * 100) * 10) + ' ' + t.m : km.toFixed(1) + ' ' + t.km;
  const number = l => l[1] === 'R' ? (l[0] === 'E-W' ? t.ew : t.sn) : l[0];
  const plate = l => `<span class="plate ${l[1]}">${esc(number(l))}</span>`;
  // Anbessa and Sheger are one enterprise now, City Bus: one number, one line, whatever name is painted on the bus
  const kind = l => l[1] === 'R' ? 'R' : 'C', owner = l => t[kind(l)];
  const green = () => `<div class="soon"><div class="soonpic">${Scene.angled('G', '', '')}</div><div><em>${t.soon}</em><h3>${t.G}</h3><p>${t.gWas} ${t.soonP}</p></div></div>`;
  const lineUrl = i => '#/line/' + L[i][1] + L[i][0];
  const ends = i => { const d = L[i][2][0]; return [spot(d[0]), spot(d[d.length - 1])]; };
  // inside the Android app the pages are plainer (phone.css): no touch wave, a title bar with a back button, four tabs
  const APP = !!window.AddisApp;
  const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[n]}"/></svg>`;
  const ICON = { here: icon('location-crosshairs'), swap: icon('sort-alt'), x: icon('cross-small') };
  // the licence of the map data asks for this credit, so it stays: small, in the corner of the map, and under Common questions
  const credit = '<a class="credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>';

  // ---------------------------------------------------------------- every touch shows: a ring where it landed, a word on what happened
  if (!APP) addEventListener('pointerdown', e => {
    // only the main buttons answer a touch, with a soft wave inside them
    const b = e.target.closest && e.target.closest('.btn,.bell,.ridecard'); if (!b || b.disabled) return;
    const q = b.getBoundingClientRect(), x = e.clientX - q.left, y = e.clientY - q.top, d = Math.hypot(Math.max(x, q.width - x), Math.max(y, q.height - y)) * 2, w = document.createElement('i');
    w.className = 'wave'; w.style.cssText = `width:${d}px;height:${d}px;left:${x - d / 2}px;top:${y - d / 2}px`; b.append(w); setTimeout(() => w.remove(), 600);
  }, true);
  const toastBox = $('#toast'); let toastT = 0;
  function toast(m) { toastBox.textContent = m; toastBox.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => toastBox.classList.remove('on'), 2600); }

  // ---------------------------------------------------------------- trip page
  function tripPage() {
    const view = $('#view');
    view.innerHTML = `<section class="ask"><h1>${t.ask}</h1><div class="fields">
      ${field('from', from, ICON.here, t.here)}${field('to', to, ICON.swap, t.swap)}</div><p class="said" role="status">${esc(said)}</p></section><div id="slot"></div><section class="pad" id="out"></section>`;
    wire($('.from'), i => { from = i; said = ''; go(); }); wire($('.to'), i => { to = i; go(); });
    $('.from .in').onclick = () => locate();
    $('.to .in').onclick = () => { [from, to] = [to, from]; said = ''; go(); turn(); toast(t.okSwap); };
    seat(); results();
  }
  // on a phone the map sits inside the page, on a wide screen beside it
  const road = st => { const o = []; for (let i = 1; i < st.length; i++) o.push(...X.way(st[i - 1], st[i])); return o; };
  const wide = matchMedia('(min-width:900px)'), mapBox = $('#map');
  function seat() { const s = $('#slot'); if (wide.matches || !s) $('main').append(mapBox); else s.append(mapBox); }
  wide.onchange = () => { seat(); dispatchEvent(new Event('resize')); };
  const lit = (n, q) => { const i = q ? n.toLowerCase().indexOf(q.toLowerCase()) : -1; return i < 0 ? esc(n) : esc(n.slice(0, i)) + '<mark>' + esc(n.slice(i, i + q.length)) + '</mark>' + esc(n.slice(i + q.length)); };
  const turn = () => { const b = $('.to .in'); if (b) b.classList.add('turned'); };
  const field = (k, v, icon, label) => `<div class="field ${k}"><input id="f-${k}" type="text" placeholder=" " autocomplete="off" autocapitalize="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="l-${k}" value="${v === null ? '' : esc(name(v))}"><label for="f-${k}">${t[k]}</label><button class="in" type="button" aria-label="${label}" title="${label}">${icon}</button><ul class="list" id="l-${k}" role="listbox" hidden></ul></div>`;
  function wire(box, pick) {
    const input = $('input', box), list = $('ul', box), old = input.value; let hits = [], sel = 0;
    const close = () => { list.hidden = true; input.setAttribute('aria-expanded', 'false'); };
    const draw = () => {
      list.innerHTML = hits.length ? hits.map((i, k) => `<li role="option" data-i="${i}" aria-selected="${k === sel}">${icon(i === saved('home') ? 'home' : i === saved('work') ? 'briefcase' : 'marker')}<b>${lit(name(i), input.value.trim())}</b> <small>${esc([lang === 'am' ? (P[i][1] ? P[i][0] : '') : P[i][1], hint(i)].filter(Boolean).join(', '))}</small></li>`).join('') : `<li class="none">${t.none}</li>`;
      list.hidden = false; input.setAttribute('aria-expanded', 'true');
    };
    // an empty box offers home, work, recent places and the big stations before anything is typed
    const offer = () => { sel = 0; const other = $$('.field input').find(x => x !== input); hits = [saved('home'), saved('work'), ...recent.flat().map(x => byId[x]), ...HUBS].filter((i, k, a) => i !== null && i !== undefined && a.indexOf(i) === k && !(other && other.value === name(i))).slice(0, 5); draw(); };
    input.onfocus = () => { input.select(); if (!input.value.trim()) offer(); };
    input.oninput = () => { if (!input.value.trim()) return offer(); sel = 0; hits = X.findPlaces(input.value, 14).filter((i, k, l) => l.findIndex(j => name(j) + hint(j) === name(i) + hint(i)) === k).slice(0, 6); draw(); };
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
  function locate(done, tell) {
    const busy = on => $$('.from .in,[data-here]').forEach(b => b.classList.toggle('busy', on));
    const say = m => { busy(m === t.locating); if (tell) return tell(m); said = m; const p = $('.said'); if (p) p.textContent = m; };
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
      out.innerHTML = (mine.length ? `<h2 class="head">${t.mine}</h2><ul class="mine">${mine.map((r, k) => `<li><a href="#/trip/${r[0]}/${r[1]}">${tripName(byId[r[0]], byId[r[1]])}</a><button type="button" data-k="${k}" aria-label="${t.remove}">${ICON.x}</button></li>`).join('')}</ul>` : '');
      $$('.mine button', out).forEach(b => { b.onclick = () => { const r = mine[b.dataset.k]; recent = recent.filter(x => x !== r); store.set('trips', recent); results(); toast(t.okGone); }; });
      return Map.city(from);
    }
    if (from === to) { out.innerHTML = `<p>${t.same}</p>`; return Map.city(from); }
    const list = X.trips(from, to);
    if (!list.length) { out.innerHTML = `<p>${t.noTrip}</p>`; return Map.city(from); }
    const key = [idOf(from), idOf(to)];
    recent = [key, ...recent.filter(r => r[0] !== key[0] || r[1] !== key[1])].slice(0, 6); store.set('trips', recent);
    const draw = () => {
      out.innerHTML = (list.length > 1 ? `<div class="ways"><h2>${t.ways(list.length)}</h2><p>${t.waysP}</p></div>` : '') + list.map((f, k) => tripCard(f, k)).join('');
      $$('.trip>button', out).forEach((b, k) => { b.onclick = () => { openTrip = k; draw(); }; });
      $$('[data-flip]', out).forEach(b => { b.onclick = () => { const e = b.dataset.flip === 'take' ? b.previousElementSibling : b.nextElementSibling, on = e.classList.toggle('all') ; if (b.dataset.flip === 'take') $$('a', e).forEach((a, i) => { a.hidden = !on && i >= 3; }); else e.hidden = !on; b.textContent = on ? b.dataset.less : b.dataset.more; b.setAttribute('aria-expanded', on); }; });
      Map.trip(list[openTrip]); bells();
      $$('.bell', out).forEach(b => { b.onclick = () => { if (b.getAttribute('aria-pressed') === 'true') Alarm.stop(); else Alarm.start(Object.assign(alarmJob(list[openTrip]), { k: openTrip })); }; });
    };
    draw();
  }
  const tripName = (a, b) => `${esc(name(a))} <span>${lang === 'am' ? 'ወደ' : 'to'}</span> ${esc(name(b))}`;
  // from what to what one changes: b a bus, r the train
  const isR = l => L[l.options[0].line][1] === 'R' ? 'r' : 'b', swapOf = f => { const r = f.legs.filter(l => !l.walk); return isR(r[0]) + isR(r[1]); };
  function tripCard(f, k) {
    const rides = f.legs.filter(l => !l.walk), stops = rides.reduce((a, l) => a + l.options[0].stops, 0), on = k === openTrip;
    return `<article class="trip${on ? ' open' : ''}"><button type="button" aria-expanded="${on}"><span class="marks"><em class="m-${f.mode}">${icon(f.mode === 'bus' ? 'bus-alt' : f.mode === 'rail' ? 'train' : 'route')}${t.mode[f.mode]}</em>${(f.best || []).map(b => `<em>${t.best[b]}</em>`).join('')}</span><span class="buses">${rides.map(l => plate(L[l.options[0].line])).join('<i></i>')}</span><span class="sum"><b>${f.changes === 1 ? esc(t.atP(name(f.at[0]), swapOf(f))) : f.changes ? t.change(f.changes) : t.direct}</b>${lang === 'am' ? '፣ ' : ', '}${t.sum(stops, Math.max(1, Math.round(f.km)))}${f.walk > .05 ? (lang === 'am' ? '፣ ' : ', ') + t.afoot(dist(f.walk)) : ''}</span></button>${on ? steps(f) : ''}</article>`;
  }
  // where one bus is left for another: both numbers and what to do, in a yellow box
  const some = l => l.options.slice(0, 2).map(o => plate(L[o.line])).join('') + (l.options.length > 2 ? '<em>…</em>' : '');
  const changeBox = (a, b) => `<div class="chg">${icon('sort-alt')}<div><b>${t.changeHere[isR(a) + isR(b)]}</b><span>${t.changeP}</span></div><p>${some(a)}${icon('arrow-left')}${some(b)}</p></div>`;
  // ---- "tell me when to get off": the ends of the rides of one trip, in the words of the chosen language
  function alarmJob(f) {
    const r = f.legs.filter(l => !l.walk), points = r.map((l, k) => { const o = l.options[0], st = X.dirs[o.d].stops, a = S[st[o.off]], b = S[st[o.off - 1]]; return { name: spot(st[o.off]), lat: a[0], lon: a[1], gap: +X.km(a, b).toFixed(3), one: o.off - o.on === 1, soon: t.alSoon(spot(st[o.off])), then: r[k + 1] ? t.changeHere[isR(l) + isR(r[k + 1])].replace(/^እዚህ /, 'ከዚያ ').replace(/ here$/, ' there') : t.alEnd }; });
    return { title: `${name(from)} – ${name(to)}`, hash: location.hash, lang, points, say: { on: t.alOn, wait: t.alWait, stop: t.alStop, left: t.alLeft('{n}', '{d}'), done: t.alDone('{n}'), m: t.m, km: t.km } };
  }
  const watchBar = $('#watch');
  Alarm.tell = s => {
    document.body.classList.toggle('watching', !!s && !s.fail);
    if (s && s.fail) { watchBar.hidden = true; watchBar.innerHTML = ''; toast(s.fail === 'off' ? t.alOff : s.fail === 'denied' ? t.alDenied : t.locFail); return bells(); }
    if (!s) { watchBar.hidden = true; watchBar.innerHTML = ''; return bells(); }
    const P0 = s.job.points, p = P0[Math.min(s.i || 0, P0.length - 1)];
    const head = s.done ? t.alDone(P0[P0.length - 1].name) : s.soon ? t.alSoon(p.name) : s.km === undefined ? t.alWait : t.alLeft(p.name, dist(s.km)), sub = s.done ? '' : s.soon ? p.then : Alarm.native ? t.alP : t.alOpen;
    watchBar.className = s.soon ? 'soon' : s.done ? 'done' : ''; watchBar.hidden = false;
    watchBar.innerHTML = `${icon('bell')}<div><b>${esc(head)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</div><button type="button">${s.done ? ICON.x : t.alStop}</button>`;
    $('button', watchBar).setAttribute('aria-label', t.alStop); $('button', watchBar).onclick = () => Alarm.stop(); bells();
  };
  // the button in the open trip follows what is going on
  function bells() { $$('.bell').forEach(b => { const on = !!Alarm.on && Alarm.on.hash === location.hash && +b.dataset.k === openTrip && Alarm.on.k === openTrip; b.setAttribute('aria-pressed', on); $('b', b).textContent = on ? t.alOn : t.al; }); }
  // the known place beside a stop ("near Wabe Shebelle Hotel"): one name like Mexico can be many stops
  const beside = k => { const n = NEAR.names[NEAR.stops[k]]; return n ? n[lang === 'am' ? 1 : 0] : ''; };
  const besideP = k => beside(k) ? `<p class="beside">${icon('marker')}${esc(beside(k))}</p>` : '';
  function steps(f) {
    let h = `<button type="button" class="bell" data-k="${openTrip}" aria-pressed="false">${icon('bell')}<span><b>${t.al}</b><small>${t.alP}</small></span></button>`; const ride = n => f.legs.slice(0, n).reverse().find(l => !l.walk);
    f.legs.forEach((l, n) => {
      const last = f.legs[n - 1], next = f.legs[n + 1], again = last && last.walk && S[last.from][2] === S[last.to][2];
      if (l.walk) {
        const same = S[l.from][2] === S[l.to][2];
        h += `<div class="leg walk"><i class="dot"></i><h3>${esc(spot(l.from))}</h3>${ride(n) && next ? changeBox(ride(n), next) : ''}<p class="onfoot">${icon('walking')}${t.walk(dist(l.km), same ? '' : esc(next && L[next.options[0].line][1] === 'R' ? t.station(spot(l.to)) : spot(l.to)))}</p></div>`; return;
      }
      const o = l.options, D = X.dirs[o[0].d], board = o.map(x => X.dirs[x.d].stops[x.on]), oneStop = board.every(b => beside(b) === beside(board[0])), mid = D.stops.slice(o[0].on + 1, o[0].off);
      h += `<div class="leg c-${L[o[0].line][1]}">${again ? '' : `<i class="dot"></i><h3>${esc(spot(l.from))}</h3>`}${last && !last.walk ? changeBox(last, l) : ''}${oneStop ? besideP(board[0]) : ''}<p>${o.length > 1 ? t.any : t.getOn}</p>
        <div class="take">${o.map((x, i) => { const d = X.dirs[x.d].stops; return `<a href="${lineUrl(x.line)}"${i > 2 ? ' hidden' : ''}>${plate(L[x.line])}<span>${esc(t.towards(spot(d[d.length - 1])))}${oneStop || !beside(board[i]) ? '' : `<small>${esc(beside(board[i]))}</small>`}</span></a>`; }).join('')}</div>${o.length > 3 ? `<button class="link" type="button" data-flip="take" data-more="${t.more(o.length - 3)}" data-less="${t.less}">${t.more(o.length - 3)}</button>` : ''}
        <p class="off">${esc(o.length > 1 ? t.offP(spot(l.to)) : t.offAt(spot(l.to), o[0].stops))}</p>${o.length === 1 ? besideP(X.dirs[o[0].d].stops[o[0].off]) : ''}${mid.length && o.length === 1 ? `<button class="link" type="button" data-flip="mid" data-more="${t.showStops}" data-less="${t.hideStops}" aria-expanded="false">${t.showStops}</button><ol class="mid" hidden>${mid.map(s => `<li>${esc(spot(s))}</li>`).join('')}</ol>` : ''}</div>`;
    });
    return `<div class="steps">${h}<div class="leg end"><i class="dot"></i><h3>${esc(name(to))}</h3><p>${t.arrive}</p></div></div>`;
  }

  // ---------------------------------------------------------------- lines
  const order = L.map((l, i) => i).sort((a, b) => { const n = i => parseInt(L[i][0]) || 900, w = 'ASR'; return w.indexOf(L[a][1]) - w.indexOf(L[b][1]) || n(a) - n(b) || L[a][0].localeCompare(L[b][0]); });
  // either company's bus may come on a City Bus line: a small red one for Anbessa, a small blue one for Sheger
  const pair = l => l[1] === 'R' ? '' : `<i class="pair" role="img" aria-label="${t.either}">${icon('bus-alt')}${icon('bus-alt')}</i>`;
  const row = i => { const e = ends(i); return `<a href="${lineUrl(i)}">${plate(L[i])}<span>${esc(e[0])} – ${esc(e[1])}<small>${pair(L[i])}${owner(L[i])}${lang === 'am' ? '፣ ' : ', '}${t.stopsN(L[i][2][0].length)}</small></span></a>`; };
  const at = P.map(() => new Set()); X.dirs.forEach(d => d.stops.forEach(s => at[S[s][2]].add(d.line)));
  // ---- corrections from riders, by e-mail
  const MAIL = 'tesfutilahun33@gmail.com';
  const fixLink = ref => `<a class="fixl" href="#/fix${ref ? '/' + ref : ''}">${icon('comment-alt')}<span><b>${t.fixL}</b><small>${t.fixLP}</small></span></a>`;
  function fixPage(what, id) {
    const li = what === 'line' ? keyed[id] : undefined, pi = what === 'terminal' || what === 'place' ? byId[id] : undefined; let k = what === 'terminal' ? 'term' : what === 'line' ? 'num' : what === 'place' ? 'stop' : '';
    $('#view').innerHTML = `<section class="wrap fixpage"><h1>${t.fixH}</h1><p>${t.fixP}</p><form id="fix" novalidate><h2 id="fk">${t.fixWhat}</h2><div class="kinds" role="group" aria-labelledby="fk">${Object.keys(t.fixK).map(x => `<button type="button" data-k="${x}" aria-pressed="${x === k}">${t.fixK[x]}</button>`).join('')}</div>
      <label><span>${t.fixWhere}</span><input id="fw" type="text" maxlength="60" autocomplete="off" placeholder="${t.fixWhereE}" value="${esc(li !== undefined ? L[li][0] : pi !== undefined ? name(pi) : '')}"></label><label><span>${t.fixText}</span><textarea id="ft" rows="4" maxlength="600" placeholder="${t.fixTextE}"></textarea></label><p class="fixsay" role="alert"></p><button class="btn wide" type="submit">${t.fixSend}</button></form><div id="fixdone" hidden></div></section>`;
    $$('.kinds button').forEach(b => { b.onclick = () => { k = b.dataset.k; $$('.kinds button').forEach(x => x.setAttribute('aria-pressed', x === b)); }; });
    $('#fix').onsubmit = e => {
      e.preventDefault(); const w = $('#fw').value.trim(), x = $('#ft').value.trim(); if (!x) { $('.fixsay').textContent = t.fixNeed; $('#ft').focus(); return; } $('.fixsay').textContent = '';
      const sub = `${t.fixSub}${w ? '፦ ' + w : ''}`.replace('፦', lang === 'am' ? '፦' : ':'), body = [k && `${t.fixWhat} ${t.fixK[k]}`, w && `${t.fixWhere} ${w}`, `${t.fixText}\n${x}`, `(${APP ? 'Android' : 'web'}, ${BUS.date}${what ? `, ${what} ${id}` : ''})`].filter(Boolean).join('\n\n');
      const go = document.createElement('a'); go.href = `mailto:${MAIL}?subject=${encodeURIComponent(sub)}&body=${encodeURIComponent(body.replace(/\n/g, '\r\n'))}`; go.click();
      const d = $('#fixdone'); d.hidden = false; d.innerHTML = `<b>${t.fixOpen}</b><p>${t.fixNo} <span class="ml">${MAIL}</span></p><button type="button">${t.fixCopy}</button>`;
      $('button', d).onclick = async () => { try { await navigator.clipboard.writeText(body); } catch (z) { const f = document.createElement('textarea'); f.value = body; document.body.append(f); f.select(); document.execCommand('copy'); f.remove(); } toast(t.fixCopied); };
    };
  }
  function linesPage() {
    $('#view').innerHTML = `<section class="pad"><div class="find">${icon('search')}<input id="q" type="text" autocomplete="off" aria-label="${t.findLine}" placeholder="${t.findLine}" value="${esc(lineText)}"></div>
      <div class="who">${['', 'C', 'R', 'G'].map(k => `<button type="button" data-w="${k}" aria-pressed="${who === k}">${k === '' ? t.all : t[k]}</button>`).join('')}</div><p class="two2">${t.two}</p><div class="rows" id="rows"></div></section>`;
    const draw = () => {
      const q = lineText.trim().toLowerCase(); let list = order;
      if (q) {
        const num = order.filter(i => L[i][0].toLowerCase() === q), pre = order.filter(i => L[i][0].toLowerCase().startsWith(q) && !num.includes(i));
        const pl = /^\d+$/.test(q) ? [] : X.findPlaces(q, 1); list = [...new Set([...num, ...pre, ...pl.flatMap(p => order.filter(i => at[p].has(i)))])];
      }
      list = list.filter(i => !who || kind(L[i]) === who); $('.two2').hidden = who === 'R' || who === 'G';
      $('#rows').innerHTML = who === 'G' ? green() : list.length ? list.map(row).join('') + (who || q ? '' : green()) : `<p>${t.noLine}</p>`;
    };
    $('#q').oninput = e => { lineText = e.target.value; draw(); };
    $$('.who button').forEach(b => { b.onclick = () => { who = b.dataset.w; $$('.who button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }; });
    draw(); seat(); Map.city(null);
  }
  function linePage(i) {
    let d = 0; const l = L[i];
    const draw = () => {
      const s = l[2][d];
      $('#view').innerHTML = `<section class="line-top o-${l[1]}"><a class="link back" href="#/lines">${icon('arrow-left')}${t.back}</a>${star(i)}<div class="line-head">${plate(l)}<div><h1>${esc(ends(i)[0])} – ${esc(ends(i)[1])}</h1><p>${l[1] === 'R' ? owner(l) : `<span class="comp"><span class="ca">${icon('bus-alt')}${t.anb}</span><span class="cs">${icon('bus-alt')}${t.shg}</span></span><small>${t.either}</small>`}</p></div></div><div class="ride">${Scene.pic(l[1], esc(l[0]), l[0])}</div></section><div id="slot"></div><section class="pad">
        <div class="dirs">${l[2].map((x, k) => `<button type="button" aria-pressed="${k === d}">${esc(t.towards(spot(x[x.length - 1])))}</button>`).join('')}</div>
        <ol class="stops c-${l[1]}">${s.map(x => `<li><a href="#/place/${idOf(S[x][2])}">${esc(spot(x))}${beside(x) ? `<small>${esc(beside(x))}</small>` : ''}</a></li>`).join('')}</ol>${fixLink('line/' + key(i))}</section>`;
      $$('.dirs button').forEach((b, k) => { b.onclick = () => { d = k; draw(); }; });
      wireStar(); seat(); Map.line(l, s);
    };
    draw();
  }
  // ---- terminals: the places where lines begin and end
  const ending = (() => {
    const o = {}, end = (p, k, d) => { const e = o[p] = o[p] || { leave: [], come: [], n: new Set() }; e[k].push(d); e.n.add(d.line); };
    X.dirs.forEach(d => { end(S[d.stops[0]][2], 'leave', d); end(S[d.stops[d.stops.length - 1]][2], 'come', d); });
    return o;
  })();
  const terms = Object.keys(ending).map(Number).filter(i => P[i][0]).sort((x, y) => ending[y].n.size - ending[x].n.size);
  const goes = i => { const to = [...new Set(ending[i].leave.map(d => S[d.stops[d.stops.length - 1]][2]))].filter(p => name(p)).slice(0, 3).map(name); return to.length ? t.towards(to.join(lang === 'am' ? '፣ ' : ', ')) : ''; };
  const busN = i => [...ending[i].n].filter(k => L[k][1] !== 'R').length;   // how many bus lines, the train not counted
  let termText = '';
  function terminalsPage() {
    $('#view').innerHTML = `<section class="pad"><h1 class="th">${t.terms}</h1><p class="tp">${t.termsP}</p><div class="find">${icon('search')}<input id="q" type="text" autocomplete="off" aria-label="${t.findTerm}" placeholder="${t.findTerm}" value="${esc(termText)}"></div>${fixLink('')}<div class="rows terms" id="rows"></div></section>`;
    const draw = () => {
      const q = termText.trim(), list = q ? X.findPlaces(q, 12).filter(i => ending[i] && P[i][0]) : terms.filter(i => ending[i].n.size > 1);
      $('#rows').innerHTML = list.length ? list.map(i => `<a href="#/terminal/${idOf(i)}"><span class="tn">${icon(busN(i) ? 'bus-alt' : 'train')}</span><span>${esc(name(i))}<small>${esc([hint(i), goes(i)].filter(Boolean).join(lang === 'am' ? '፣ ' : ', ') || t.termN(ending[i].n.size))}</small></span><b class="tc">${busN(i) ? t.busN(busN(i)) : t.R}</b></a>`).join('') : `<p>${t.noTerm}</p>`;
    };
    $('#q').oninput = e => { termText = e.target.value; draw(); };
    draw(); seat(); Map.city(null);
  }
  let termTab = 'leave';
  function terminalPage(i) {
    const e = ending[i] || { leave: [], come: [], n: new Set() }, first = d => d.stops[0], last = d => d.stops[d.stops.length - 1], rank = d => order.indexOf(d.line);
    const once = (l, k) => { const seen = new Set(); return l.slice().sort((x, y) => rank(x) - rank(y)).filter(d => { const v = d.line + '|' + S[k(d)][2]; return !seen.has(v) && seen.add(v); }); };
    const there = d => d.stops.find(s => S[s][2] === i);
    const tabs = { leave: once(e.leave, last), come: once(e.come, first), pass: once(X.dirs.filter(d => at[i].has(d.line) && !e.n.has(d.line) && there(d) !== undefined), last) };
    if (!tabs[termTab].length) termTab = Object.keys(tabs).find(k => tabs[k].length) || 'leave';
    const line = (d, k) => { const s = k === 'come' ? last(d) : k === 'leave' ? first(d) : there(d), w = k === 'come' ? t.fromP(spot(first(d))) : t.towards(spot(last(d))); return `<a href="${lineUrl(d.line)}">${plate(L[d.line])}<span>${esc(w)}${beside(s) ? `<small>${esc(beside(s))}</small>` : ''}</span></a>`; };
    // a line that passes goes both ways: its number once, the two ways under it
    const byLine = l => [...new Set(l.map(d => d.line))].map(n => { const w = l.filter(d => d.line === n); return w.length < 2 ? line(w[0], 'pass') : `<a href="${lineUrl(n)}" class="ways2">${plate(L[n])}<span>${w.map(d => `<span>${esc(t.towards(spot(last(d))))}${beside(there(d)) ? `<small>${esc(beside(there(d)))}</small>` : ''}</span>`).join('')}</span></a>`; }).join('');
    const h = hint(i), count = k => new Set(tabs[k].map(d => d.line)).size;
    $('#view').innerHTML = `<div id="slot"></div><section class="pad"><h1 class="th">${esc(name(i))}</h1>${h ? `<p>${esc(h)}</p>` : ''}<div class="dirs tabs3">${Object.keys(tabs).map(k => `<button type="button" data-k="${k}" aria-pressed="${k === termTab}">${t[k]} <b>${count(k)}</b></button>`).join('')}</div><div class="rows" id="rows"></div><a class="btn wide" style="margin-top:18px" href="#/trip/${idOf(i)}/">${t.fromHere}</a>${fixLink('terminal/' + idOf(i))}</section>`;
    const draw = () => { $('#rows').innerHTML = (termTab === 'pass' ? byLine(tabs.pass) : tabs[termTab].map(d => line(d, termTab)).join('')) || `<p>${t.noneHere}</p>`; };
    $$('.tabs3 button').forEach(b => { b.onclick = () => { termTab = b.dataset.k; $$('.tabs3 button').forEach(x => x.setAttribute('aria-pressed', x === b)); draw(); }; });
    draw(); seat(); Map.place(i);
  }
  function placePage(i) {
    const h = hint(i);
    $('#view').innerHTML = `<div id="slot"></div><section class="pad"><h1>${esc(name(i))}</h1>${h ? `<p>${esc(h)}</p>` : ''}<div class="two" style="margin-top:14px"><a class="btn" href="#/trip/${idOf(i)}/">${t.fromHere}</a><a class="btn" href="#/trip//${idOf(i)}">${t.toHere}</a></div><h2 class="head">${t.stopsAt}</h2><div class="rows">${order.filter(k => at[i].has(k)).map(row).join('')}</div>${fixLink('place/' + idOf(i))}</section>`;
    seat(); Map.place(i);
  }

  // ---------------------------------------------------------------- saved lines
  const key = i => L[i][1] + L[i][0], keyed = {}; L.forEach((l, i) => { keyed[key(i)] = i; });
  const star = i => `<button type="button" class="star" data-star="${key(i)}" aria-pressed="${favs.includes(key(i))}">${icon('star-line')}${icon('star')}<span>${favs.includes(key(i)) ? t.faved : t.fav}</span></button>`;
  function wireStar() { $$('[data-star]').forEach(b => { b.onclick = () => { const k = b.dataset.star; favs = favs.includes(k) ? favs.filter(x => x !== k) : [k, ...favs]; store.set('fav', favs); const on = favs.includes(k); b.setAttribute('aria-pressed', on); $('span', b).textContent = on ? t.faved : t.fav; toast(on ? t.okFav : t.okUnfav); }; }); }

  // ---------------------------------------------------------------- home page
  const named = n => P.findIndex(p => p[0] === n && p[3] === Math.max(...P.filter(q => q[0] === n).map(q => q[3])));
  const HUBS = ['Megenagna', 'Mexico', 'Piassa', 'Merkato', 'Bole', 'Tor Hailoch', 'Kality'].map(named).filter(i => i >= 0);
  const nOf = k => L.filter(l => l[1] === k).length, big = n => n.toLocaleString('en-US');
  let planMode = 'trip';
  function mode(m) { planMode = m; $$('[data-mode]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m)); $('.bynum').hidden = m !== 'num'; $('.bytrip').hidden = m !== 'trip'; $('.byask').hidden = m !== 'ask'; if (m === 'num') hits(); }
  // exact number first, then those that begin with it; if none, the nearest numbers
  function byNumber(q) {
    q = q.toLowerCase().replace(/^(sh|ab)\s*(?=\d)/, '').replace(/[^a-z0-9-]/g, ''); if (!q) return { list: [], none: false };
    const is = i => L[i][0].toLowerCase(), list = [...order.filter(i => is(i) === q), ...order.filter(i => is(i) !== q && is(i).startsWith(q))];
    if (list.length) return { list, none: false };
    const n = parseInt(q.replace(/\D/g, '')); return { list: isNaN(n) ? [] : order.filter(i => /^\d/.test(L[i][0])).sort((a, b) => Math.abs(parseInt(L[a][0]) - n) - Math.abs(parseInt(L[b][0]) - n)), none: true };
  }
  function hits() {
    const q = $('#num').value.trim(), r = byNumber(q);
    $('#hits').innerHTML = !q ? `<p class="small">${t.numHint}</p><div class="nums">${['A78', 'A126', 'A105', 'A52', 'A1'].filter(k => keyed[k] !== undefined).map(k => `<button type="button" data-num="${L[keyed[k]][0]}">${plate(L[keyed[k]])}</button>`).join('')}</div>` : (r.none ? `<p class="small">${esc(t.numNone(q))}</p>` : '') + `<div class="rows">${r.list.slice(0, 3).map(row).join('')}</div>` + (r.list.length > 3 || !r.list.length ? `<a class="link" href="#/lines" id="morenum">${t.numAll}</a>` : '');
    $$('[data-num]').forEach(b => { b.onclick = () => { $('#num').value = b.dataset.num; hits(); }; });
    if ($('#morenum')) $('#morenum').onclick = () => { lineText = r.none ? '' : q; who = ''; };
  }
  let hub = 0;
// on the map picture, 600 by 690: the middle of each place, its top and the line its name stands on
  const PIN = [[456, 158, 304], [300, 196, 394], [300, 62, 190], [112, 196, 308], [486, 346, 506], [120, 404, 530], [346, 500, 652]];
  const SHOW = ['A78', 'A105', 'RE-W', 'A126', 'A10', 'A52', 'RS-N', 'A28', 'A56', 'A1'].map(k => L.findIndex(l => l[1] + l[0] === k)).filter(i => i >= 0);
  function deck(k) {
    $$('[data-ride]').forEach(b => b.setAttribute('aria-pressed', b.dataset.ride === k));
    let bus = 0; $('#deck').innerHTML = SHOW.filter(i => !k || kind(L[i]) === k).map(i => { const l = L[i], e = ends(i), d = X.dirs.find(x => x.line === i); const look = l[1] === 'R' ? 'R' : bus++ % 2 ? 'S' : 'A'; return `<a class="ridecard r-${look}" href="${lineUrl(i)}"><span class="tags"><b>${esc(number(l))}</b><span>${t.stopsN(l[2][0].length)}</span><i>${icon('arrow-up-right')}</i></span><strong><span>${esc(e[0])}</span><span>${esc(e[1])}</span></strong><span class="stage">${Scene.angled(look, esc(l[1] === 'R' ? (lang === 'am' ? 'ባቡር' : l[0]) : l[0]), l[0])}</span><span class="foot"><span>${owner(l)}</span><span>${t.kmN(Math.round(d.at[d.at.length - 1]))}</span></span></a>`; }).join('') + (k && k !== 'G' ? '' : `<div class="ridecard r-G"><span class="tags"><b>${t.soon}</b></span><strong><span>${t.G}</span></strong><span class="stage">${Scene.angled('G', lang === 'am' ? 'በቅርቡ' : 'SOON', '')}</span><span class="foot"><span>${t.soonP}</span></span></div>`);
    $('#deck').scrollLeft = 0;
  }
  const homeIcon = icon('home'), workIcon = icon('briefcase');
  const saved = k => me[k] !== undefined && byId[me[k]] !== undefined ? byId[me[k]] : null;
  function homePage() {
    from = to = null; said = '';
    const h = new Date().getHours(), night = h >= 19 || h < 6, H = saved('home'), W = saved('work');
    $('#view').innerHTML = `<section class="hero${night ? ' night' : ''}">${Scene.city(...(lang === 'am' ? ['መገናኛ', 'ጀሞ'] : ['MEGENAGNA', 'JEMO']))}<div class="wrap"><div class="say"><h1>${me.name ? esc(t.hi(me.name)) : t.hero}</h1><p>${t.lead(L.length, big(S.length))}</p></div>
      <div class="plan"><div class="seg" role="group"><button type="button" data-mode="trip">${t.byTrip}</button><button type="button" data-mode="num">${t.byNum}</button><button type="button" data-mode="ask">${t.byAsk}</button></div><form class="byask" hidden><div class="numbox"><label for="ask0">${t.askQ}</label><input id="ask0" type="text" autocomplete="off" enterkeyhint="search" placeholder="${t.askEg}"></div><p class="small">${t.askHint}</p><div class="exs">${t.ex.slice(0, 2).map(e => `<button type="button" data-ex="${esc(e)}">${esc(e)}</button>`).join('')}</div><button class="btn" type="submit">${t.find}</button></form><form class="bynum" hidden><div class="numbox"><label for="num">${t.numIn}</label><input id="num" type="text" inputmode="text" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${t.numEg}"></div><div id="hits" aria-live="polite"></div></form><form class="bytrip"><div class="fields">${field('from', null, ICON.here, t.here)}${field('to', null, ICON.swap, t.swap)}</div><div class="quick">${H === null ? `<a href="#/saved">${homeIcon}${t.addHome}</a>` : `<button type="button" data-to="${H}">${homeIcon}${t.homeP}</button>`}${W === null ? `<a href="#/saved">${workIcon}${t.addWork}</a>` : `<button type="button" data-to="${W}">${workIcon}${t.workP}</button>`}</div><button class="btn wide" type="submit">${t.find}</button><p class="said" role="status"></p></form></div></div></section>
      <section class="rides"><div class="wrap ridehead"><h2>${t.rideH}</h2><div class="pills">${['', 'C', 'R', 'G'].map(k => `<button type="button" data-ride="${k}" aria-pressed="${k === ''}">${k ? `<i class="d-${k}"></i>` : ''}${k === '' ? t.all : t[k]}</button>`).join('')}</div></div><div class="deck" id="deck" tabindex="0" role="group" aria-label="${t.rideH}"></div></section>
      <section class="wrap boardband"><div class="crossing"><div class="citymap">${Scene.crossing()}${HUBS.map((i, k) => `<button type="button" data-hub="${k}" style="left:${(PIN[k][0] / 6).toFixed(1)}%;top:${(PIN[k][1] / 6.9).toFixed(1)}%;height:${((PIN[k][2] - PIN[k][1]) / 6.9).toFixed(1)}%"><span>${icon('marker')}${esc(name(i))}</span></button>`).join('')}</div><h2>${t.atH}</h2></div><div class="boardside"><h2>${t.board}</h2><div id="board"></div></div></section>
      <section class="net"><div class="wrap"><div class="nethead"><h2>${t.netH}</h2><p>${t.netP}</p><div class="who dark">${['C', 'R'].map(k => `<button type="button" data-net="${k}" aria-pressed="true" class="k-${k === 'C' ? 'A' : k}">${t[k]}</button>`).join('')}</div><dl><div><dt>${t.lines}</dt><dd>${L.length}</dd></div><div><dt>${t.nStops}</dt><dd>${big(S.length)}</dd></div><div><dt>${t.nPlaces}</dt><dd>${P.filter(p => p[0]).length}</dd></div></dl></div><div id="netmap"></div></div></section>
      <section class="askband"><div class="wrap"><div><h2>${t.askH}</h2><p>${t.askP}</p></div><form class="askform"><input id="ask1" type="text" autocomplete="off" aria-label="${t.askH}" placeholder="${t.askIn}"><button class="btn" type="submit">${t.send}</button><div class="exs">${t.ex.map(e => `<button type="button" data-ex="${esc(e)}">${esc(e)}</button>`).join('')}</div></form></div></section>`;
    const set = (k, i) => { if (k === 'from') from = i; else to = i; $('#f-' + k).value = name(i); $('.' + k + ' .list').hidden = true; if (from !== null && to !== null) go(); else $('#f-' + (k === 'from' ? 'to' : 'from')).focus(); };
    wire($('.from'), i => set('from', i)); wire($('.to'), i => set('to', i));
    $('.from .in').onclick = () => locate(i => set('from', i));
    $('.to .in').onclick = () => { [from, to] = [to, from]; $('#f-from').value = from === null ? '' : name(from); $('#f-to').value = to === null ? '' : name(to); $('.to .in').classList.toggle('turned'); if (from !== null || to !== null) toast(t.okSwap); };
    $$('[data-to]').forEach(b => { b.onclick = () => set('to', +b.dataset.to); });
    $('.bytrip').onsubmit = e => { e.preventDefault(); if (from !== null && to !== null) go(); else { $('.plan .said').textContent = t.pick; $('#f-' + (from === null ? 'from' : 'to')).focus(); } };
    $$('[data-hub]').forEach(b => { b.onclick = () => { hub = +b.dataset.hub; board(); }; });
    $$('[data-ride]').forEach(b => { b.onclick = () => deck(b.dataset.ride); });
    $('.askform').onsubmit = e => { e.preventDefault(); toAsk($('#ask1').value); }; $('.byask').onsubmit = e => { e.preventDefault(); if ($('#ask0').value.trim()) toAsk($('#ask0').value); else $('#ask0').focus(); }; $$('.exs button').forEach(b => { b.onclick = () => toAsk(b.dataset.ex); });
    $$('[data-mode]').forEach(b => { b.onclick = () => { mode(b.dataset.mode); $({ num: '#num', ask: '#ask0', trip: '#f-from' }[b.dataset.mode]).focus(); }; });
    $('#num').oninput = hits; $('.bynum').onsubmit = e => { e.preventDefault(); const a = $('#hits a'); if (a && $('#num').value.trim()) location.hash = a.getAttribute('href'); };
    if (window.IntersectionObserver) new IntersectionObserver((e, o) => { const h = $('.hero'); if (!h) return o.disconnect(); const seen = e[e.length - 1].isIntersecting; h.classList.toggle('rest', !seen); Sound.show(seen); }).observe($('.hero'));
    if (window.IntersectionObserver) new IntersectionObserver((e, o) => { const m = $('.citymap'); if (!m) return o.disconnect(); m.classList.toggle('still', !e[e.length - 1].isIntersecting); }).observe($('.citymap'));
    mode(planMode); deck(''); board(); netMap(); speaker();
  }
  // the street can be heard, softly, and only after a tap on the speaker
  function speaker() {
    if (!Sound.ok) return; const b = document.createElement('button'); b.type = 'button'; b.id = 'snd'; $('.hero').append(b);
    const face = () => { b.innerHTML = icon(Sound.playing ? 'volume' : 'volume-mute'); b.setAttribute('aria-pressed', Sound.playing); b.setAttribute('aria-label', Sound.playing ? t.sndOff : t.sndOn); b.title = b.getAttribute('aria-label'); };
    Sound.clock = () => { const x = $('.b1'), a = x && x.getAnimations ? x.getAnimations()[0] : null; return a && a.currentTime !== null ? a.currentTime : null; };
    b.onclick = async () => { if (Sound.playing) { Sound.off(); return face(); } const p = Sound.on(); face(); b.classList.add('busy'); try { await p; toast(t.okSnd); } catch (e) { Sound.off(); face(); } b.classList.remove('busy'); };
    face(); if (Sound.playing) Sound.show(true);
    // ready before the tap, unless the phone is saving data
    if (!(navigator.connection && navigator.connection.saveData)) (window.requestIdleCallback || (f => setTimeout(f, 1500)))(() => Sound.prepare().catch(() => {}), { timeout: 4000 });
  }
  document.addEventListener('visibilitychange', () => Sound.show(!document.hidden && !!$('.hero:not(.rest)')));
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
    const taken = [], names = P.map((p, i) => i).filter(i => P[i][1] && (P[i][3] >= 6 || HUBS.includes(i))).sort((a, b) => (HUBS.includes(b) - HUBS.includes(a)) || P[b][3] - P[a][3]).map(i => { const q = X.stopsOf[i].map(xy), x = q.reduce((a, p) => a + p[0], 0) / q.length, y = q.reduce((a, p) => a + p[1], 0) / q.length, px = (x - v[0]) / v[2] * 100, py = (y - v[1]) / v[3] * 100, w = (name(i).length * (lang === 'am' ? .8 : .56) + 1.5) * (narrow ? 3.7 : 1.9), hh = narrow ? 7 : 5; if (px < w / 2 || px > 100 - w / 2 || py < 3 || py > 96 || taken.some(o => Math.abs(o[0] - px) < (o[2] + w) / 2 && Math.abs(o[1] - py) < hh)) return ''; taken.push([px, py, w]); return `<a href="#/place/${idOf(i)}" class="${HUBS.includes(i) ? 'hub' : ''}" style="left:${px}%;top:${py}%">${esc(name(i))}</a>`; }).join('');
    box.style.aspectRatio = v[2] + '/' + v[3];
    box.innerHTML = `<svg viewBox="${v.join(' ')}" aria-hidden="true">${g}<path class="dots" d="${dots}"/></svg>${names}${credit}`;
    $$('[data-net]').forEach(b => { b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); (b.dataset.net === 'C' ? ['A', 'S'] : ['R']).forEach(k => { $('.nk-' + k, box).style.opacity = on ? '' : 0; }); }; });
  }

  // ---------------------------------------------------------------- my page
  let accNew = true;
  const pretty = p => '0' + p.slice(4, 7) + ' ' + p.slice(7, 9) + ' ' + p.slice(9, 11) + ' ' + p.slice(11);
  function accountCard() {
    if (!Account.on) return '';
    const u = Account.user;
    if (u) return `<div class="acc in">${icon('check-circle')}<div><b>${t.accAs} ${pretty(u.phone)}</b></div><button type="button" id="accout">${t.accOut}</button><button type="button" id="accdel" class="link">${t.accDel}</button><p class="accsay" role="alert"></p></div>`;
    return `<form class="acc" id="acc" novalidate><h2>${t.accH}</h2><p>${t.accP}</p><div class="seg two" role="group"><button type="button" data-acc="1" aria-pressed="${accNew}">${t.accNew}</button><button type="button" data-acc="" aria-pressed="${!accNew}">${t.accIn}</button></div>
      <label><span>${t.accPhone}</span><input id="accphone" name="username" type="tel" inputmode="tel" autocomplete="username" maxlength="17" placeholder="09"></label><label><span>${t.accPass}</span><span class="pw"><input id="accpass" name="password" type="password" autocomplete="${accNew ? 'new' : 'current'}-password" maxlength="100"><button type="button" id="accshow">${t.accShow}</button></span></label>
      <p class="accsay" role="alert"></p><button class="btn wide" type="submit">${accNew ? t.accNew : t.accIn}</button>${accNew ? `<p class="small">${t.accNote}</p>` : ''}</form>`;
  }
  function wireAccount() {
    const f = $('#acc'), tell = e => { const p = $('.accsay'); if (p) p.textContent = t.accErr[e] || (typeof e === 'string' && e.length > 12 ? e : t.accErr.other); };
    if (f) {
      $$('[data-acc]', f).forEach(b => { b.onclick = () => { const p = $('#accphone').value; accNew = !!b.dataset.acc; savedPage(); $('#accphone').value = p; }; });
      $('#accshow').onclick = () => { const i = $('#accpass'); i.type = i.type === 'password' ? 'text' : 'password'; };
      f.onsubmit = async e => {
        e.preventDefault(); const p = $('#accphone').value, w = $('#accpass').value, b = $('.btn', f); if (b.disabled) return;
        if (!Account.phone(p)) return tell(t.accBad); if (w.length < 6) return tell(t.accShort);
        $('.accsay').textContent = ''; b.disabled = true;
        try { await Account.enter(accNew, p, w); toast(t.accOk); if (location.hash === '#/saved') savedPage(); } catch (x) { b.disabled = false; tell(x); }
      };
    }
    if ($('#accout')) $('#accout').onclick = async e => { e.target.disabled = true; try { await Account.leave(); savedPage(); } catch (x) { e.target.disabled = false; tell(x); } };
    if ($('#accdel')) $('#accdel').onclick = async e => { const b = e.target; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = t.accSure; return; } b.disabled = true; try { await Account.remove(); savedPage(); toast(t.accGone); } catch (x) { b.disabled = false; tell(x); } };
  }
  function savedPage() {
    from = saved('home'); to = saved('work');
    const mine = recent.filter(r => byId[r[0]] !== undefined && byId[r[1]] !== undefined), fl = favs.filter(k => keyed[k] !== undefined).map(k => keyed[k]);
    $('#view').innerHTML = `<section class="wrap page"><h1>${t.meH}</h1><p class="lead">${t.meP}</p>${accountCard()}<div class="mecols"><div class="card"><label class="nm"><span>${t.name}</span><input id="nm" type="text" maxlength="24" autocomplete="off" value="${esc(me.name || '')}"></label>
      <div class="set">${homeIcon}${field('from', from, ICON.x, t.remove).replace(`>${t.from}</label>`, `>${t.homeP}</label>`)}</div><div class="set">${workIcon}${field('to', to, ICON.x, t.remove).replace(`>${t.to}</label>`, `>${t.workP}</label>`)}</div>
      ${from !== null && to !== null ? `<div class="two"><a class="btn" href="#/trip/${idOf(from)}/${idOf(to)}">${t.goWork}</a><a class="btn line" href="#/trip/${idOf(to)}/${idOf(from)}">${t.goHome}</a></div>` : ''}<p class="small">${Account.user ? t.accKeep : t.private}</p></div>
      <div><div class="head"><h2>${t.mine}</h2>${mine.length ? `<button type="button" class="link" id="clr">${t.clear}</button>` : ''}</div>${mine.length ? `<ul class="mine">${mine.map(r => `<li><a href="#/trip/${r[0]}/${r[1]}">${tripName(byId[r[0]], byId[r[1]])}</a></li>`).join('')}</ul>` : `<p class="empty">${t.recNone}</p>`}
      <div class="head" style="margin-top:32px"><h2>${t.favH}</h2></div>${fl.length ? `<div class="rows">${fl.map(row).join('')}</div>` : `<p class="empty">${t.favNone}</p>`}</div></div></section>`;
    wireAccount();
    const keep = (k, v) => { if (v === null) delete me[k]; else me[k] = v; store.set('me', me); savedPage(); toast(v === null ? t.okGone : k === 'home' ? t.okHome : t.okWork); };
    wire($('.from'), i => keep('home', idOf(i))); wire($('.to'), i => keep('work', idOf(i)));
    $('.from .in').onclick = () => keep('home', null); $('.to .in').onclick = () => keep('work', null);
    $('#nm').oninput = e => { const v = e.target.value.trim(); if (v) me.name = v; else delete me.name; store.set('me', me); };
    if ($('#clr')) $('#clr').onclick = () => { recent = []; store.set('trips', recent); savedPage(); toast(t.okGone); };
  }

  // ---------------------------------------------------------------- ask: answers come from the list of lines, on the phone
  let talk = [], pending = '';
  function toAsk(q) { if (!q.trim()) return; pending = q; if (location.hash === '#/help') route(); else location.hash = '#/help'; }
  const STOP = /^(the|a|an|how|do|does|i|im|i'm|am|to|get|go|goes|going|want|wanna|need|like|would|reach|which|what|bus|buses|line|route|number|no|from|at|in|for|me|my|is|there|can|could|take|please|where|now|ቁጥር|አውቶቡስ|ባስ|የሚሄድ|የሚሄደው|የሚሄዱ|የትኛው|ነው|ነኝ|ያለሁት|መስመር|እንዴት|ልሂድ|መሄድ|ለመሄድ|መድረስ|እፈልጋለሁ|እፈልጋለው|ፈልጌ|ፈልጌነበር|ነበር|ይሄዳል|እሄዳለሁ|ምን|ልያዝ|እይዛለሁ|እባክህ|እባክሽ|አሁን|እኔ|ወደ|ከ|ድረስ|አለ)$/i;
  const words = text => text.replace(/[?!.,፣።፤"“”]/g, ' ').split(/\s+/).filter(x => x && !STOP.test(x));
  // the longest run of words that is a place, and the words that are left
  function seek(w) {
    for (let n = Math.min(4, w.length); n > 0; n--) for (let i = 0; i + n <= w.length; i++) {
      const part = w.slice(i, i + n).join(' '), forms = [part, part.replace(/^(ከ|ለ|በ|ወደ)/, '')].filter(x => x.length > 1);
      for (const f of forms) { const p = X.findPlaces(f, 1)[0]; if (p === undefined) continue; const q = X.fold(f).replace(/ /g, ''), ok = [P[p][0], P[p][1], ...P[p][4]].filter(Boolean).some(z => { const m = X.fold(z).replace(/ /g, ''); return m.startsWith(q) || (q.length > 3 && m.length > 3 && X.bones(q) === X.bones(m) && X.bones(q).length > 1); }); if (ok) return { p, used: w.slice(i, i + n), rest: [...w.slice(0, i), ...w.slice(i + n)] }; }
    }
    return null;
  }
  const placeIn = text => { const f = seek(words(text)); return f ? f.p : null; };
  function pairIn(s) {
    const am = s.match(/^\s*ከ\s*(.+?)\s+(?:ወደ|እስከ)\s*(.+)$/), back = s.match(/^(.*)\bfrom\s+(.+)$/i), en = s.match(/(?:from\s+)?(.+?)\s+(?:to|>|→|-)\s+(.+)$/i);
    const tries = [am && [am[1], am[2]], en && (/\bfrom\b|>|→| - /i.test(s) || !/\b(how|which|what|goes?|going|get|want|need|take)\b/i.test(s)) && [en[1].replace(/^.*\bfrom\s+/i, ''), en[2]], back && back[1].trim() && [back[2], back[1]]];
    for (const x of tries) if (x) { const a = placeIn(x[0]), b = placeIn(x[1]); if (a !== null && b !== null && a !== b) return [a, b]; }
    // "ከመገናኛ ቦሌ" and "ቦሌ ከመገናኛ": the word that begins with ከ is the start
    const w = words(s), k = w.findIndex(x => /^ከ./.test(x)); if (k < 0) return null;
    const a = seek(w.slice(k)); if (!a || !/^ከ/.test(a.used[0])) return null; const b = seek([...w.slice(0, k), ...a.rest]); return b && b.p !== a.p ? [a.p, b.p] : null;
  }
  // m: { q: what was typed, i: a place that was tapped }, ctx: the half of a trip that is already known
  function answer(m, ctx) {
    const s = m.q.trim(), pair = m.i === undefined ? pairIn(s) : null; if (pair) return tripAnswer(...pair);
    if (/velocity|green\s*addis|ቬሎሲቲ|ግሪን/i.test(s)) return { html: green() };
    const found = m.i === undefined ? seek(words(s)) : { p: m.i, used: [] }, num = m.i === undefined ? (s.match(/\b([a-d]?\d{1,3}[a-z]{0,3})\b/i) || [])[1] : '';
    if (num && !(found && found.used.length > 1 && found.used.includes(num))) { const hit = order.filter(i => L[i][0].toLowerCase() === num.toLowerCase()); if (hit.length) return { html: `<h3>${t.aLine(hit.length)}</h3><div class="rows">${hit.map(row).join('')}</div>` }; }
    if (!found) return { html: `<p>${t.aNone}</p>`, wait: ctx };
    const p = found.p, starts = /\bfrom\b|(^|\s)ከ/i.test(s), goes = /\b(to|go|going|reach)\b|ወደ|መሄድ|ልሂድ|የሚሄድ|እሄዳለሁ|መድረስ/i.test(s);
    if (ctx && ctx.to !== undefined && (starts || !goes)) return tripAnswer(p, ctx.to);
    if (ctx && ctx.from !== undefined && !starts) return tripAnswer(ctx.from, p);
    if (starts && !goes) return { wait: { from: p }, html: `${path2(p, null)}<h3>${t.whereT}</h3><!--pick-->` };
    const all = order.filter(i => at[p].has(i)), more = all.length > 4 ? `<a class="link" href="#/place/${idOf(p)}">${esc(t.allAt(all.length, name(p)))}</a>` : '';
    return { wait: { to: p }, html: `${path2(null, p)}<h3>${t.whereF}</h3><!--pick--><details class="alll"><summary>${esc(t.goTo(name(p), all.length)).replace(/[:፦]$/, '')}</summary><div class="rows">${all.slice(0, 4).map(row).join('')}</div>${more}</details>` };
  }
  // the trip in one line: a ring where it starts, a dot where it ends; a question mark for the half that is not known yet
  const path2 = (a, b) => `<div class="abline"><b${a === null ? ' class="un"' : ''}>${a === null ? '?' : esc(name(a))}</b><i></i><b${b === null ? ' class="un"' : ''}>${b === null ? '?' : esc(name(b))}</b></div>`;
  function tripAnswer(a, b) { if (a === b) return { html: `<p>${t.same}</p>` }; const all = X.trips(a, b), f = all[0]; return f ? { html: tripMini(f, a, b, all.length - 1) } : { html: path2(a, b) + `<p>${t.noTrip}</p>` }; }
  function tripMini(f, a, b, more = 0) {
    const foot = l => S[l.from][2] === S[l.to][2] ? '' : `<span>${t.walk(dist(l.km), esc(spot(l.to)))}</span>`, r = f.legs, end = r.length - 1, n = r.reduce((x, l) => x + (l.walk ? 0 : l.options[0].stops), 0);
    const change = (l, k) => `<li class="ch"><em>${icon('sort-alt')}</em><div><b>${t.changeHere[isR(r.slice(0, k).reverse().find(x => !x.walk)) + isR(r.slice(k).find(x => !x.walk))]}</b>${l ? foot(l) : ''}</div></li>`;
    return `${path2(a, b)}<p class="sumline"><b>${f.changes ? t.change(f.changes) : t.direct}</b>${lang === 'am' ? '፣ ' : ', '}${t.sum(n, Math.max(1, Math.round(f.km)))}</p><ol class="mini">${r.map((l, k) => l.walk
      ? (k && k < end ? change(l, k) : foot(l) && `<li class="wk"><em>${icon('walking')}</em><div>${foot(l)}</div></li>`)
      : `${k && !r[k - 1].walk ? change(null, k) : ''}<li>${plate(L[l.options[0].line])}<div><span>${esc(t.onP(spot(l.from)))}</span><b>${esc(t.offP(spot(l.to)))}</b></div></li>`).join('')}</ol>${more ? `<p class="moreways">${t.others(more)}</p>` : ''}<a class="btn" href="#/trip/${idOf(a)}/${idOf(b)}">${t.onMap}</a>`;
  }
  function helpPage() {
    const form = `<form class="ask2"><input id="ask1" type="text" autocomplete="off" enterkeyhint="send" aria-label="${t.askT}"><button type="submit" aria-label="${t.send}">${icon('arrow-up')}</button></form>`;
    const mine = [['home', homeIcon, t.homeP], ['work', workIcon, t.workP]].filter(x => saved(x[0]) !== null);
    // the other half of the trip can be tapped: where I am, home, work and the big stations
    const chips = w => { const other = w.to === undefined ? w.from : w.to; return `<div class="picks">${w.to === undefined ? '' : `<button type="button" class="hr" data-here>${ICON.here}${t.hereC}</button>`}${mine.filter(x => saved(x[0]) !== other).map(([k, ic, n]) => `<button type="button" data-pl="${saved(k)}">${ic}${n}</button>`).join('')}${HUBS.filter(i => i !== other).slice(0, 6).map(i => `<button type="button" data-pl="${i}">${esc(name(i))}</button>`).join('')}</div><p class="small" id="loc" role="status"></p>`; };
    const start = () => `<div class="askhero"><div class="askbus">${Scene.pic('A', lang === 'am' ? 'መገናኛ' : 'MEGENAGNA')}</div><h1>${t.askT}</h1><p>${t.askS}</p>${form}</div>
      <div class="goto">${mine.map(([k, ic, n]) => `<button type="button" data-pl="${saved(k)}">${ic}<b>${n}</b><small>${esc(name(saved(k)))}</small></button>`).join('')}${HUBS.slice(0, 6).map(i => `<button type="button" data-pl="${i}">${icon('marker')}<b>${esc(name(i))}</b><small>${t.nLines(at[i].size)}</small></button>`).join('')}</div>
      <div class="also"><p>${t.orAsk}</p>${t.ex.slice(1).map(e => `<button type="button" data-ex="${esc(e)}">${esc(e)}</button>`).join('')}</div>
      ${fixLink('')}
      <div class="faq"><h2>${t.faqH}</h2>${[...t.faq, t.about].map(q => `<details><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join('')}</div>`;
    const chat = () => {
      let ctx = null;
      const h = talk.map((m, k) => { const a = answer(m, ctx), last = k === talk.length - 1; ctx = a.wait || null; return `<div class="you"><p>${esc(m.i === undefined ? m.q : name(m.i))}</p></div><div class="it${last ? ' new' : ''}">${a.html.replace('<!--pick-->', last && ctx ? chips(ctx) : '')}${last && ctx && !a.html.includes('<!--pick-->') ? chips(ctx) : ''}</div>`; }).join('');
      return `<div class="asktop"><h1>${t.help}</h1><button type="button" id="newq">${icon('refresh')}${t.newQ}</button></div><div class="talk" role="log" aria-live="polite">${h}</div><div class="dock">${form}</div>`;
    };
    const draw = () => {
      const on = talk.length > 0; $('#view').innerHTML = `<section class="wrap askpage${on ? ' on' : ''}">${on ? chat() : start()}</section>`;
      $('#ask1').placeholder = on ? t.yourQ : t.askEg;
      $('.ask2').onsubmit = e => { e.preventDefault(); if ($('#ask1').value.trim()) say($('#ask1').value, undefined, true); else $('#ask1').focus(); };
      $$('[data-ex]').forEach(b => { b.onclick = () => say(b.dataset.ex); }); $$('[data-pl]').forEach(b => { b.onclick = () => say('', +b.dataset.pl); });
      if ($('[data-here]')) $('[data-here]').onclick = () => locate(i => say('', i), m => { if ($('#loc')) $('#loc').textContent = m; });
      if ($('#newq')) $('#newq').onclick = () => { talk = []; draw(); scrollTo(0, 0); };
      const last = $$('.you').pop(); if (last) scrollTo({ top: Math.max(0, last.getBoundingClientRect().top + scrollY - $('.top').offsetHeight - 14), behavior: 'instant' });
    };
    const say = (q, i, typed) => { if (i === undefined && !q.trim()) return; talk = [...talk, i === undefined ? { q: q.trim() } : { q: '', i }].slice(-12); draw(); if (typed && wide.matches) $('#ask1').focus({ preventScroll: true }); };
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
    const hubs = P.map((p, i) => i).filter(i => P[i][1] && (P[i][3] >= 7 || HUBS.includes(i))).sort((a, b) => P[b][3] - P[a][3]);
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
    const COL = { A: '#FFC91F', S: '#15181C', R: '#FFFFFF' }, EDGE = c => c === '#15181C' ? '#FFFFFF' : '#15181C';
    const path = (pts, c) => `<path class="way" d="M${pts.map(p => p.map(v => v.toFixed(1))).join('L')}" stroke="${EDGE(c)}" stroke-width="9"/><path class="way" d="M${pts.map(p => p.map(v => v.toFixed(1))).join('L')}" stroke="${c}" stroke-width="5.5"/>`;
    const ring = (p, full) => `<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="${full ? '#15181C' : '#fff'}" stroke="#15181C" stroke-width="3.5"/>`;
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
        marks.push([xy(first.from), name(from)]); rides.slice(1).forEach((r, i) => marks.push([r.p[0], t.mapCh(name(f.at[i]))])); marks.push([xy(end.to), name(to)]);
        marks[0][0] = parts[0].p ? parts[0].p[0] : marks[0][0]; const z = parts[parts.length - 1]; if (z.p) marks[marks.length - 1][0] = z.p[z.p.length - 1];
        paint = (px, w, h) => {
          over.innerHTML = parts.map(q => q.p ? path(q.p.map(px), q.c) : (a => `<path class="foot" d="M${a[0]}L${a[1]}"/>`)(q.w.map(px))).join('') + marks.map((m, i) => ring(px(m[0]), i === marks.length - 1)).join('');
          tags(marks.map(m => [px(m[0]), m[1]]), w, h);
        };
        move(fit(pts));
      },
      line(l, stops) {
        const pts = stops.map(xy), n = pts.length, line = street(stops);
        paint = (px, w, h) => { const q = pts.map(px); over.innerHTML = path(line.map(px), COL[l[1]]) + q.slice(1, -1).map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.4" fill="#fff" stroke="#15181C" stroke-width="2"/>`).join('') + ring(q[0]) + ring(q[n - 1], true); tags([[q[0], spot(stops[0])], [q[n - 1], spot(stops[n - 1])]], w, h); };
        move(fit(line));
      },
      place(i) {
        const c = mid(i), ls = [...at[i]].map(k => [street(L[k][2][0]), COL[L[k][1]]]);
        paint = (px, w, h) => { over.innerHTML = ls.map(q => `<path class="way" d="M${q[0].map(px).join('L')}" stroke="${q[1]}" stroke-width="3"/>`).join('') + ring(px(c), true); tags([[px(c), name(i)]], w, h); };
        move([c[0] - 60, c[1] - 50, 120, 100]);
      }
    };
  })();

  // the street map once it is ready; the drawn one before that, or where it cannot run
  const COLOR = { A: '#FFC91F', S: '#15181C', R: '#FFFFFF' }, spotAt = s => [S[s][0], S[s][1]];
  const Map = (function () {
    let G = null, asked = false, last = null;
    const onStreets = {
      city(start) {
        const hubs = P.map((p, i) => i).filter(i => P[i][1] && (P[i][3] >= 6 || HUBS.includes(i)) && P[i][0] !== 'Menaheria'), mid = i => { const s = X.stopsOf[i]; return [0, 1].map(k => s.reduce((a, x) => a + S[x][k], 0) / s.length); };
        hubs.forEach(i => G.mark(mid(i), i === start ? 'end' : 'hub', name(i), () => { if (from === null || to !== null) { from = i; to = null; } else to = i; said = ''; go(); }, 100 + P[i][3] + (HUBS.includes(i) ? 100 : 0)));
        if (start !== null && start !== undefined && !hubs.includes(start)) G.mark(mid(start), 'end', name(start)); G.fit([[9.07, 38.67], [8.91, 38.87]]);
      },
      trip(f) {
        let all = []; const rides = f.legs.filter(l => !l.walk);
        f.legs.forEach(l => { if (l.walk) { const w = [spotAt(l.from), spotAt(l.to)]; G.walk(w); all.push(...w); return; } const o = l.options[0], st = X.dirs[o.d].stops.slice(o.on, o.off + 1), w = road(st); G.way(w, COLOR[L[o.line][1]]); st.slice(1, -1).forEach(s => G.mark(spotAt(s), 'stop', spot(s))); all.push(...w); });
        G.mark(spotAt(f.legs[0].from), 'start', name(from)); rides.slice(1).forEach((l, i) => G.mark(spotAt(l.from), 'start change', t.mapCh(name(f.at[i])))); G.mark(spotAt(f.legs[f.legs.length - 1].to), 'end', name(to)); G.fit(all);
      },
      line(l, st) { const w = road(st), n = st.length; G.way(w, COLOR[l[1]]); st.slice(1, -1).forEach(s => G.mark(spotAt(s), 'stop', spot(s), () => { location.hash = '#/place/' + idOf(S[s][2]); })); G.mark(spotAt(st[0]), 'start', spot(st[0])); G.mark(spotAt(st[n - 1]), 'end', spot(st[n - 1])); G.fit(w); },
      place(i) { [...at[i]].forEach(k => G.thin(road(L[k][2][0]), COLOR[L[k][1]])); const s = X.stopsOf[i]; s.forEach(x => G.mark(spotAt(x), 'stop', '')); G.mark(spotAt(s[0]), 'end', name(i)); const c = spotAt(s[0]); G.fit([[c[0] + .02, c[1] - .02], [c[0] - .02, c[1] + .02]]); }
    };
    const show = () => { if (!last) return; if (G) { G.speak(lang); G.clear(); onStreets[last[0]](...last[1]); } else Drawn[last[0]](...last[1]); };
    const call = k => (...a) => {
      last = [k, a]; show();
      if (!asked) { asked = true; mapBox.classList.add('loading'); streetMap(mapBox, lang, !wide.matches, g => { G = g; mapBox.classList.remove('loading'); mapBox.classList.add('real'); mapBox.removeAttribute('aria-hidden'); show(); }, () => { G = null; mapBox.classList.remove('real', 'loading'); const e = $('.street', mapBox); if (e) e.remove(); show(); }); }
    };
    return { city: call('city'), trip: call('trip'), line: call('line'), place: call('place') };
  })();

  // ---------------------------------------------------------------- pages
  let lastPage = '';
  const NI = { '': icon('home'), terminals: icon('person-shelter'), lines: icon('bus-alt'), saved: icon('star'), help: icon('comment-alt') };
  let lastNav;
  function route() {
    Sound.show(false);
    const [page, a, b] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
    document.documentElement.lang = lang; t = T[lang]; document.title = t.brand; $('#logo').src = `logo-${lang}.svg`; $('#logo').alt = t.brand; $('#lang').textContent = t.other; $('#lang').lang = lang === 'am' ? 'en' : 'am';
    const NAV = [['', t.home], ['terminals', t.terms], ['lines', t.lines], ['saved', t.saved], ['help', t.help]], cur = page === 'line' || page === 'place' ? 'lines' : page === 'terminal' ? 'terminals' : page === 'trip' ? '' : page === 'fix' ? 'help' : page || '';
    const moved = lastNav !== undefined && lastNav !== cur; lastNav = cur;
    $('#nav').classList.toggle('moved', moved); $('#nav').innerHTML = NAV.map(n => `<a href="#/${n[0]}"${cur === n[0] ? ' class="on" aria-current="page"' : ''}>${NI[n[0]]}<span>${n[1]}</span></a>`).join('');
    const li = page === 'line' ? L.findIndex(l => l[1] + l[0] === a) : -1, pi = page === 'place' || page === 'terminal' ? byId[a] : undefined;
    if (APP) {
      const inner = li >= 0 || pi !== undefined || page === 'trip' || page === 'fix', title = li >= 0 ? t.lines : pi !== undefined ? name(pi) : (NAV.find(n => n[0] === page) || [0, page === 'trip' ? t.trip : page === 'fix' ? t.fixH : ''])[1];
      document.body.classList.toggle('inner', inner); document.body.classList.toggle('titled', !!title && !!page); $('#title').textContent = page ? title : ''; $('#goback').setAttribute('aria-label', t.goback);
    }
    const split = page === 'trip' || page === 'terminals' || page === 'lines' || li >= 0 || pi !== undefined; document.body.classList.toggle('split', split); if (!split) $('main').append(mapBox);
    if (page === 'saved') savedPage(); else if (page === 'help') helpPage(); else if (page === 'fix') fixPage(a, b); else if (!split) homePage(); else if (page === 'lines') linesPage(); else if (li >= 0) linePage(li); else if (page === 'terminals') terminalsPage(); else if (pi !== undefined) (page === 'terminal' ? terminalPage : placePage)(pi);
    else { from = byId[a] !== undefined ? byId[a] : null; to = byId[b] !== undefined ? byId[b] : null; tripPage(); }
    const now = page + '|' + (page === 'line' || page === 'place' || page === 'terminal' ? a : ''); if (now !== lastPage && !(page === 'help' && talk.length)) scrollTo(0, 0); lastPage = now;
  }
  if (APP) { $('.bar').insertAdjacentHTML('afterbegin', `<button id="goback" type="button">${icon('arrow-left')}</button><b id="title"></b>`); $('#goback').onclick = () => { if (history.length > 1) history.back(); else location.hash = '#/'; }; }
  $('#lang').onclick = () => { lang = lang === 'am' ? 'en' : 'am'; store.set('lang', lang); said = ''; route(); };
  addEventListener('hashchange', route); route(); Alarm.resume();
  Account.sync().then(news => { if (news && (location.hash === '#/saved' || location.hash.length < 3)) route(); });
  if (!window.AddisApp && 'serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
