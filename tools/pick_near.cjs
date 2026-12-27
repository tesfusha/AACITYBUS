/* Writes near.js: the well-known place beside each bus stop. node tools/pick_near.cjs poi.json
   poi.json: {elements:[{lat,lon,tags:{name,amenity}}]}, the named places of OpenStreetMap. */
const fs=require('fs'),path=require('path'),H=__dirname,X=require('../search.js')(require('../data.js'),require('../paths.js')),{P,S,L,dirs}=X;
const RANK={hospital:1,stadium:1,university:1,museum:1,mall:1,marketplace:1,library:1,cinema:1,theatre:1,hotel:2,place_of_worship:2,college:2,park:2,police:3,bank:3,school:3,supermarket:3,community_centre:3,fuel:4,cafe:6};
// told by people who ride the line; these come before the map. [lat, lon, English, Amharic]
const KNOWN=[[9.00978,38.7462,'Just past Mexico Square','ሜክሲኮ አደባባይን አለፍ ብሎ'],   // Tesfu, 27 December 2026: 78 towards Jemo
  [9.01059,38.74797,'At Buna ena Shay','ቡና እና ሻይ ጋር'],[9.01143,38.74906,'At Buna ena Shay','ቡና እና ሻይ ጋር'],   // Tesfu: people call this Mexico
  [9.0128,38.74786,'Near Big Mak','ቢግ ማክ አጠገብ']];   // the map's own name for the stop
const BANKS=[[/የኢት.*ንግድ|ንግድ ባንክ|commercial bank of eth|ethiopian commercial|^CBE/i,'Commercial Bank (CBE)','ንግድ ባንክ'],[/abys|አቢሲን/i,'Bank of Abyssinia','አቢሲንያ ባንክ'],[/awash|አዋሽ/i,'Awash Bank','አዋሽ ባንክ'],[/dashen|ዳሽን/i,'Dashen Bank','ዳሽን ባንክ'],[/wegagen|ወጋገን/i,'Wegagen Bank','ወጋገን ባንክ'],[/united bank|ህብረት/i,'Hibret Bank','ኅብረት ባንክ'],[/\bnib\b|^ንብ/i,'Nib Bank','ንብ ባንክ'],[/bun+a |^buna|ቡና ኢን/i,'Bunna Bank','ቡና ባንክ'],[/cooperative/i,'Cooperative Bank of Oromia','ኦሮሚያ ኅብረት ሥራ ባንክ'],[/oromia/i,'Oromia Bank','ኦሮሚያ ባንክ'],[/berhane? int/i,'Berhan Bank','ብርሃን ባንክ'],[/zemen/i,'Zemen Bank','ዘመን ባንክ'],[/enat|እናት/i,'Enat Bank','እናት ባንክ'],[/tsehay/i,'Tsehay Bank','ፀሐይ ባንክ'],[/ahadu/i,'Ahadu Bank','አሐዱ ባንክ'],[/gadaa/i,'Gadaa Bank','ገዳ ባንክ'],[/lion/i,'Lion Bank','አንበሳ ባንክ'],[/addis international|ኢንተርናሽናል፡ባንክ/i,'Addis International Bank','አዲስ ኢንተርናሽናል ባንክ']];
const T={}; fs.readFileSync(path.join(H,'near.txt'),'utf8').split('\n').forEach(l=>{if(!l.trim()||l[0]==='#')return;const [n,en,am]=l.split('|');T[n.trim()]=[en,am];});
const called=t=>T[t.name.trim()]||(t.amenity==='bank'?(BANKS.find(b=>b[0].test(t.name))||[]).slice(1):[]);
const E=JSON.parse(fs.readFileSync(process.argv[2])).elements.map(e=>({k:e.tags.amenity,n:called(e.tags),at:[e.lat,e.lon]})).filter(e=>e.n&&e.n.length&&RANK[e.k]);
const plain=s=>s.toLowerCase().replace(/\b(the|st|hotel|mall|church|hospital|school|college|supermarket|cinema|building)\b|[^a-z0-9]/g,'');
const rail=[...new Set(dirs.filter(d=>L[d.line][1]==='R').flatMap(d=>d.stops))];
const names=[],at={},s={}; let n=0;
for(const x of new Set(dirs.filter(d=>L[d.line][1]!=='R').flatMap(d=>d.stops))){
  const k=KNOWN.find(k=>X.km(S[x],k)<.005), here=plain(P[S[x][2]][0]);
  const b=k?null:E.map(e=>({e,d:X.km(S[x],e.at)*1000})).filter(q=>q.d<=(RANK[q.e.k]>4?50:100)&&!(here&&plain(q.e.n[0])===here)&&q.e.n[1]!==P[S[x][2]][1]).sort((a,b)=>RANK[a.e.k]*30+a.d-RANK[b.e.k]*30-b.d)[0];
  const r=rail.map(r=>[X.km(S[x],S[r]),r]).sort((a,b)=>a[0]-b[0])[0], st=r[0]<.06&&P[S[r[1]][2]];
  const w=k?[k[2],k[3]]:st?[`Near ${st[0]} train station`,`${st[1]||st[0]} ባቡር ጣቢያ አጠገብ`]:b?['Near '+b.e.n[0],b.e.n[1]+' አጠገብ']:null; if(!w)continue;
  if(at[w[0]]===undefined){at[w[0]]=names.length;names.push(w);} s[x]=at[w[0]]; n++;
}
fs.writeFileSync(path.join(H,'..','near.js'),'/* the known place beside each stop, made by tools/pick_near.cjs (OpenStreetMap, ODbL) */\nvar NEAR='+JSON.stringify({names,stops:s})+';\nif(typeof module!=="undefined")module.exports=NEAR;\n');
console.log(n,'stops,',names.length,'places');
