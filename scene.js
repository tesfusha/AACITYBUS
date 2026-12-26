/* The pictures: the city on the home page, and the three vehicles. Drawn here, no image files. */
(function (root) {
  'use strict';
  const r = (x, y, w, h, f, k = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${k ? ` rx="${k}"` : ''} ${more}/>`;
  const wheel = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="13" fill="#15181C"/><g class="spin"><circle r="7" fill="#C9D1D8"/><path d="M-6 0H6M0-6V6" stroke="#15181C" stroke-width="2"/></g></g>`;
  const glass = '#17222C', shine = (x, y, h) => `<path d="M${x} ${y + h}l${h * .42} ${-h}h${h * .3}l${-h * .42} ${h}z" fill="#fff" opacity=".17"/>`;
  const rider = (x, y, c) => `<path d="M${x - 7} ${y + 13}q0-9 7-9t7 9z" fill="${c}"/><circle cx="${x}" cy="${y}" r="4.4" fill="#6F4A35"/>`;
  // side view of a City Bus. One body, two paints: yellow and red with the old name Anbessa, blue with the old name Sheger. The doors are two leaves that slide apart
  const DOORS = [90, 206];
  function bus(kind, sign) {
    const A = kind !== 'S', W = 300, up = A ? '#FFC226' : '#35A9DC', low = A ? '#D4202A' : '#1F8FC4', dark = A ? '#A8121B' : '#14739F', id = 'b' + kind;
    let h = `<defs><clipPath id="${id}"><path d="M7 88V22Q7 7 22 7H${W - 24}Q${W - 9} 7 ${W - 6} 24L${W - 3} 56V82Q${W - 3} 89 ${W - 10} 89H7Z"/></clipPath></defs><path d="M${W * .06} 97H${W * .97}" stroke="#0B1420" stroke-width="9" stroke-linecap="round" opacity=".2"/>
      <path d="M46 7v-5h52v5zM${W - 128} 7v-5h48v5z" fill="${A ? '#E3A414' : '#D7ECF7'}"/><g clip-path="url(#${id})">${r(0, 0, W, 100, up)}<path d="M0 60Q${W * .3} 50 ${W * .56} 58T${W} 52V100H0Z" fill="${low}"/>${r(0, 17, W, 38, glass)}${r(0, 82, W, 10, dark)}`;
    [14, 52, 130, 168].forEach((x, i) => { h += r(x, 19, 34, 32, glass, 4) + (i % 2 ? rider(x + 11, 37, '#8FA3B5') : rider(x + 23, 38, '#C98B6A')) + shine(x + 4, 20, 30); });
    h += `<path d="M${W - 47} 19H${W - 14}Q${W - 11} 19 ${W - 10} 24L${W - 5} 58H${W - 47}Z" fill="${glass}"/>${rider(W - 32, 38, '#3E7CB1')}${shine(W - 34, 20, 34)}`;
    DOORS.forEach(x => { const leaf = (u, c) => `<g class="${c}">${r(u, 17, 16.5, 66, glass, 2.5)}<path d="M${u + .8} 18v64M${u + 15.7} 18v64" stroke="${up}" stroke-width="1.6"/>${shine(u + 1, 30, 36)}</g>`; h += r(x, 17, 33, 67, '#FFE7A3', 3) + r(x, 70, 33, 14, '#C9A24A') + `<path d="M${x + 16.5} 20v50" stroke="#D9A400" stroke-width="2"/>` + leaf(x, 'dl') + leaf(x + 16.5, 'dr'); });
    h += '</g>';
    if (!A) h += `<path d="M20 74l7-7 7 7M37 74l7-7 7 7" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    h += r(W - 152, 7.5, 92, 11.5, '#0A0C0E', 2.5) + `<text x="${W - 106}" y="16.6" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFB52E" class="sign">${sign}</text>`;
    h += `<path d="M${W - 8} 22q8 1 8 10v9" fill="none" stroke="#15181C" stroke-width="3" stroke-linecap="round"/>${r(W - 14, 64, 11, 8, '#FFF6CF', 3)}${r(6, 62, 5, 13, '#FF6B3C', 2)}`;
    return `<g>${h}${[62, 172].map(x => `<path d="M${x - 20} 89a20 20 0 0 1 40 0z" fill="#101418"/>` + wheel(x, 89, 1.06)).join('')}</g>`;
  }
  // the light rail: white, dark glass, a coloured roof line and a sweep along the bottom. Green runs east-west, blue north-south
  function train(c = '#159A5B') {
    const id = 't' + c.slice(1); let w = '';
    for (let i = 0; i < 11; i++) { const x = 58 + i * 30; if (i === 3 || i === 7) continue; w += i % 4 === 1 ? r(x, 19, 24, 46, glass, 3) + `<path d="M${x + 12} 19v46" stroke="#EEF2F4" stroke-width="2"/>` : r(x, 20, 26, 25, glass, 3) + (i % 3 ? rider(x + 13, 35, ['#8FA3B5', '#C98B6A', '#3E7CB1'][i % 3]) : ''); w += shine(x + 3, 21, 23); }
    return `<g><defs><clipPath id="${id}"><path d="M4 62Q4 14 46 9H400Q442 14 442 62Q442 72 430 72H16Q4 72 4 62Z"/></clipPath></defs>${r(30, 70, 386, 8, '#2F383F', 3)}<g clip-path="url(#${id})">${r(0, 0, 446, 80, '#F7F9FA')}<path d="M0 0H446V16H0Z" fill="${c}"/><path d="M0 74V60Q60 74 120 60T260 60T446 58V80H0Z" fill="${c}"/><path d="M0 74V68Q60 80 120 67T260 67T446 66V80H0Z" fill="#fff" opacity=".35"/>${w}
      <path d="M0 58Q6 22 44 18H52V58Z" fill="${glass}"/><path d="M446 58Q440 22 402 18H394V58Z" fill="${glass}"/>${shine(26, 24, 30)}${shine(400, 24, 30)}<path d="M52 16Q58 40 48 72" fill="none" stroke="${c}" stroke-width="6"/><path d="M394 16Q388 40 398 72" fill="none" stroke="${c}" stroke-width="6"/>${r(146, 6, 12, 66, '#4B555D')}${r(266, 6, 12, 66, '#4B555D')}</g>${r(430, 61, 9, 5, '#FFF6CF', 2)}${r(7, 61, 9, 5, '#FFF6CF', 2)}
      ${[62, 92, 192, 222, 342, 372].map(x => `<circle cx="${x}" cy="77" r="6.5" fill="#101418"/><circle cx="${x}" cy="77" r="2.6" fill="#8C979F"/>`).join('')}<path d="M196 9L212 -5L226 -11M218 9L212 -5M214 -11H238" fill="none" stroke="#2F383F" stroke-width="2.8" stroke-linecap="round"/></g>`;
  }
  // the blue and white minibus taxi, facing left
  const taxi = () => `<g><path d="M8 62H138" stroke="#0B1420" stroke-width="7" stroke-linecap="round" opacity=".2"/><path d="M4 56V36L24 12Q28 6 36 6H130Q140 6 140 16V56Q140 60 136 60H8Q4 60 4 56Z" fill="#F4F7F9"/><path d="M4 36H140V56Q140 60 136 60H8Q4 60 4 56Z" fill="#1F5FAE"/><path d="M12 34L28 14Q30 11 34 11H42V34Z" fill="${glass}"/>${r(47, 11, 26, 23, glass, 3)}${r(78, 11, 26, 23, glass, 3)}${r(109, 11, 25, 23, glass, 3)}${rider(60, 24, '#C98B6A')}${rider(91, 24, '#8FA3B5')}${rider(121, 24, '#3E7CB1')}${r(4, 42, 7, 7, '#FFF6CF', 2)}${wheel(34, 60, .8)}${wheel(112, 60, .8)}</g>`;
  // buildings: x, width, height, wall, kind of windows
  function block(x, w, h, k, style, base = 392) {
    const y = base - h; let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="w${k}"/>`;
    s += `<rect x="${x + w - Math.min(16, w * .22)}" y="${y}" width="${Math.min(16, w * .22)}" height="${h}" class="shade"/>`;
    const cols = Math.max(2, Math.round(w / 21)), rows = Math.floor((h - 18) / 21), cw = (w - 12) / cols;
    for (let a = 0; a < rows; a++) {
      if (style === 'band') s += `<rect x="${x + 6}" y="${y + 12 + a * 21}" width="${w - 12}" height="10" class="g${(a * 7 + x) % 5 === 0 ? ' lit' : ''}"/>`;
      else for (let b = 0; b < cols; b++) s += `<rect x="${(x + 6 + b * cw + 2).toFixed(1)}" y="${y + 12 + a * 21}" width="${(cw - 5).toFixed(1)}" height="12" class="g${(a * 5 + b * 3 + x) % 4 === 0 ? ' lit' : ''}"/>`;
    }
    return s;
  }
  const tree = (x, y, s, k) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0L-2-34H2L3 0Z" class="trunk"/><path d="M0-22L-14-40M0-26L13-42" stroke-width="3" class="twig"/><g class="${k}"><circle cx="-16" cy="-46" r="17"/><circle cx="14" cy="-48" r="19"/><circle cx="-2" cy="-62" r="20"/></g></g>`;
  const gum = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" class="gum"><path d="M-2 0V-52H2V0Z" class="trunk"/><path d="M0-86C16-66 15-34 0-22C-15-34-16-66 0-86Z"/></g>`;
  // ---- the skyline between Meskel Square and Mexico, simplified from photographs. No names or bank marks on the walls
  const lamps = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  function skyline() {
    const B = 392; let o = '';
    // a slab with a quarter ring on its shoulder
    o += `<path d="M752 178A50 50 0 0 1 788 226V${B}H774V228A36 36 0 0 0 752 193Z" class="gd"/><path d="M690 178H752V${B}H690Z" class="gt"/><path d="M738 178H752V${B}H738Z" class="shade"/>${lamps(9, i => `<rect x="697" y="${190 + i * 21}" width="36" height="9" class="gp${i % 4 === 1 ? ' lit' : ''}"/>`)}<path d="M700 178V160" class="mast"/>`;
    // a slim round tower
    o += `<path d="M800 ${B}V236Q800 224 820 224T840 236V${B}Z" class="w4"/>${lamps(8, i => `<path d="M800 ${244 + i * 18}q20 6 40 0v7q-20 6-40 0z" class="g${i % 3 === 1 ? ' lit' : ''}"/>`)}<path d="M828 226q12 2 12 12V${B}H828Z" class="shade"/>`;
    // the one that narrows upward like a tent
    o += `<path d="M850 ${B}Q854 252 868 198H890Q904 252 908 ${B}Z" class="gt"/><path d="M879 198V${B}M868 200Q860 270 860 ${B}M890 200Q898 270 898 ${B}" class="rib"/>${lamps(8, i => `<path d="M${866 - i * 1.4} ${222 + i * 20}h${26 + i * 2.8}" class="rib"/>`)}<path d="M886 198H890Q904 252 908 ${B}H892Q894 270 886 198Z" class="shade"/><path d="M872 198V180" class="mast"/>`;
    // green glass with a slanted top
    o += `<path d="M920 ${B}V212L974 178V${B}Z" class="gg"/><path d="M958 188L974 178V${B}H958Z" class="shade"/>${lamps(9, i => `<rect x="926" y="${218 + i * 18.5}" width="27" height="9" class="gq${i % 4 === 2 ? ' lit' : ''}"/>`)}`;
    // the Commercial Bank head office, the tallest: glass, a thin waist, bright edges that cross it, fins between them
    const L = [[994, 392], [990, 300], [995, 214], [991, 106]], R = [[1062, 392], [1066, 300], [1061, 214], [1065, 100]], J = a => a.map(p => p.join(' ')).join('L');
    o += `<path d="M${J(L)}L${J([...R].reverse())}Z" class="cb"/><path d="M${J([L[3], [1028, 160], R[2], [1028, 262], R[1], [1062, 392], [1028, 392], L[1], [1028, 262], L[2], [1028, 160]])}Z" class="cb2"/>`
      + lamps(26, i => { const y = 118 + i * 10.4; return `<path d="M${996 + (i % 9 > 4 ? 2 : 0)} ${y}h${18 + (i * 7 % 13)}M${1059 - (i % 8 > 4 ? 2 : 0)} ${y + 4}h-${16 + (i * 5 % 15)}" class="fin${i % 5 === 2 ? ' lit' : ''}"/>`; })
      + `<path d="M${J(L)}M${J(R)}M${J([L[3], [1028, 160], R[2], [1028, 262], R[1], [1062, 392]])}M${J([R[3], [1028, 160], L[2], [1028, 262], L[1], [1028, 392]])}M991 106L1065 100" class="edge"/><path d="M1014 104V84M1044 101V88" class="mast"/>`;
    // the African Union: a tower with a gentle curve beside its silver dome
    o += `<path d="M1262 ${B}Q1254 280 1266 178L1302 186Q1296 290 1304 ${B}Z" class="w4"/>${lamps(10, i => `<path d="M${1264.5 - Math.sin(i / 3) * 2} ${202 + i * 18}h${33}v8h-${33}z" class="g${i % 4 === 2 ? ' lit' : ''}"/>`)}<path d="M1290 183L1302 186Q1296 290 1304 ${B}H1290Z" class="shade"/><path d="M1160 ${B}Q1164 326 1214 326T1268 ${B}Z" class="dm"/><path d="M1176 ${B}Q1184 338 1214 326Q1244 338 1252 ${B}M1196 ${B}Q1200 346 1214 326Q1228 346 1232 ${B}M1166 360H1262" class="rib"/>`;
    return o;
  }
  // ---- people. Drawn facing right, feet at 0
  const skin = ['#6F4A35', '#8A5B3E', '#5B3B2A'];
  const shoe = f => `<path d="M-3.5 24H2Q3 27 8 27.500Q9.5 28 9.5 30H-3.500Z" fill="${f}"/>`;
  const legs = (c, d, f = '#fff') => `<g transform="translate(0 -30)"><g class="lb"><path d="M0 0V23" stroke="${d}" stroke-width="7" stroke-linecap="round"/>${shoe(f)}</g><g class="la"><path d="M0 0V23" stroke="${c}" stroke-width="7" stroke-linecap="round"/>${shoe(f)}</g></g>`;
  const head = (k, y = -64, hair = '#1B1513') => `<path d="M-2 ${y + 4}h5v8h-5z" fill="${skin[k]}"/><circle cx="1" cy="${y}" r="7" fill="${skin[k]}"/><path d="M-6.5 ${y + 1}A7.5 7.5 0 0 1 7 ${y - 4.5}Q2 ${y - 4} -1 ${y - 2}L-2 ${y + 3}Z" fill="${hair}"/>`;
  const torso = c => `<path d="M-7 -28V-46Q-7 -54 1 -54T8 -46V-28Z" fill="${c}"/>`;
  // late for the bus: runs behind it, one hand up, backpack jumping
  const late = () => `<g class="fast"><g class="hop">${legs('#2E3A4A', '#222C39')}<g transform="rotate(9 0 -28)"><g transform="translate(-7 -50)"><g class="bag"><rect x="-11" y="0" width="12" height="21" rx="5" fill="#FFC91F"/><rect x="-11" y="11" width="7" height="8" rx="2" fill="#D9A400"/></g></g>${torso('#2B6CC4')}<path d="M3 -54H6Q8 -52 8 -46V-28H4Z" fill="#fff"/>${head(0)}<g transform="translate(2 -50)"><g class="wave"><path d="M0 0L10 -9L14 -23" fill="none" stroke="#1F559E" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14.5" cy="-26" r="3.2" fill="${skin[0]}"/></g></g></g></g></g>`;
  // jeans, a teal jacket, big curls, a coffee and a shoulder bag
  const coffee = () => `<g>${legs('#5B86B8', '#47709F')}<path d="M-7 -27V-46Q-7 -54 1 -54T8 -46V-27Z" fill="#fff"/><path d="M-8 -24V-46Q-8 -55 0 -55H2Q0 -40 3 -24Z" fill="#12857A"/><circle cx="-1" cy="-68" r="11.5" fill="#1B1513"/><circle cx="-8" cy="-62" r="7" fill="#1B1513"/><path d="M-1 -60h5v8h-5z" fill="${skin[1]}"/><circle cx="3" cy="-64" r="6.6" fill="${skin[1]}"/><path d="M-3 -67Q2 -73 9 -68Q6 -74 0 -74Q-5 -73 -5 -66Z" fill="#1B1513"/><path d="M3.5 -65.500H10V-63Q7 -61 4 -63Z" fill="#15181C"/><path d="M3.5 -65H-3" stroke="#15181C" stroke-width="1.3"/><path d="M-2 -53L-9 -34" stroke="#15181C" stroke-width="1.8"/><rect x="-17" y="-36" width="14" height="13" rx="3" fill="#E4572E"/><path d="M0 -48L5 -38L14 -43" fill="none" stroke="#0D6A61" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="15" cy="-44" r="3" fill="${skin[1]}"/><path d="M12.5 -54H19.500L18.5 -43H13.500Z" fill="#fff" stroke="#C9CED2" stroke-width=".8"/><path d="M12 -55.500H20V-53.500H12Z" fill="#7A4A25"/></g>`;
  // an electric scooter, headphones on
  const scooter = () => `<g><path d="M-22 -7H20" stroke="#2B3036" stroke-width="5" stroke-linecap="round"/><path d="M22 -8L16 -54M10 -55H21" stroke="#4B4F55" stroke-width="3.4" stroke-linecap="round" fill="none"/><circle cx="19" cy="-44" r="2.6" fill="#FFF6CF"/>${[-24, 24].map(x => `<g transform="translate(${x} -6)"><circle r="6.5" fill="#15181C"/><g class="roll"><path d="M-3.5 0H3.500M0 -3.500V3.5" stroke="#C9D1D8" stroke-width="1.6"/></g></g>`).join('')}
    <g transform="translate(-4 -9)"><path d="M-2 -28L-9 -4" stroke="#33383E" stroke-width="7" stroke-linecap="round"/><path d="M1 -28L5 -15L3 -4" fill="none" stroke="#3F454C" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M-13 -4H-5V0H-13ZM0 -4H10V0H0Z" fill="#fff"/><g transform="rotate(5 0 -28)">${torso('#8E6BC4')}<path d="M-8 -52Q-10 -46 -4 -46L2 -53Z" fill="#7453AB"/>${head(2)}<path d="M-1 -72Q-9 -70 -3 -61" fill="none" stroke="#FFC91F" stroke-width="2.6"/><rect x="-5" y="-67" width="6" height="8" rx="3" fill="#FFC91F"/><path d="M1 -48L9 -40L17 -46" fill="none" stroke="#7453AB" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18" cy="-47" r="3" fill="${skin[2]}"/></g></g></g>`;
  const stopSign = `<path d="M0 0V-92" stroke="#4B4F55" stroke-width="4"/><rect x="-15" y="-112" width="30" height="30" rx="7" fill="#FFC91F" stroke="#15181C" stroke-width="2.5"/><path d="M-8 -90V-101Q-8 -105 -4 -105H4Q8 -105 8 -101V-90ZM-5.5 -102V-96H5.500V-102Z" fill="#15181C" fill-rule="evenodd"/>`;
  // o: k skin, top, sleeve, leg, leg2, hair, bag, phone, skirt
  const HAIR = {
    bun: `<circle cx="-7" cy="-69" r="4.5" fill="#1B1513"/>`, long: `<path d="M-7 -66Q-12 -52 -8 -44L-1 -48L-2 -62Z" fill="#1B1513"/>`,
    cap: `<path d="M-6.5 -66Q-6 -73 1 -72.500Q8 -72 8 -66H14V-64H-6.500Z" fill="#D4202A"/>`, short: ''
  };
  const person = o => `<g>${o.bag ? `<rect x="-16" y="-51" width="10" height="20" rx="4.5" fill="${o.bag}"/>` : ''}${legs(o.leg, o.leg2, o.shoe)}${o.skirt ? `<path d="M-7 -34H8L12 -13H-11Z" fill="${o.skirt}"/>` : ''}${torso(o.top)}${o.hair === 'long' ? HAIR.long : ''}${head(o.k)}${o.hair === 'long' ? '' : HAIR[o.hair || 'short']}${o.phone ? `<path d="M0 -47L5 -37L13 -43" fill="none" stroke="${o.sleeve}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14" cy="-44" r="3" fill="${skin[o.k]}"/><rect x="13" y="-53" width="4.5" height="9" rx="1.2" fill="#15181C"/>` : `<path d="M0 -47L3 -30" stroke="${o.sleeve}" stroke-width="5.5" stroke-linecap="round"/><circle cx="3.5" cy="-27" r="3" fill="${skin[o.k]}"/>`}</g>`;
  const CAST = [
    ['u1', person({ k: 1, top: '#E4572E', sleeve: '#C9461F', leg: '#3B5C8C', leg2: '#2F4C77', bag: '#2E9C5C', phone: 1 })],
    ['u2', person({ k: 0, top: '#FFC91F', sleeve: '#D9A400', leg: '#6F4A35', leg2: '#5B3B2A', hair: 'long', skirt: '#23303D' })],
    ['o1', person({ k: 2, top: '#F4F6F7', sleeve: '#D5DBE0', leg: '#2E3A4A', leg2: '#222C39', shoe: '#7A4A25', bag: '#7A4A25' })],
    ['o2', person({ k: 1, top: '#D86A9A', sleeve: '#B94F7F', leg: '#33383E', leg2: '#25292E', hair: 'bun' })],
    ['o3', person({ k: 0, top: '#2E9C5C', sleeve: '#1F7443', leg: '#8A7A5C', leg2: '#756749', hair: 'cap' })],
    ['o4', person({ k: 2, top: '#2B6CC4', sleeve: '#1D4F96', leg: '#5B86B8', leg2: '#47709F', bag: '#E4572E' })]
  ];
  function city(sign, other) {
    let far = '', near = '', gums = '', pillars = '', marks = '';
    [[20, 60, 96], [92, 74, 130], [178, 52, 84], [250, 66, 118], [330, 88, 92], [520, 60, 136], [604, 84, 98], [742, 56, 150], [812, 78, 112], [1010, 62, 142], [1086, 92, 104], [1310, 70, 124], [1392, 84, 96], [1494, 90, 140]].forEach((b, i) => { far += block(b[0], b[1], b[2], 'f', i % 2 ? 'band' : 'grid'); });
    [[-10, 84, 118, 1, 'grid'], [140, 92, 158, 2, 'band'], [300, 70, 126, 3, 'grid'], [412, 96, 186, 1, 'band'], [560, 78, 138, 4, 'grid'], [1100, 62, 132, 3, 'grid'], [1322, 40, 118, 4, 'grid'], [1348, 66, 184, 3, 'grid'], [1440, 100, 132, 1, 'band'], [1552, 70, 172, 2, 'grid']].forEach(b => { near += block(...b); });
    near = skyline() + near + block(806, 74, 78, 2, 'band') + block(938, 62, 62, 5, 'grid');   // low houses stand in front of the towers
    // a church dome with a cross
    near += `<g><path d="M604 392V330H664V392Z" class="w5"/><path d="M598 332Q634 284 670 332Z" class="dome"/><path d="M634 302V282M627 289H641" class="cross"/><path d="M626 392V362Q634 350 642 362V392Z" class="g"/></g>`;
    for (let i = 0; i < 46; i++) { const x = 18 + i * 35 + (i * 37 % 19); gums += gum(x, 268 + Math.sin(x / 190) * 26 + (i * 13 % 17), .34 + (i * 7 % 5) * .05); }
    for (let x = 40; x < 1640; x += 150) pillars += `<path d="M${x} 416H${x + 34}L${x + 26} 428V470H${x + 8}V428Z" class="deck2"/>`;
    for (let x = -10; x < 1600; x += 96) marks += r(x, 527, 50, 5, '#fff', 0, 'opacity=".75"');
    return `<svg class="city" viewBox="0 0 1600 592" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g class="sun"><circle cx="1290" cy="96" r="44"/></g><g class="stars">${[[900, 60], [1020, 36], [1150, 88], [1430, 50], [1540, 110]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.2"/>`).join('')}</g>
      <g class="cloud"><path d="M900 92a24 24 0 0 1 44-14 32 32 0 0 1 60 8 20 20 0 0 1 6 40H908a18 18 0 0 1-8-34z"/><path d="M180 66a16 16 0 0 1 30-9 22 22 0 0 1 41 6 14 14 0 0 1 4 27H186a12 12 0 0 1-6-24z"/></g>
      <path class="hill1" d="M0 268C120 196 220 176 330 196C450 218 520 160 660 150C800 142 880 208 1010 190C1130 172 1210 130 1340 150C1460 168 1530 210 1600 200V420H0Z"/>
      <path class="hill2" d="M0 306C150 250 260 262 400 280C560 300 640 236 800 246C960 256 1040 296 1190 270C1340 246 1460 268 1600 288V430H0Z"/>${gums}
      <g class="far">${far}</g>${near}
      <rect x="0" y="388" width="1600" height="96" class="park"/>${tree(120, 474, 1.05, 'jac')}${tree(392, 476, .9, 'leaf')}${tree(536, 474, 1.15, 'jac')}${tree(812, 476, 1, 'leaf')}${tree(1052, 474, 1.15, 'jac')}${tree(1236, 476, .95, 'leaf')}${tree(1484, 474, 1.1, 'jac')}
      ${pillars}<g class="train t1"><g transform="translate(0 322)">${train()}</g></g><g class="train t2"><g transform="translate(0 322)">${train('#2B6CC4')}</g></g><rect x="0" y="400" width="1600" height="17" class="deck"/><rect x="0" y="397" width="1600" height="4" class="deck2"/>
      <rect x="0" y="470" width="1600" height="14" class="kerb"/><rect x="0" y="484" width="1600" height="76" class="road"/>${marks}
      <g class="flowers">${Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 97 + 13) % 1600}" cy="${456 + (i * 31) % 13}" r="${3 + i % 2}"/>`).join('')}</g>
      <g class="taxi"><g transform="translate(0 440)">${taxi()}</g></g><g class="shift"><g class="bus b2"><g transform="translate(835 424) scale(1.22)"><g class="bob">${bus('S', other)}</g></g></g><g class="bus b1"><g transform="translate(835 424) scale(1.22)"><g class="bob">${bus('A', sign)}</g></g></g></g>
      <rect x="0" y="552" width="1600" height="6" class="kerb"/><rect x="0" y="558" width="1600" height="40" class="pave"/>${lamps(27, i => `<path d="M${i * 62} 558l-14 40" class="slab"/>`)}
      <g class="shift"><g transform="translate(792 578)">${stopSign}</g>${CAST.map(([c, h]) => `<g class="pax ${c}"><g class="face">${h}</g></g>`).join('')}</g><g transform="translate(980 577)"><g class="pw p1">${coffee()}</g></g><g transform="translate(560 588)"><g class="pw p2">${scooter()}</g></g><g transform="translate(1120 584)"><g class="pw p3">${late()}</g></g></svg>`;
  }
  const pic = (kind, sign, line) => kind === 'R' ? `<svg viewBox="-2 -14 450 102" aria-hidden="true">${train(line === 'S-N' ? '#2B6CC4' : undefined)}</svg>` : `<svg viewBox="2 0 302 106" aria-hidden="true">${bus(kind, sign)}</svg>`;
  // ---- the same vehicles standing at an angle: a side, a front and a roof, each tilted
  function angled(kind, sign, line) {
    const R = kind === 'R', A = kind === 'A', G = kind === 'G', rail = line === 'S-N' ? ['#2B6CC4', '#1D4F96'] : ['#159A5B', '#0E7442'];
    // [side above, side below, roof, front frame, front below, dark edge]
    const C = A ? ['#FFC226', '#D4202A', '#FFD766', '#F0AE12', '#B5141E', '#8E0D15'] : R ? ['#F7F9FA', '#F7F9FA', '#FFFFFF', '#E1E7EB', '#E1E7EB', '#C5CED4'] : G ? ['#F6FAF7', '#2FA866', '#FFFFFF', '#DCE8E0', '#2A9A5D', '#1B7041'] : ['#35A9DC', '#2397CC', '#8ED2F0', '#1F8FC4', '#1A7FB0', '#12648C'];
    const W = R ? 340 : 280, H = 104, F = 92, sx = .84, sy = -.3, fx = .74, fy = .3, X0 = F * fx, Y0 = 118, lx = W * sx, ly = W * sy, th = -F * fy;
    const side = h => `<g transform="matrix(${sx} ${sy} 0 1 ${X0} ${Y0})">${h}</g>`, front = h => `<g transform="matrix(${fx} ${fy} 0 1 0 ${Y0 + th})">${h}</g>`, p = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
    const roof = (a, b, c, d, f, z = 0) => `<path d="M${[[a, c], [b, c], [b, d], [a, d]].map(([u, v]) => p(u * sx + v * fx, Y0 + th + u * sy + v * fy - z)).join('L')}Z" fill="${f}"/>`;
    const unit = (a, b) => roof(a, b, 22, 70, A ? '#E0A011' : R ? '#C9D2D8' : G ? '#8CCBA6' : '#5DB9E0') + roof(a, b, 22, 70, A ? '#F3B726' : R ? '#E4E9EC' : G ? '#BFE6CF' : '#A9DDF4', 7);
    const n = R ? 7 : 6, ww = (W - 22) / n; let win = '';
    win += r(0, 17, W, R ? 34 : 40, glass);
    for (let i = 0; i < n; i++) { const door = R ? i === 1 || i === 4 : i === 0 || i === 3, x = 12 + i * ww; win += door ? r(x + 2, 18, ww - 7, 72, glass, 4) + `<path d="M${x + ww / 2 - 1.5} 19v70" stroke="${R ? '#EEF2F4' : C[0]}" stroke-width="2.6"/>` : rider(x + ww / 2 - 3, 38, ['#8FA3B5', '#C98B6A', '#3E7CB1'][i % 3]); win += shine(x + 5, 21, 30); }
    const tyre = x => `<path d="M${x - 22} ${H - 4}a22 22 0 0 1 44 0z" fill="#101418"/><circle cx="${x}" cy="${H}" r="17" fill="#15181C"/><circle cx="${x}" cy="${H}" r="9" fill="#C9D1D8"/><circle cx="${x}" cy="${H}" r="3.2" fill="#15181C"/>`;
    const low = R ? `<path d="M0 88Q${W * .2} 70 ${W * .45} 84T${W} 72V${H - 4}H0Z" fill="${rail[0]}"/><path d="M0 0H${W}V9H0Z" fill="${rail[0]}"/>` : A ? `<path d="M0 66Q${W * .3} 56 ${W * .6} 64T${W} 56V${H - 4}H0Z" fill="${C[1]}"/>` : `<path d="M0 72Q${W * .4} 64 ${W} 74V${H - 4}H0Z" fill="${C[1]}"/>`;
    const body = `<path d="M0 0H${W - 8}Q${W} 0 ${W} 8V${H - 4}H0Z" fill="${C[0]}"/>${low}${win}${r(0, H - 13, W, 9, R ? '#39434B' : C[5])}${A || R ? '' : G ? `<path d="M${W * .5} 74q-16 2-16 17q16 0 16-17zM${W * .5} 74q16 2 16 17q-16 0-16-17z" fill="#fff"/>` : `<path d="M${W * .24} 86l8-8 8 8M${W * .24 + 19} 86l8-8 8 8M${W * .24 + 38} 86l8-8 8 8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`}${R ? r(W * .52, 0, 13, H - 4, '#4B555D') + [70, W * .42, W - 60].map(x => r(x - 24, H - 8, 48, 12, '#15181C', 4)).join('') : tyre(54) + tyre(W - 50)}`;
    const nose = R ? `<path d="M0 26Q0 0 26 0H${F}V${H - 2}H16Q0 ${H - 2} 0 ${H - 18}Z" fill="${rail[1]}"/><path d="M7 30Q7 8 28 8H${F - 4}V68H7Z" fill="${glass}"/><path d="M0 68H${F}V${H - 2}H16Q0 ${H - 2} 0 ${H - 18}Z" fill="#fff"/><path d="M4 74L30 80V86L6 84ZM${F - 2} 78L${F - 26} 81V87L${F - 2} 88Z" fill="#17222C"/><circle cx="16" cy="80" r="3.5" fill="#FFF6CF"/><circle cx="${F - 13}" cy="83" r="3.5" fill="#FFF6CF"/>`
      : `<path d="M0 9Q0 0 9 0H${F}V${H - 2}H9Q0 ${H - 2} 0 ${H - 11}Z" fill="${C[3]}"/>${r(5, 18, F - 9, 48, glass, 8)}${A ? `<path d="M0 68H${F}V${H - 2}H9Q0 ${H - 2} 0 ${H - 11}Z" fill="${C[4]}"/>` : ''}<path d="M22 66h${F - 44}l-5 14h${-(F - 54)}z" fill="${A ? '#8E0D15' : G ? '#1B7041' : '#12648C'}"/>${r(6, 74, 20, 9, '#FFF6CF', 4.5)}${r(F - 25, 74, 20, 9, '#FFF6CF', 4.5)}${r(2, 91, F - 2, 9, '#15181C', 3)}${r(33, 86, F - 64, 8, '#F4F6F7', 1.5)}`;
    return `<svg viewBox="-12 ${R ? -14 : 2} ${(X0 + lx + 20).toFixed(0)} ${R ? 262 : 244}" aria-hidden="true"><path d="M${p(6, Y0 + H - 6)}L${p(X0, Y0 + H + 20)}L${p(X0 + lx + 6, Y0 + H + ly + 20)}L${p(lx + 8, Y0 + H + ly - 16)}Z" fill="#0B1420" opacity=".2"/>
      <path d="M${p(0, Y0 + th)}L${p(X0, Y0)}L${p(X0 + lx, Y0 + ly)}L${p(lx, Y0 + ly + th)}Z" fill="${C[2]}" stroke="${C[2]}" stroke-width="7" stroke-linejoin="round"/>${R ? roof(0, W, 0, 9, rail[0]) : ''}${unit(W * .24, W * .42)}${unit(W * .62, W * .8)}
      ${side(body)}${front(`${nose}<path d="M16 62l17-38h13l-17 38z" fill="#fff" opacity=".16"/>${r(14, R ? 11 : 4, F - 26, 13, '#0A0C0E', 3)}<text x="${F / 2 + 1}" y="${R ? 21.5 : 14.5}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#FFB52E" class="sign">${sign}</text>`)}${R ? '' : `<path d="M-2 ${Y0 + th + 20}q-8 2-7 12v8" fill="none" stroke="#15181C" stroke-width="4" stroke-linecap="round"/><path d="M${X0 + 1} ${Y0 + 18}q7 0 7 9v9" fill="none" stroke="#15181C" stroke-width="4" stroke-linecap="round"/>`}</svg>`;
  }
  // ---- the city seen from above, laid out the way it lies: Piassa north, Kality south, the train from Tor Hailoch past Mexico to Megenagna
  function crossing() {
    const V = (x, y, z = 0) => [(x - y) * 22.5, (x + y) * 13 - z], P = pts => 'M' + pts.map(p => V(...p).map(n => n.toFixed(1)).join(' ')).join('L') + 'Z', poly = (pts, f, m = '') => `<path d="${P(pts)}" fill="${f}" ${m}/>`;
    const at = (x, y, h) => `<g transform="translate(${x} ${y})">${h}</g>`, top = (x, y, w, d, z, f) => poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], f);
    // a house: c = [left wall, right wall, roof, left glass, right glass]
    function box(x, y, w, d, h, c, win = 'grid', z0 = 0) {
      const l = (u, v, u2, v2, f) => poly([[x + u, y + d, v], [x + u2, y + d, v], [x + u2, y + d, v2], [x + u, y + d, v2]], f), r = (u, v, u2, v2, f) => poly([[x + w, y + d - u, v], [x + w, y + d - u2, v], [x + w, y + d - u2, v2], [x + w, y + d - u, v2]], f);
      let o = l(0, z0, w, z0 + h, c[0]) + r(0, z0, d, z0 + h, c[1]) + top(x, y, w, d, z0 + h, c[2]);
      if (win === 'band') for (let v = z0 + 8; v < z0 + h - 7; v += 11) o += l(.16, v, w - .16, v + 5.5, c[3]) + r(.16, v, d - .16, v + 5.5, c[4]);
      if (win === 'grid') for (let v = z0 + 8; v < z0 + h - 8; v += 13) { for (let u = .2; u < w - .35; u += .62) o += l(u, v, u + .36, v + 7, c[3]); for (let u = .2; u < d - .35; u += .62) o += r(u, v, u + .36, v + 7, c[4]); }
      return o;
    }
    const W = ['#F8F6F1', '#DAD7CF', '#FFFFFF', '#8FB0C2', '#7898AB'], T = ['#E39378', '#C6745A', '#F2B29D', '#8A4A38', '#743C2D'], Y = ['#F3C76B', '#D9A743', '#FBDD98', '#8A6A2A', '#7A5B20'], G = ['#5C8BAA', '#3E6685', '#8FB9D0', '#A8D0E2', '#7FB0C8'], N = ['#59A897', '#3F8576', '#93D0C3', '#B6E3DA', '#8FCABE'], K = ['#CBD2D7', '#A9B3BA', '#E6EAED', '#7D94A3', '#6A808F'];
    const shade = (x, y, w, d) => top(x, y, w, d, 0, '#15181C18');
    const tree = (x, y, c = '#4F9A62', k = 1) => at(x, y, `<g transform="scale(${k})"><ellipse cx="3" cy="1" rx="10" ry="4" fill="#15181C" opacity=".13"/><path d="M-1.5 0h3v-11h-3z" fill="#7A5B44"/><circle cy="-18" r="10.5" fill="${c}"/><circle cx="-3.5" cy="-21.5" r="4.2" fill="#fff" opacity=".2"/></g>`);
    // roads as bands along the two directions of the grid. k: 'a' runs down to the right, 'b' runs up to the right
    const band = (x, y, k, from, to, half, f, m) => at(x, y, k === 'a' ? poly([[from, -half], [to, -half], [to, half], [from, half]], f, m) : poly([[-half, from], [half, from], [half, to], [-half, to]], f, m));
    const dash = (x, y, k, from, to) => { let o = ''; for (let i = from; i < to; i += 1.1) o += k === 'a' ? band(x, y, k, i, i + .55, .045, '#fff') : band(x, y, k, i, i + .55, .045, '#fff'); return o; };
    const CX = 300, CY = 425, TX = 300, TY = 262, R = '#98A2AB', E = '#C9CFD4';
    let o = '<rect width="600" height="690" fill="#D5E3D0"/>';
    // blocks of pavement under the houses
    [['a', TX, TY, -14, 14, .95], ['b', TX, TY, -14, 14, .95], ['a', CX, CY, -15, 15, 1.5], ['b', CX, CY, -15, 15, 1.5]].forEach(([k, x, y, f, t, h]) => { o += band(x, y, k, f, t, h, E); });
    [['a', TX, TY, -14, 14, .62], ['b', TX, TY, -14, 14, .62], ['a', CX, CY, -15, 15, 1.12], ['b', CX, CY, -15, 15, 1.12]].forEach(([k, x, y, f, t, h]) => { o += band(x, y, k, f, t, h, R); });
    o += dash(CX, CY, 'a', -14, -1.8) + dash(CX, CY, 'a', 1.9, 14) + dash(TX, TY, 'a', -13, -1) + dash(TX, TY, 'b', -13, -1);
    const zebra = (d, k) => { let z = ''; for (let i = -.95; i < 1; i += .38) z += at(CX, CY, k === 'a' ? poly([[d, i], [d + .55, i], [d + .55, i + .2], [d, i + .2]], '#fff') : poly([[i, d], [i + .2, d], [i + .2, d + .55], [i, d + .55]], '#fff')); return z; };
    o += zebra(-1.9, 'a') + zebra(1.35, 'a') + zebra(1.35, 'b');
    // ---- the places, from the back to the front
    const items = [];
    const add = (x, y, h) => items.push([y, at(x, y, h)]);
    // Piassa: the eight-sided church on its steps
    add(300, 160, `<ellipse cy="2" rx="58" ry="27" fill="#C3CBBF"/><ellipse cy="-1" rx="52" ry="23" fill="#EDEAE0"/><path d="M-41 -7L-17 8V-34L-41 -44Z" fill="#E6DFCD"/><path d="M-17 8H17V-34H-17Z" fill="#F6F0E0"/><path d="M41 -7L17 8V-34L41 -44Z" fill="#CFC6B0"/><path d="M-45 -44L-19 -32H19L45 -44L41 -52L0 -58L-41 -52Z" fill="#D9A72E"/><path d="M-26 -47Q-24 -76 0 -78Q24 -76 26 -47Q0 -36 -26 -47Z" fill="#B9543B"/><path d="M0 -78Q24 -76 26 -47Q14 -41 5 -41Q12 -64 0 -78Z" fill="#943F2B"/><path d="M0 -78V-94M-5 -88H5" stroke="#D9A72E" stroke-width="3" fill="none"/><path d="M-6 8V-14Q0 -22 6 -14V8ZM-34 -9V-26Q-30 -33 -25 -22V-4ZM34 -9V-26Q30 -33 25 -22V-4Z" fill="#6B5A45"/>`);
    // Merkato: rows of stalls under bright awnings
    const stall = (x, y, c, d) => box(x, y, .95, .85, 13, ['#F6EFE0', '#DDD3BE', '#F6EFE0'], '') + `<path d="${P([[x - .1, y + .85, 13], [x + 1.05, y + .85, 13], [x + 1.05, y + 1.15, 9], [x - .1, y + 1.15, 9]])}" fill="${d}"/>` + top(x - .05, y - .05, 1.05, .95, 15, c) + [0, 1, 2].map(i => top(x + .05 + i * .36, y - .05, .16, .95, 15.2, '#ffffff66')).join('') + [0, 1, 2].map(i => { const q = V(x + .2 + i * .28, y + 1.3, 2); return `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="2.5" fill="${['#D4202A', '#FFC91F', '#2E9C5C'][i]}"/>`; }).join('');
    const AW = [['#D4202A', '#A8121B'], ['#2B6CC4', '#1D4F96'], ['#FFC91F', '#D9A400'], ['#2E9C5C', '#1F7443'], ['#E4572E', '#B84120'], ['#8E6BC4', '#6E4FA3']];
    let mk = top(-2.2, -2.2, 4.4, 4.6, 0, '#E3DCCB'); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) mk += stall(-1.9 + i * 1.35, -1.8 + j * 1.45, ...AW[(i * 2 + j * 3) % 6]); add(112, 262, mk);
    // Megenagna: a busy corner of offices and shops
    add(488, 262, top(-2.2, -2.2, 4.6, 4.4, 0, '#DCE1E4') + box(-1.7, -1.8, 1.7, 1.5, 84, G, 'band') + box(.5, -1.5, 1.5, 1.5, 58, T) + box(-1.7, .4, 1.5, 1.5, 44, W) + box(.4, .6, 1.6, 1.3, 26, Y, 'band'));
    // Mexico: the tallest tower, glass with bright edges that cross, and its neighbours
    const H = 122, fc = (sx) => { const q = (u, v) => sx < 0 ? V(-.95 + u * 1.9, .95, v) : V(.95, .95 - u * 1.9, v), L = pts => 'M' + pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L'); let z = ''; for (let v = 6; v < H - 4; v += 6) z += `<path d="${L([q(.1, v), q(.42 + (v * 7 % 5) / 12, v)])}M${L([q(.92, v + 2), q(.6, v + 2)]).slice(1)}" stroke="${sx < 0 ? '#A8CBDD' : '#7FA6BE'}" stroke-width="1.5" fill="none" opacity=".8"/>`; return z + `<path d="${L([q(0, H), q(.5, H * .72), q(1, H * .45), q(.5, H * .2), q(0, 0)])}${L([q(1, H), q(.5, H * .72), q(0, H * .45), q(.5, H * .2), q(1, 0)])}${L([q(0, 0), q(0, H), q(1, H), q(1, 0)])}" stroke="#EDF5F9" stroke-width="2" fill="none" stroke-linejoin="round"/>`; };
    add(300, 352, top(-2.15, -2.15, 4.3, 4.3, 0, '#DCE1E4') + box(-1.95, -.3, .85, 1.7, 34, W, 'band') + box(.1, -1.9, 1.7, .8, 30, N, 'band') + shade(.6, -.4, 1.5, 1.5) + box(-.95, -.95, 1.9, 1.9, H, ['#5C8BAA', '#3E6685', '#8FB9D0'], '') + fc(-1) + fc(1) + `<path d="M-6 -122V-138M8 -126V-140" stroke="#8C979F" stroke-width="2.5"/>`);
    // Bole: the airport, its control tower and a plane
    const plane = `<g class="plane"><path d="M-34 -8L-22 -9L-6 -26H2L-3 -10L20 -11Q32 -10 36 -4Q30 2 18 2L-26 0Q-33 -2 -34 -8Z" fill="#fff"/><path d="M-34 -8L-40 -24H-32L-24 -9Z" fill="#2E9C5C"/><path d="M-37 -17H-28L-26 -12H-35Z" fill="#FFC91F"/><path d="M-4 -3L-20 17H-11L13 -1Z" fill="#D5DBE0"/><path d="M-16 -5H22" stroke="#5C87A3" stroke-width="2.5" stroke-dasharray="2.5 2.5"/><path d="M26 -8Q31 -7 33 -5H25Z" fill="#17222C"/></g>`;
    add(490, 452, top(-2.6, -1.9, 5, 4.2, 0, '#C3CBD1') + box(-2.2, -1.5, 1.5, 3.3, 24, ['#EEF2F4', '#CBD4DA', '#FFFFFF', '#5C87A3', '#4A7490'], 'band') + top(-2.35, -1.65, 1.8, 3.6, 27, '#F7F9FA') + `<g transform="translate(6 -26)"><path d="M-5 0L-4 -56H4L5 0Z" fill="#E1E7EB"/><path d="M0 -56H4L5 0H1Z" fill="#C5CED4"/><path d="M-13 -72H13L9 -56H-9Z" fill="#3E6685"/><path d="M-15 -76H15V-71H-15Z" fill="#fff"/><path d="M0 -76V-88" stroke="#8C979F" stroke-width="2"/></g>` + `<g transform="translate(42 14) scale(.95)">${plane}</g>`);
    // Tor Hailoch: the last stop of the train, a platform under a white roof
    add(98, 474, top(-1.9, -1.9, 3.4, 3.8, 0, '#DCE1E4') + box(-1.7, -1.6, 1.3, 1.3, 40, T) + box(.1, -1.7, 1.2, 1.2, 26, W) + box(-1.5, .3, 2.8, 1.2, 6, K, '') + [[-1.2, .9], [1, .9]].map(p => { const q = V(p[0], p[1], 6); return `<path d="M${q[0]} ${q[1]}v-24" stroke="#4B555D" stroke-width="3"/>`; }).join('') + box(-1.7, .2, 3.2, 1.4, 4, ['#159A5B', '#0E7442', '#F7F9FA'], '', 28));
    // the African Union: a slim white tower and a silver dome
    add(212, 552, top(-1.8, -1.5, 3.6, 3, 0, '#DCE1E4') + box(-1.3, -.9, .8, 1.1, 92, W, 'band') + `<path d="M-8 6Q-6 -26 22 -27T52 6Q22 22 -8 6Z" fill="#D9E1E6"/><path d="M22 -27Q50 -26 52 6Q40 12 28 13Q36 -14 22 -27Z" fill="#B9C5CD"/><path d="M6 9Q8 -18 22 -27Q37 -18 38 9M-6 -6Q22 6 50 -6" fill="none" stroke="#fff" stroke-width="1.6" opacity=".8"/>`);
    // Kality: the bus station
    const coach = (x, y, c) => box(x, y, 2.1, .62, 15, c, '', 3) + poly([[x + .1, y + .62, 9], [x + 2, y + .62, 9], [x + 2, y + .62, 15], [x + .1, y + .62, 15]], '#17222C') + poly([[x + 2.1, y + .57, 9], [x + 2.1, y + .05, 9], [x + 2.1, y + .05, 15], [x + 2.1, y + .57, 15]], '#17222C') + [.45, 1.65].map(u => { const q = V(x + u, y + .62, 3); return `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="3.6" fill="#15181C"/>`; }).join('');
    const red = ['#D4202A', '#A8121B', '#FFC226'], blue = ['#35A9DC', '#1F8FC4', '#8ED2F0'];
    add(340, 590, top(-2.7, -2.1, 5.2, 4.5, 0, '#B9C1C7') + box(-2.4, -1.9, 1.1, 3.6, 30, W) + coach(-.9, -1.7, red) + coach(-.9, -.6, blue) + coach(-.9, .5, red) + box(-2.5, -2, 1.3, 3.8, 4, ['#FFC91F', '#D9A400', '#FFE48A'], '', 30));
    // small houses and trees between them
    // only on open ground: m is how far, in grid steps, a thing must stand from the middle of each road beyond its half width
    const free = (x, y, m) => [[TX, TY, .95], [CX, CY, 1.5]].every(([a, b, h]) => { const p = (x - a) / 22.5, q = (y - b) / 13; return Math.abs((q - p) / 2) > h + m && Math.abs((q + p) / 2) > h + m; });
    [[210, 128, W, 26], [392, 126, T, 30], [430, 84, W, 32], [44, 196, W, 28], [560, 196, Y, 30], [214, 262, Y, 22], [392, 262, W, 26], [28, 372, T, 26], [84, 366, W, 34], [152, 420, Y, 22], [28, 432, W, 24], [560, 372, W, 34], [512, 366, T, 24], [572, 436, Y, 22], [448, 420, W, 22], [130, 618, T, 24], [196, 636, W, 28], [70, 640, Y, 26], [262, 664, W, 22], [446, 616, Y, 24], [510, 644, W, 30], [570, 668, T, 24], [420, 672, T, 22], [10, 668, W, 26], [580, 110, T, 26]].forEach(([x, y, c, h]) => { if (free(x, y, .72)) add(x, y, shade(-.6, -.7, 1.7, 1.6) + box(-.8, -.8, 1.5, 1.4, h, c)); });
    [[250, 118, 1], [350, 112], [232, 150], [366, 156, 1], [470, 106], [28, 236], [178, 238, 1], [418, 240], [572, 246, 1], [170, 292], [430, 292, 1], [232, 318, 1], [368, 320], [384, 342, 1], [222, 346], [60, 402, 1], [122, 400], [184, 442, 1], [170, 470], [20, 470, 1], [540, 402], [420, 452, 1], [576, 480, 1], [404, 470], [262, 500, 1], [300, 478], [262, 530], [402, 560, 1], [160, 580], [300, 662, 1], [160, 660, 1], [100, 592, 1], [470, 590], [40, 610], [540, 616, 1], [476, 668, 1], [530, 82, 1]].forEach(([x, y, k]) => { if (free(x, y, .22)) items.push([y, tree(x, y, k ? '#8E6BC4' : '#4F9A62', .86)]); });
    items.sort((a, b) => a[0] - b[0]);
    // the railway on its pillars along the wide road, and the traffic below. Drawn between what lies behind the road and what stands before it
    const back = items.filter(i => i[0] < 400), front = items.filter(i => !back.includes(i));
    let rail = ''; for (let i = -13; i < 14; i += 2) rail += at(CX, CY, box(-.16, i, .32, .32, 22, K, ''));
    rail += at(CX, CY, box(-.42, -15, .84, 30, 5, ['#DDE2E6', '#B5BEC5', '#EEF1F3'], '', 22)) + at(CX, CY, [-.16, .14].map(u => poly([[u, -15, 27.2], [u + .05, -15, 27.2], [u + .05, 15, 27.2], [u, 15, 27.2]], '#7D8790')).join(''));
    const tram = at(CX, CY, `<g class="isotrain">${box(-.36, -2.1, .72, 4.2, 17, ['#F7F9FA', '#DDE4E8', '#FFFFFF'], '', 28)}${poly([[.36, 2, 34], [.36, -2, 34], [.36, -2, 42], [.36, 2, 42]], '#17222C')}${poly([[.36, 2.1, 28], [.36, -2.1, 28], [.36, -2.1, 31.5], [.36, 2.1, 31.5]], '#159A5B')}${poly([[-.3, 2.1, 33], [.3, 2.1, 33], [.3, 2.1, 42], [-.3, 2.1, 42]], '#17222C')}${top(-.36, -2.1, .72, 4.2, 45, '#FFFFFF')}${top(-.12, -1.7, .24, 3.4, 45.5, '#159A5B')}</g>`);
    const car = (c, cls, y) => at(CX, CY, `<g class="${cls}">${box(-.45, y, .9, .46, 7, c, '', 2)}${box(-.25, y + .05, .5, .36, 6, ['#17222C', '#17222C', c[2]], '', 9)}</g>`);
    return `<svg viewBox="0 0 600 690" aria-hidden="true">${o}${back.map(i => i[1]).join('')}<g class="isobus">${at(CX, CY, coach(-1, .28, red))}</g>${car(['#fff', '#D5DBE0', '#2B6CC4'], 'isocar', -.85)}${rail}${tram}${front.map(i => i[1]).join('')}</svg>`;
  }
  root.Scene = { city, pic, angled, crossing };
})(window);
