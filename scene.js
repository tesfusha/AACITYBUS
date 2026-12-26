/* The pictures: the city on the home page, and the three vehicles. Drawn here, no image files. */
(function (root) {
  'use strict';
  const r = (x, y, w, h, f, k = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${k ? ` rx="${k}"` : ''} ${more}/>`;
  const wheel = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="13" fill="#15181C"/><g class="spin"><circle r="7" fill="#C9D1D8"/><path d="M-6 0H6M0-6V6" stroke="#15181C" stroke-width="2"/></g></g>`;
  const glass = '#17222C', shine = (x, y, h) => `<path d="M${x} ${y + h}l${h * .42} ${-h}h${h * .3}l${-h * .42} ${h}z" fill="#fff" opacity=".17"/>`;
  const rider = (x, y, c) => `<path d="M${x - 7} ${y + 13}q0-9 7-9t7 9z" fill="${c}"/><circle cx="${x}" cy="${y}" r="4.4" fill="#6F4A35"/>`;
  // side views, drawn after the real vehicles. Anbessa: yellow above, red below, long with a bend in the middle.
  // Sheger: sky blue with one dark band of glass
  function bus(kind, sign, long) {
    const A = kind !== 'S', W = long ? 400 : 300, up = A ? '#FFC226' : '#35A9DC', low = A ? '#D4202A' : '#1F8FC4', dark = A ? '#A8121B' : '#14739F', bend = long ? 250 : -1;
    const id = 'b' + kind + (long ? 'l' : '');
    let h = `<defs><clipPath id="${id}"><path d="M7 88V22Q7 7 22 7H${W - 24}Q${W - 9} 7 ${W - 6} 24L${W - 3} 56V82Q${W - 3} 89 ${W - 10} 89H7Z"/></clipPath></defs><path d="M${W * .06} 97H${W * .97}" stroke="#0B1420" stroke-width="9" stroke-linecap="round" opacity=".2"/>
      <path d="M46 7v-5h52v5zM${W - 128} 7v-5h48v5z" fill="${A ? '#E3A414' : '#D7ECF7'}"/><g clip-path="url(#${id})">${r(0, 0, W, 100, up)}<path d="M0 60Q${W * .3} 50 ${W * .56} 58T${W} 52V100H0Z" fill="${low}"/>${A ? '' : r(0, 17, W, 38, glass)}${r(0, 82, W, 10, dark)}`;
    const slots = long ? [[14, 'w'], [52, 'd'], [90, 'w'], [128, 'w'], [166, 'd'], [204, 'w'], [276, 'w'], [314, 'd']] : [[14, 'w'], [52, 'w'], [90, 'd'], [130, 'w'], [168, 'w'], [206, 'd']];
    slots.forEach(([x, k], i) => { h += k === 'd' ? r(x, 17, 33, 66, glass, 4) + `<path d="M${x + 16.5} 18v64" stroke="${A ? '#FFC226' : '#35A9DC'}" stroke-width="2.4"/>` + shine(x + 3, 30, 42) : r(x, 19, 34, 32, glass, 4) + (i % 2 ? rider(x + 11, 37, '#8FA3B5') : rider(x + 23, 38, '#C98B6A')) + shine(x + 4, 20, 30); });
    if (long) h += r(bend, 5, 20, 82, '#565E66') + [3, 8, 13, 18].map(d => `<path d="M${bend + d} 7v79" stroke="#3B4249" stroke-width="2"/>`).join('');
    h += `<path d="M${W - 47} 19H${W - 14}Q${W - 11} 19 ${W - 10} 24L${W - 5} 58H${W - 47}Z" fill="${glass}"/>${rider(W - 32, 38, '#3E7CB1')}${shine(W - 34, 20, 34)}</g>`;
    if (!A) h += `<path d="M${W * .36} 74l7-7 7 7M${W * .36 + 17} 74l7-7 7 7M${W * .36 + 34} 74l7-7 7 7" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    const sw = long ? 104 : 92; h += r(W - 60 - sw, 7.5, sw, 11.5, '#0A0C0E', 2.5) + `<text x="${W - 60 - sw / 2}" y="16.6" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFB52E" class="sign">${sign}</text>`;
    h += `<path d="M${W - 8} 22q8 1 8 10v9" fill="none" stroke="#15181C" stroke-width="3" stroke-linecap="round"/>${r(W - 14, 64, 11, 8, '#FFF6CF', 3)}${r(6, 62, 5, 13, '#FF6B3C', 2)}`;
    return `<g>${h}${(long ? [54, 214, 342] : [62, 236]).map(x => `<path d="M${x - 20} 89a20 20 0 0 1 40 0z" fill="#101418"/>` + wheel(x, 89, 1.06)).join('')}</g>`;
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
  const legs = (c, d) => `<g transform="translate(0 -29)"><g class="lb"><path d="M0 0V25" stroke="${d}" stroke-width="7" stroke-linecap="round"/><path d="M-2 27H7" stroke="#15181C" stroke-width="5" stroke-linecap="round"/></g><g class="la"><path d="M0 0V25" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M-2 27H7" stroke="#15181C" stroke-width="5" stroke-linecap="round"/></g></g>`;
  const head = (k, y = -64, hair = '#1B1513') => `<path d="M-2 ${y + 4}h5v8h-5z" fill="${skin[k]}"/><circle cx="1" cy="${y}" r="7" fill="${skin[k]}"/><path d="M-6.5 ${y + 1}A7.5 7.5 0 0 1 7 ${y - 4.5}Q2 ${y - 4} -1 ${y - 2}L-2 ${y + 3}Z" fill="${hair}"/>`;
  const torso = c => `<path d="M-7 -28V-46Q-7 -54 1 -54T8 -46V-28Z" fill="${c}"/>`;
  // late for the bus: runs behind it, one hand up, bag flying
  const late = () => `<g class="fast"><g transform="translate(-4 -40)"><g class="bag"><rect x="-26" y="-3" width="17" height="13" rx="2.5" fill="#7A4A25"/><path d="M-9 0L2 -6" stroke="#7A4A25" stroke-width="2.5"/></g></g><g class="hop">${legs('#2E3A4A', '#222C39')}<g transform="rotate(9 0 -28)">${torso('#F4F6F7')}<path d="M4 -53l3 14-3 4-3-4z" fill="#D4202A"/>${head(0)}<g transform="translate(2 -50)"><g class="wave"><path d="M0 0L10 -9L14 -23" fill="none" stroke="#E3E7EA" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14.5" cy="-26" r="3.2" fill="${skin[0]}"/></g></g></g></g></g>`;
  // a white dress with a woven border, a shawl, an umbrella against the sun
  const lady = () => `<g><g transform="translate(0 -14)"><g class="lb"><path d="M0 0V12H6" fill="none" stroke="#5B3B2A" stroke-width="4" stroke-linecap="round"/></g><g class="la"><path d="M0 0V12H6" fill="none" stroke="#6F4A35" stroke-width="4" stroke-linecap="round"/></g></g><path d="M-6 -46Q-6 -54 1 -54T7 -46L13 -9H-13Z" fill="#fff"/><path d="M-12.3 -14H12.300L13 -9H-13Z" fill="#2E9C5C"/><path d="M-12.7 -11.600H12.7" stroke="#FFC91F" stroke-width="1.8"/>${head(1)}<path d="M-8 -30Q-10 -52 -7 -63Q-4 -73 4 -71.500Q-1 -66 -1 -58Q8 -50 6 -36Q0 -44 -8 -30Z" fill="#F1ECE1"/><path d="M4 -46L12 -52" stroke="${skin[1]}" stroke-width="4" stroke-linecap="round"/><path d="M12 -50V-88" stroke="#4B4F55" stroke-width="2"/><path d="M-14 -80Q-10 -100 12 -100T38 -80Q31 -85 25 -80Q18 -85 12 -80Q5 -85 -1 -80Q-8 -85 -14 -80Z" fill="#8E6BC4"/><path d="M-1 -80Q1 -97 12 -100Q23 -97 25 -80Q18 -85 12 -80Q5 -85 -1 -80Z" fill="#A98BD8"/></g>`;
  const sheep = (d, black) => `<g transform="translate(${d} 0)"><g class="trot">${[[-9, 'lb'], [9, 'la'], [-5, 'la'], [12, 'lb']].map(([x, c]) => `<g transform="translate(${x} -13)"><g class="${c}"><path d="M0 0V12" stroke="#2B2320" stroke-width="3.2" stroke-linecap="round"/></g></g>`).join('')}<path d="M-17 -20a7 7 0 0 1 5-10a8 8 0 0 1 13-3a8 8 0 0 1 12 3a7 7 0 0 1 3 12a7 7 0 0 1-9 6a10 10 0 0 1-13 0a7 7 0 0 1-11-8z" fill="${black ? '#5A4336' : '#FBFAF6'}"/><path d="M14 -32q9-3 13 5q0 4-5 4q-7 0-9-4z" fill="#2B2320"/><path d="M15 -30l-6 3" stroke="#2B2320" stroke-width="3.5" stroke-linecap="round"/><circle cx="20.5" cy="-29" r="1.1" fill="#fff"/></g></g>`;
  // a herder taking his sheep across town
  const herder = () => `<g>${sheep(74)}${sheep(42, true)}${legs('#4E6B52', '#3E5742')}${torso('#4E6B52')}<path d="M-9 -26Q-11 -48 -4 -54H6Q10 -46 9 -36Q0 -34 -2 -26Z" fill="#F1ECE1"/><path d="M-9.5 -29Q-5 -28 -2 -29" stroke="#D4202A" stroke-width="2"/>${head(2)}<path d="M-7 -67H10Q8 -74 1 -74T-7 -67Z" fill="#C9A15B"/><path d="M-11 -66H15" stroke="#B58C46" stroke-width="2.5" stroke-linecap="round"/><path d="M4 -46L15 -42" stroke="#F1ECE1" stroke-width="5" stroke-linecap="round"/><path d="M17 -62V0" stroke="#7A5B3A" stroke-width="2.6" stroke-linecap="round"/><circle cx="17" cy="-42" r="3" fill="${skin[2]}"/></g>`;
  // waits at the stop, looks at the phone, taps a foot
  const waiting = () => `<g transform="translate(-34 0)"><path d="M0 0V-92" stroke="#4B4F55" stroke-width="4"/><rect x="-15" y="-112" width="30" height="30" rx="7" fill="#FFC91F" stroke="#15181C" stroke-width="2.5"/><path d="M-8 -90V-101Q-8 -105 -4 -105H4Q8 -105 8 -101V-90ZM-5.5 -102V-96H5.500V-102Z" fill="#15181C" fill-rule="evenodd"/></g><path d="M-3 -29V-4M4 -29V-4" stroke="#3B5C8C" stroke-width="7" stroke-linecap="round"/><path d="M-5 -2H4" stroke="#15181C" stroke-width="5" stroke-linecap="round"/><g transform="translate(2 -2)"><path d="M0 0H9" class="toe" stroke="#15181C" stroke-width="5" stroke-linecap="round"/></g><rect x="-15" y="-50" width="10" height="19" rx="4" fill="#2E9C5C"/>${torso('#E4572E')}<g class="nod">${head(1)}</g><path d="M0 -47L5 -37L13 -43" fill="none" stroke="#C9461F" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14" cy="-44" r="3" fill="${skin[1]}"/><rect x="13" y="-53" width="4.5" height="9" rx="1.2" fill="#15181C"/>`;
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
      <g class="taxi"><g transform="translate(0 440)">${taxi()}</g></g><g class="shift"><g class="bus b2"><g transform="translate(835 397) scale(1.22)"><g class="bob">${bus('S', other)}</g></g></g><g class="bus b1"><g transform="translate(765 397) scale(1.22)"><g class="bob">${bus('A', sign, true)}</g></g></g></g>
      <rect x="0" y="552" width="1600" height="6" class="kerb"/><rect x="0" y="558" width="1600" height="40" class="pave"/>${lamps(27, i => `<path d="M${i * 62} 558l-14 40" class="slab"/>`)}
      <g transform="translate(700 580)">${waiting()}</g><g transform="translate(980 577)"><g class="pw p1">${lady()}</g></g><g transform="translate(560 588)"><g class="pw p2">${herder()}</g></g><g transform="translate(1120 584)"><g class="pw p3">${late()}</g></g></svg>`;
  }
  const pic = (kind, sign, line) => kind === 'R' ? `<svg viewBox="-2 -14 450 102" aria-hidden="true">${train(line === 'S-N' ? '#2B6CC4' : undefined)}</svg>` : `<svg viewBox="2 0 ${kind === 'A' ? 402 : 302} 106" aria-hidden="true">${bus(kind, sign, kind === 'A')}</svg>`;
  // ---- the same vehicles standing at an angle: a side, a front and a roof, each tilted
  function angled(kind, sign, line) {
    const R = kind === 'R', A = kind === 'A', rail = line === 'S-N' ? ['#2B6CC4', '#1D4F96'] : ['#159A5B', '#0E7442'];
    // [side above, side below, roof, front frame, front below, dark edge]
    const C = A ? ['#FFC226', '#D4202A', '#FFD766', '#F0AE12', '#B5141E', '#8E0D15'] : R ? ['#F7F9FA', '#F7F9FA', '#FFFFFF', '#E1E7EB', '#E1E7EB', '#C5CED4'] : ['#35A9DC', '#2397CC', '#8ED2F0', '#1F8FC4', '#1A7FB0', '#12648C'];
    const W = R ? 340 : 280, H = 104, F = 92, sx = .84, sy = -.3, fx = .74, fy = .3, X0 = F * fx, Y0 = 118, lx = W * sx, ly = W * sy, th = -F * fy;
    const side = h => `<g transform="matrix(${sx} ${sy} 0 1 ${X0} ${Y0})">${h}</g>`, front = h => `<g transform="matrix(${fx} ${fy} 0 1 0 ${Y0 + th})">${h}</g>`, p = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
    const roof = (a, b, c, d, f, z = 0) => `<path d="M${[[a, c], [b, c], [b, d], [a, d]].map(([u, v]) => p(u * sx + v * fx, Y0 + th + u * sy + v * fy - z)).join('L')}Z" fill="${f}"/>`;
    const unit = (a, b) => roof(a, b, 22, 70, A ? '#E0A011' : R ? '#C9D2D8' : '#5DB9E0') + roof(a, b, 22, 70, A ? '#F3B726' : R ? '#E4E9EC' : '#A9DDF4', 7);
    const n = R ? 7 : 6, ww = (W - 22) / n; let win = '';
    if (!A) win += r(0, 17, W, R ? 34 : 40, glass);
    for (let i = 0; i < n; i++) { const door = R ? i === 1 || i === 4 : i === 0 || i === 3, x = 12 + i * ww; win += door ? r(x + 2, 18, ww - 7, 72, glass, 4) + `<path d="M${x + ww / 2 - 1.5} 19v70" stroke="${R ? '#EEF2F4' : C[0]}" stroke-width="2.6"/>` : (A ? r(x, 19, ww - 6, 35, glass, 4) : '') + rider(x + ww / 2 - 3, 38, ['#8FA3B5', '#C98B6A', '#3E7CB1'][i % 3]); win += shine(x + 5, 21, 30); }
    const tyre = x => `<path d="M${x - 22} ${H - 4}a22 22 0 0 1 44 0z" fill="#101418"/><circle cx="${x}" cy="${H}" r="17" fill="#15181C"/><circle cx="${x}" cy="${H}" r="9" fill="#C9D1D8"/><circle cx="${x}" cy="${H}" r="3.2" fill="#15181C"/>`;
    const low = R ? `<path d="M0 88Q${W * .2} 70 ${W * .45} 84T${W} 72V${H - 4}H0Z" fill="${rail[0]}"/><path d="M0 0H${W}V9H0Z" fill="${rail[0]}"/>` : A ? `<path d="M0 66Q${W * .3} 56 ${W * .6} 64T${W} 56V${H - 4}H0Z" fill="${C[1]}"/>` : `<path d="M0 72Q${W * .4} 64 ${W} 74V${H - 4}H0Z" fill="${C[1]}"/>`;
    const body = `<path d="M0 0H${W - 8}Q${W} 0 ${W} 8V${H - 4}H0Z" fill="${C[0]}"/>${low}${win}${r(0, H - 13, W, 9, R ? '#39434B' : C[5])}${A || R ? '' : `<path d="M${W * .24} 86l8-8 8 8M${W * .24 + 19} 86l8-8 8 8M${W * .24 + 38} 86l8-8 8 8" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`}${R ? r(W * .52, 0, 13, H - 4, '#4B555D') + [70, W * .42, W - 60].map(x => r(x - 24, H - 8, 48, 12, '#15181C', 4)).join('') : tyre(54) + tyre(W - 50)}`;
    const nose = R ? `<path d="M0 26Q0 0 26 0H${F}V${H - 2}H16Q0 ${H - 2} 0 ${H - 18}Z" fill="${rail[1]}"/><path d="M7 30Q7 8 28 8H${F - 4}V68H7Z" fill="${glass}"/><path d="M0 68H${F}V${H - 2}H16Q0 ${H - 2} 0 ${H - 18}Z" fill="#fff"/><path d="M4 74L30 80V86L6 84ZM${F - 2} 78L${F - 26} 81V87L${F - 2} 88Z" fill="#17222C"/><circle cx="16" cy="80" r="3.5" fill="#FFF6CF"/><circle cx="${F - 13}" cy="83" r="3.5" fill="#FFF6CF"/>`
      : `<path d="M0 9Q0 0 9 0H${F}V${H - 2}H9Q0 ${H - 2} 0 ${H - 11}Z" fill="${C[3]}"/>${r(5, 18, F - 9, 48, glass, 8)}${A ? `<path d="M0 68H${F}V${H - 2}H9Q0 ${H - 2} 0 ${H - 11}Z" fill="${C[4]}"/>` : ''}<path d="M22 66h${F - 44}l-5 14h${-(F - 54)}z" fill="${A ? '#8E0D15' : '#12648C'}"/>${r(6, 74, 20, 9, '#FFF6CF', 4.5)}${r(F - 25, 74, 20, 9, '#FFF6CF', 4.5)}${r(2, 91, F - 2, 9, '#15181C', 3)}${r(33, 86, F - 64, 8, '#F4F6F7', 1.5)}`;
    return `<svg viewBox="-12 ${R ? -14 : 2} ${(X0 + lx + 20).toFixed(0)} ${R ? 262 : 244}" aria-hidden="true"><path d="M${p(6, Y0 + H - 6)}L${p(X0, Y0 + H + 20)}L${p(X0 + lx + 6, Y0 + H + ly + 20)}L${p(lx + 8, Y0 + H + ly - 16)}Z" fill="#0B1420" opacity=".2"/>
      <path d="M${p(0, Y0 + th)}L${p(X0, Y0)}L${p(X0 + lx, Y0 + ly)}L${p(lx, Y0 + ly + th)}Z" fill="${C[2]}" stroke="${C[2]}" stroke-width="7" stroke-linejoin="round"/>${R ? roof(0, W, 0, 9, rail[0]) : ''}${unit(W * .24, W * .42)}${unit(W * .62, W * .8)}
      ${side(body)}${front(`${nose}<path d="M16 62l17-38h13l-17 38z" fill="#fff" opacity=".16"/>${r(14, R ? 11 : 4, F - 26, 13, '#0A0C0E', 3)}<text x="${F / 2 + 1}" y="${R ? 21.5 : 14.5}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#FFB52E" class="sign">${sign}</text>`)}${R ? '' : `<path d="M-2 ${Y0 + th + 20}q-8 2-7 12v8" fill="none" stroke="#15181C" stroke-width="4" stroke-linecap="round"/><path d="M${X0 + 1} ${Y0 + 18}q7 0 7 9v9" fill="none" stroke="#15181C" stroke-width="4" stroke-linecap="round"/>`}</svg>`;
  }
  // ---- a crossing seen from above, with the hubs as pins
  function crossing() {
    const U = 34, q = (x, y, z = 0) => `${((x - y) * U * .866 + 420).toFixed(1)} ${((x + y) * U * .5 - z + 30).toFixed(1)}`;
    const poly = (pts, f, m = '') => `<path d="M${pts.map(a => q(...a)).join('L')}Z" fill="${f}" ${m}/>`, flat = (x, y, w, d, f, z = 0) => poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], f);
    let o = flat(-4, -4, 24, 24, '#E3E7EA') + flat(6, -4, 3, 24, '#A9B2BA') + flat(-4, 6, 24, 3, '#A9B2BA');
    for (let i = -3.6; i < 20; i += 1.3) { if (i < 5.4 || i > 9.2) o += flat(7.42, i, .16, .7, '#F4F6F7') + flat(i, 7.42, .7, .16, '#F4F6F7'); }
    for (let i = 0; i < 6; i++) { o += flat(6.2 + i * .47, 5.1, .24, .7, '#fff') + flat(6.2 + i * .47, 9.2, .24, .7, '#fff') + flat(5.1, 6.2 + i * .47, .7, .24, '#fff') + flat(9.2, 6.2 + i * .47, .7, .24, '#fff'); }
    const box = (x, y, w, d, h, c) => { let s = poly([[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, h], [x, y + d, h]], c[0]) + poly([[x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, h], [x + w, y, h]], c[1]) + flat(x, y, w, d, c[2], h);
      for (let z = 14; z < h - 10; z += 17) { for (let i = 0; i < w - .3; i += .75) s += poly([[x + i + .18, y + d, z], [x + i + .6, y + d, z], [x + i + .6, y + d, z + 9], [x + i + .18, y + d, z + 9]], c[3]); for (let i = 0; i < d - .3; i += .75) s += poly([[x + w, y + i + .18, z], [x + w, y + i + .6, z], [x + w, y + i + .6, z + 9], [x + w, y + i + .18, z + 9]], c[4]); } return s; };
    const W = ['#F6F7F8', '#D5DBE0', '#FFFFFF', '#B8C6D1', '#A2B2BF'], Y = ['#F3C76B', '#D9A743', '#FBDD98', '#8A6A2A', '#7A5B20'], T = ['#E39378', '#C6745A', '#F2B29D', '#7C4030', '#6B3628'];
    const tree = (x, y, c) => { const [a, b] = q(x, y).split(' ').map(Number); return `<path d="M${a - 1.5} ${b}h3v-14h-3z" fill="#7A5B44"/><circle cx="${a}" cy="${b - 22}" r="12" fill="${c}"/><circle cx="${a - 4}" cy="${b - 26}" r="5" fill="#fff" opacity=".18"/>`; };
    const items = [[-3, -3, 3, 3, 90, W], [1, -3, 3.5, 2.5, 60, T], [-3, 1, 2.5, 3.5, 70, Y], [1.2, 1.2, 3, 3, 128, W], [10, -3, 3, 3, 74, Y], [14, -3, 4, 2.5, 104, W], [10.5, 1.3, 2.5, 3, 48, W], [14.5, 1, 3, 3.5, 66, T], [-3, 10, 3, 3, 58, T], [1.3, 10.2, 3, 2.5, 84, W], [-3, 14.5, 3, 3, 96, W], [1.5, 14, 3, 3.5, 50, Y], [10.5, 10.5, 2.5, 2.5, 40, Y], [14, 10.3, 3.5, 3, 62, W], [10.3, 14.2, 3, 3, 72, W], [14.5, 14.5, 3, 3, 34, T]];
    items.sort((a, b) => a[0] + a[1] - b[0] - b[1]); items.forEach(b => { o += box(...b); });
    [[5.3, 2.5], [5.3, 4.6], [5.3, 11], [5.3, 14.5], [9.7, 3], [9.7, 12.8], [9.7, 17], [12, 5.4], [16.5, 5.4], [3, 9.7], [13, 9.7], [17, 9.7]].forEach((a, i) => { o += tree(a[0], a[1], i % 3 === 1 ? '#8E6BC4' : '#4F9A62'); });
    return `<svg viewBox="0 0 840 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`;
  }
  root.Scene = { city, pic, angled, crossing };
})(window);
