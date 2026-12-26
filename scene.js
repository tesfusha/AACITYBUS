/* The pictures: the city on the home page, and the three vehicles. Drawn here, no image files. */
(function (root) {
  'use strict';
  const r = (x, y, w, h, f, k = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${k ? ` rx="${k}"` : ''} ${more}/>`;
  const wheel = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="13" fill="#18191A"/><g class="spin"><circle r="7" fill="#CFD0D1"/><path d="M-6 0H6M0-6V6" stroke="#18191A" stroke-width="2"/></g></g>`;
  const INKG = '#202122', glass = INKG, shine = (x, y, h) => `<path d="M${x} ${y + h}l${h * .42} ${-h}h${h * .3}l${-h * .42} ${h}z" fill="#fff" opacity=".17"/>`;
  const rider = (x, y, c) => `<path d="M${x - 7} ${y + 13}q0-9 7-9t7 9z" fill="${c}"/><circle cx="${x}" cy="${y}" r="4.4" fill="#C4C9CD"/>`;
  // side views, drawn after the real vehicles. Anbessa: yellow above, red below, long with a bend in the middle.
  // Sheger: sky blue with one dark band of glass
  function bus(kind, sign, long) {
    const A = kind !== 'S', glass = A ? INKG : '#DDE1E4', W = long ? 400 : 300, up = A ? '#FFC91F' : '#2B2F35', low = A ? '#23272C' : '#1C1F24', dark = A ? '#000000' : '#000000', bend = long ? 250 : -1;
    const id = 'b' + kind + (long ? 'l' : '');
    let h = `<defs><clipPath id="${id}"><path d="M7 88V22Q7 7 22 7H${W - 24}Q${W - 9} 7 ${W - 6} 24L${W - 3} 56V82Q${W - 3} 89 ${W - 10} 89H7Z"/></clipPath></defs><path d="M${W * .06} 97H${W * .97}" stroke="#131415" stroke-width="9" stroke-linecap="round" opacity=".2"/>
      <path d="M46 7v-5h52v5zM${W - 128} 7v-5h48v5z" fill="${A ? '#E0A800' : '#4A5057'}"/><g clip-path="url(#${id})">${r(0, 0, W, 100, up)}<path d="M0 60Q${W * .3} 50 ${W * .56} 58T${W} 52V100H0Z" fill="${low}"/>${A ? '' : r(0, 17, W, 38, glass)}${r(0, 82, W, 10, dark)}`;
    const slots = long ? [[14, 'w'], [52, 'd'], [90, 'w'], [128, 'w'], [166, 'd'], [204, 'w'], [276, 'w'], [314, 'd']] : [[14, 'w'], [52, 'w'], [90, 'd'], [130, 'w'], [168, 'w'], [206, 'd']];
    slots.forEach(([x, k], i) => { h += k === 'd' ? r(x, 17, 33, 66, glass, 4) + `<path d="M${x + 16.5} 18v64" stroke="${A ? '#FFC91F' : '#2B2F35'}" stroke-width="2.4"/>` + shine(x + 3, 30, 42) : r(x, 19, 34, 32, glass, 4) + (i % 2 ? rider(x + 11, 37, '#A4AAB0') : rider(x + 23, 38, '#FFC91F')) + shine(x + 4, 20, 30); });
    if (long) h += r(bend, 5, 20, 82, '#5C5D5E') + [3, 8, 13, 18].map(d => `<path d="M${bend + d} 7v79" stroke="#414243" stroke-width="2"/>`).join('');
    h += `<path d="M${W - 47} 19H${W - 14}Q${W - 11} 19 ${W - 10} 24L${W - 5} 58H${W - 47}Z" fill="${glass}"/>${rider(W - 32, 38, '#FFFFFF')}${shine(W - 34, 20, 34)}</g>`;
    if (!A) h += `<path d="M${W * .36} 74l7-7 7 7M${W * .36 + 17} 74l7-7 7 7M${W * .36 + 34} 74l7-7 7 7" fill="none" stroke="#FFC91F" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`;
    const sw = long ? 104 : 92; h += r(W - 60 - sw, 7.5, sw, 11.5, '#0C0D0E', 2.5) + `<text x="${W - 60 - sw / 2}" y="16.6" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFC91F" class="sign">${sign}</text>`;
    h += `<path d="M${W - 8} 22q8 1 8 10v9" fill="none" stroke="#18191A" stroke-width="3" stroke-linecap="round"/>${r(W - 14, 64, 11, 8, '#FFF6CF', 3)}${r(6, 62, 5, 13, '#FFC91F', 2)}`;
    return `<g>${h}${(long ? [54, 214, 342] : [62, 236]).map(x => `<path d="M${x - 20} 89a20 20 0 0 1 40 0z" fill="#131415"/>` + wheel(x, 89, 1.06)).join('')}</g>`;
  }
  // the light rail: white, dark glass, a coloured roof line and a sweep along the bottom. Green runs east-west, blue north-south
  function train(c = '#15181C') {
    const id = 't' + c.slice(1); let w = '';
    for (let i = 0; i < 11; i++) { const x = 58 + i * 30; if (i === 3 || i === 7) continue; w += i % 4 === 1 ? r(x, 19, 24, 46, glass, 3) + `<path d="M${x + 12} 19v46" stroke="#F1F2F3" stroke-width="2"/>` : r(x, 20, 26, 25, glass, 3) + (i % 3 ? rider(x + 13, 35, ['#A4AAB0', '#FFC91F', '#FFFFFF'][i % 3]) : ''); w += shine(x + 3, 21, 23); }
    return `<g><defs><clipPath id="${id}"><path d="M4 62Q4 14 46 9H400Q442 14 442 62Q442 72 430 72H16Q4 72 4 62Z"/></clipPath></defs>${r(30, 70, 386, 8, '#363738', 3)}<g clip-path="url(#${id})">${r(0, 0, 446, 80, '#F9FAFB')}<path d="M0 0H446V16H0Z" fill="${c}"/><path d="M0 74V60Q60 74 120 60T260 60T446 58V80H0Z" fill="${c}"/><path d="M0 74V68Q60 80 120 67T260 67T446 66V80H0Z" fill="#fff" opacity=".35"/>${w}
      <path d="M0 58Q6 22 44 18H52V58Z" fill="${glass}"/><path d="M446 58Q440 22 402 18H394V58Z" fill="${glass}"/>${shine(26, 24, 30)}${shine(400, 24, 30)}<path d="M52 16Q58 40 48 72" fill="none" stroke="${c}" stroke-width="6"/><path d="M394 16Q388 40 398 72" fill="none" stroke="${c}" stroke-width="6"/>${r(146, 6, 12, 66, '#535455')}${r(266, 6, 12, 66, '#535455')}</g>${r(430, 61, 9, 5, '#FFF6CF', 2)}${r(7, 61, 9, 5, '#FFF6CF', 2)}
      ${[62, 92, 192, 222, 342, 372].map(x => `<circle cx="${x}" cy="77" r="6.5" fill="#131415"/><circle cx="${x}" cy="77" r="2.6" fill="#959697"/>`).join('')}<path d="M196 9L212 -5L226 -11M218 9L212 -5M214 -11H238" fill="none" stroke="#363738" stroke-width="2.8" stroke-linecap="round"/></g>`;
  }
  // the blue and white minibus taxi, facing left
  const taxi = () => `<g><path d="M8 62H138" stroke="#131415" stroke-width="7" stroke-linecap="round" opacity=".2"/><path d="M4 56V36L24 12Q28 6 36 6H130Q140 6 140 16V56Q140 60 136 60H8Q4 60 4 56Z" fill="#F6F7F8"/><path d="M4 36H140V56Q140 60 136 60H8Q4 60 4 56Z" fill="#15181C"/><path d="M12 34L28 14Q30 11 34 11H42V34Z" fill="${glass}"/>${r(47, 11, 26, 23, glass, 3)}${r(78, 11, 26, 23, glass, 3)}${r(109, 11, 25, 23, glass, 3)}${rider(60, 24, '#FFC91F')}${rider(91, 24, '#A4AAB0')}${rider(121, 24, '#FFFFFF')}${r(4, 42, 7, 7, '#FFF6CF', 2)}${wheel(34, 60, .8)}${wheel(112, 60, .8)}</g>`;
  // buildings: x, width, height, wall, kind of windows
  function block(x, w, h, k, style, base = 392) {
    const y = base - h; let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="w${k}"/>`;
    s += `<rect x="${x + w - Math.min(16, w * .22)}" y="${y}" width="${Math.min(16, w * .22)}" height="${h}" class="shade"/>`;
    const cols = Math.max(2, Math.round(w / 21)), rows = Math.floor((h - 18) / 21), cw = (w - 12) / cols;
    for (let a = 0; a < rows; a++) {
      if (style === 'band') s += `<rect x="${x + 6}" y="${y + 12 + a * 21}" width="${w - 12}" height="10" class="g h${k}${(a * 7 + x) % 5 === 0 ? ' lit' : ''}"/>`;
      else for (let b = 0; b < cols; b++) s += `<rect x="${(x + 6 + b * cw + 2).toFixed(1)}" y="${y + 12 + a * 21}" width="${(cw - 5).toFixed(1)}" height="12" class="g h${k}${(a * 5 + b * 3 + x) % 4 === 0 ? ' lit' : ''}"/>`;
    }
    return s;
  }
  const tree = (x, y, s, k) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0L-2-34H2L3 0Z" class="trunk"/><path d="M0-22L-14-40M0-26L13-42" stroke-width="3" class="twig"/><g class="${k}"><circle cx="-16" cy="-46" r="17"/><circle cx="14" cy="-48" r="19"/><circle cx="-2" cy="-62" r="20"/></g></g>`;
  const gum = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" class="gum"><path d="M-2 0V-52H2V0Z" class="trunk"/><path d="M0-86C16-66 15-34 0-22C-15-34-16-66 0-86Z"/></g>`;
  function city(sign, other) {
    let far = '', near = '', gums = '', pillars = '', marks = '';
    [[20, 60, 96], [92, 74, 130], [178, 52, 84], [250, 66, 118], [330, 88, 92], [520, 60, 136], [604, 84, 98], [742, 56, 150], [812, 78, 112], [1010, 62, 142], [1086, 92, 104], [1310, 70, 124], [1392, 84, 96], [1494, 90, 140]].forEach((b, i) => { far += block(b[0], b[1], b[2], 'f', i % 2 ? 'band' : 'grid'); });
    [[-10, 84, 118, 1, 'grid'], [140, 92, 158, 2, 'band'], [300, 70, 126, 3, 'grid'], [412, 96, 186, 1, 'band'], [560, 78, 138, 4, 'grid'], [690, 84, 206, 2, 'grid'], [860, 100, 148, 3, 'band'], [968, 58, 196, 1, 'grid'], [1120, 96, 226, 2, 'band'], [1236, 78, 152, 4, 'grid'], [1348, 66, 184, 3, 'grid'], [1440, 100, 132, 1, 'band'], [1552, 70, 172, 2, 'grid']].forEach(b => { near += block(...b); });
    // a round tower with a slanted crown, and a dome with a cross
    near += `<path d="M1142 166V150L1194 120V166Z" class="w2"/><path d="M1168 135V104" class="mast"/><path d="M722 186H752V170H722Z" class="w2"/><path d="M737 170V146" class="mast"/>`;
    near += `<g><path d="M604 392V330H664V392Z" class="w5"/><path d="M598 332Q634 284 670 332Z" class="dome"/><path d="M634 302V282M627 289H641" class="cross"/><path d="M626 392V362Q634 350 642 362V392Z" class="g"/></g>`;
    for (let i = 0; i < 46; i++) { const x = 18 + i * 35 + (i * 37 % 19); gums += gum(x, 268 + Math.sin(x / 190) * 26 + (i * 13 % 17), .34 + (i * 7 % 5) * .05); }
    for (let x = 40; x < 1640; x += 150) pillars += `<path d="M${x} 416H${x + 34}L${x + 26} 428V470H${x + 8}V428Z" class="deck2"/>`;
    for (let x = -10; x < 1600; x += 96) marks += r(x, 527, 50, 5, '#fff', 0, 'opacity=".75"');
    return `<svg class="city" viewBox="0 0 1600 560" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g class="sun"><circle cx="1290" cy="96" r="44"/></g><g class="stars">${[[900, 60], [1020, 36], [1150, 88], [1430, 50], [1540, 110]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="2.2"/>`).join('')}</g>
      <g class="cloud"><path d="M900 92a24 24 0 0 1 44-14 32 32 0 0 1 60 8 20 20 0 0 1 6 40H908a18 18 0 0 1-8-34z"/><path d="M180 66a16 16 0 0 1 30-9 22 22 0 0 1 41 6 14 14 0 0 1 4 27H186a12 12 0 0 1-6-24z"/></g>
      <path class="hill1" d="M0 268C120 196 220 176 330 196C450 218 520 160 660 150C800 142 880 208 1010 190C1130 172 1210 130 1340 150C1460 168 1530 210 1600 200V420H0Z"/>
      <path class="hill2" d="M0 306C150 250 260 262 400 280C560 300 640 236 800 246C960 256 1040 296 1190 270C1340 246 1460 268 1600 288V430H0Z"/>${gums}
      <g class="far">${far}</g>${near}
      <rect x="0" y="388" width="1600" height="96" class="park"/>${tree(120, 474, 1.05, 'jac')}${tree(392, 476, .9, 'leaf')}${tree(536, 474, 1.15, 'jac')}${tree(812, 476, 1, 'leaf')}${tree(1052, 474, 1.15, 'jac')}${tree(1236, 476, .95, 'leaf')}${tree(1484, 474, 1.1, 'jac')}
      ${pillars}<g class="train t1"><g transform="translate(0 322)">${train()}</g></g><g class="train t2"><g transform="translate(0 322)">${train('#FFC91F')}</g></g><rect x="0" y="400" width="1600" height="17" class="deck"/><rect x="0" y="397" width="1600" height="4" class="deck2"/>
      <rect x="0" y="470" width="1600" height="14" class="kerb"/><rect x="0" y="484" width="1600" height="76" class="road"/>${marks}
      <g class="flowers">${Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 97 + 13) % 1600}" cy="${456 + (i * 31) % 13}" r="${3 + i % 2}"/>`).join('')}</g>
      <g class="taxi"><g transform="translate(0 440)">${taxi()}</g></g><g class="shift"><g class="bus b2"><g transform="translate(835 397) scale(1.22)"><g class="bob">${bus('S', other)}</g></g></g><g class="bus b1"><g transform="translate(765 397) scale(1.22)"><g class="bob">${bus('A', sign, true)}</g></g></g></g></svg>`;
  }
  const pic = (kind, sign, line) => kind === 'R' ? `<svg viewBox="-2 -14 450 102" aria-hidden="true">${train(line === 'S-N' ? '#FFC91F' : undefined)}</svg>` : `<svg viewBox="2 0 ${kind === 'A' ? 402 : 302} 106" aria-hidden="true">${bus(kind, sign, kind === 'A')}</svg>`;
  // ---- the same vehicles standing at an angle: a side, a front and a roof, each tilted
  function angled(kind, sign, line) {
    const glass = kind === 'S' ? '#DDE1E4' : INKG;
    const R = kind === 'R', A = kind === 'A', rail = line === 'S-N' ? ['#FFC91F', '#D9A200'] : ['#15181C', '#000000'];
    // [side above, side below, roof, front frame, front below, dark edge]
    const C = A ? ['#FFC91F', '#23272C', '#FFD766', '#FFC91F', '#1C1F24', '#000000'] : R ? ['#F9FAFB', '#F9FAFB', '#FFFFFF', '#E6E7E8', '#E6E7E8', '#CCCDCE'] : ['#2B2F35', '#1C1F24', '#565C63', '#1C1F24', '#1C1F24', '#000000'];
    const W = R ? 340 : 280, H = 104, F = 92, sx = .84, sy = -.3, fx = .74, fy = .3, X0 = F * fx, Y0 = 118, lx = W * sx, ly = W * sy, th = -F * fy;
    const side = h => `<g transform="matrix(${sx} ${sy} 0 1 ${X0} ${Y0})">${h}</g>`, front = h => `<g transform="matrix(${fx} ${fy} 0 1 0 ${Y0 + th})">${h}</g>`, p = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
    const roof = (a, b, c, d, f, z = 0) => `<path d="M${[[a, c], [b, c], [b, d], [a, d]].map(([u, v]) => p(u * sx + v * fx, Y0 + th + u * sy + v * fy - z)).join('L')}Z" fill="${f}"/>`;
    const unit = (a, b) => roof(a, b, 22, 70, A ? '#E0A011' : R ? '#D0D1D2' : '#3A3F45') + roof(a, b, 22, 70, A ? '#FFC91F' : R ? '#E8E9EA' : '#7A8087', 7);
    const n = R ? 7 : 6, ww = (W - 22) / n; let win = '';
    if (!A) win += r(0, 17, W, R ? 34 : 40, glass);
    for (let i = 0; i < n; i++) { const door = R ? i === 1 || i === 4 : i === 0 || i === 3, x = 12 + i * ww; win += door ? r(x + 2, 18, ww - 7, 72, glass, 4) + `<path d="M${x + ww / 2 - 1.5} 19v70" stroke="${R ? '#F1F2F3' : C[0]}" stroke-width="2.6"/>` : (A ? r(x, 19, ww - 6, 35, glass, 4) : '') + rider(x + ww / 2 - 3, 38, ['#A4AAB0', '#FFC91F', '#FFFFFF'][i % 3]); win += shine(x + 5, 21, 30); }
    const tyre = x => `<path d="M${x - 22} ${H - 4}a22 22 0 0 1 44 0z" fill="#131415"/><circle cx="${x}" cy="${H}" r="17" fill="#18191A"/><circle cx="${x}" cy="${H}" r="9" fill="#CFD0D1"/><circle cx="${x}" cy="${H}" r="3.2" fill="#18191A"/>`;
    const low = R ? `<path d="M0 88Q${W * .2} 70 ${W * .45} 84T${W} 72V${H - 4}H0Z" fill="${rail[0]}"/><path d="M0 0H${W}V9H0Z" fill="${rail[0]}"/>` : A ? `<path d="M0 66Q${W * .3} 56 ${W * .6} 64T${W} 56V${H - 4}H0Z" fill="${C[1]}"/>` : `<path d="M0 72Q${W * .4} 64 ${W} 74V${H - 4}H0Z" fill="${C[1]}"/>`;
    const body = `<path d="M0 0H${W - 8}Q${W} 0 ${W} 8V${H - 4}H0Z" fill="${C[0]}"/>${low}${win}${r(0, H - 13, W, 9, R ? '#414243' : C[5])}${A || R ? '' : `<path d="M${W * .24} 86l8-8 8 8M${W * .24 + 19} 86l8-8 8 8M${W * .24 + 38} 86l8-8 8 8" fill="none" stroke="#FFC91F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`}${R ? r(W * .52, 0, 13, H - 4, '#535455') + [70, W * .42, W - 60].map(x => r(x - 24, H - 8, 48, 12, '#18191A', 4)).join('') : tyre(54) + tyre(W - 50)}`;
    const nose = R ? `<path d="M0 26Q0 0 26 0H${F}V${H - 2}H16Q0 ${H - 2} 0 ${H - 18}Z" fill="${rail[1]}"/><path d="M7 30Q7 8 28 8H${F - 4}V68H7Z" fill="${glass}"/><path d="M0 68H${F}V${H - 2}H16Q0 ${H - 2} 0 ${H - 18}Z" fill="#fff"/><path d="M4 74L30 80V86L6 84ZM${F - 2} 78L${F - 26} 81V87L${F - 2} 88Z" fill="#202122"/><circle cx="16" cy="80" r="3.5" fill="#FFF6CF"/><circle cx="${F - 13}" cy="83" r="3.5" fill="#FFF6CF"/>`
      : `<path d="M0 9Q0 0 9 0H${F}V${H - 2}H9Q0 ${H - 2} 0 ${H - 11}Z" fill="${C[3]}"/>${r(5, 18, F - 9, 48, glass, 8)}${A ? `<path d="M0 68H${F}V${H - 2}H9Q0 ${H - 2} 0 ${H - 11}Z" fill="${C[4]}"/>` : ''}<path d="M22 66h${F - 44}l-5 14h${-(F - 54)}z" fill="${A ? '#000000' : '#000000'}"/>${r(6, 74, 20, 9, '#FFF6CF', 4.5)}${r(F - 25, 74, 20, 9, '#FFF6CF', 4.5)}${r(2, 91, F - 2, 9, '#18191A', 3)}${r(33, 86, F - 64, 8, '#F6F7F8', 1.5)}`;
    return `<svg viewBox="-12 ${R ? -14 : 2} ${(X0 + lx + 20).toFixed(0)} ${R ? 262 : 244}" aria-hidden="true"><path d="M${p(6, Y0 + H - 6)}L${p(X0, Y0 + H + 20)}L${p(X0 + lx + 6, Y0 + H + ly + 20)}L${p(lx + 8, Y0 + H + ly - 16)}Z" fill="#131415" opacity=".2"/>
      <path d="M${p(0, Y0 + th)}L${p(X0, Y0)}L${p(X0 + lx, Y0 + ly)}L${p(lx, Y0 + ly + th)}Z" fill="${C[2]}" stroke="${C[2]}" stroke-width="7" stroke-linejoin="round"/>${R ? roof(0, W, 0, 9, rail[0]) : ''}${unit(W * .24, W * .42)}${unit(W * .62, W * .8)}
      ${side(body)}${front(`${nose}<path d="M16 62l17-38h13l-17 38z" fill="#fff" opacity=".16"/>${r(14, R ? 11 : 4, F - 26, 13, '#0C0D0E', 3)}<text x="${F / 2 + 1}" y="${R ? 21.5 : 14.5}" text-anchor="middle" font-size="11.5" font-weight="800" fill="#FFC91F" class="sign">${sign}</text>`)}${R ? '' : `<path d="M-2 ${Y0 + th + 20}q-8 2-7 12v8" fill="none" stroke="#18191A" stroke-width="4" stroke-linecap="round"/><path d="M${X0 + 1} ${Y0 + 18}q7 0 7 9v9" fill="none" stroke="#18191A" stroke-width="4" stroke-linecap="round"/>`}</svg>`;
  }
  // ---- a crossing seen from above, with the hubs as pins
  function crossing() {
    const U = 34, q = (x, y, z = 0) => `${((x - y) * U * .866 + 420).toFixed(1)} ${((x + y) * U * .5 - z + 30).toFixed(1)}`;
    const poly = (pts, f, m = '') => `<path d="M${pts.map(a => q(...a)).join('L')}Z" fill="${f}" ${m}/>`, flat = (x, y, w, d, f, z = 0) => poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], f);
    let o = flat(-4, -4, 24, 24, '#E6E7E8') + flat(6, -4, 3, 24, '#B0B1B2') + flat(-4, 6, 24, 3, '#B0B1B2');
    for (let i = -3.6; i < 20; i += 1.3) { if (i < 5.4 || i > 9.2) o += flat(7.42, i, .16, .7, '#F6F7F8') + flat(i, 7.42, .7, .16, '#F6F7F8'); }
    for (let i = 0; i < 6; i++) { o += flat(6.2 + i * .47, 5.1, .24, .7, '#fff') + flat(6.2 + i * .47, 9.2, .24, .7, '#fff') + flat(5.1, 6.2 + i * .47, .7, .24, '#fff') + flat(9.2, 6.2 + i * .47, .7, .24, '#fff'); }
    const box = (x, y, w, d, h, c) => { let s = poly([[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, h], [x, y + d, h]], c[0]) + poly([[x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, h], [x + w, y, h]], c[1]) + flat(x, y, w, d, c[2], h);
      for (let z = 14; z < h - 10; z += 17) { for (let i = 0; i < w - .3; i += .75) s += poly([[x + i + .18, y + d, z], [x + i + .6, y + d, z], [x + i + .6, y + d, z + 9], [x + i + .18, y + d, z + 9]], c[3]); for (let i = 0; i < d - .3; i += .75) s += poly([[x + w, y + i + .18, z], [x + w, y + i + .6, z], [x + w, y + i + .6, z + 9], [x + w, y + i + .18, z + 9]], c[4]); } return s; };
    const W = ['#F7F8F9', '#DADBDC', '#FFFFFF', '#C3C4C5', '#AFB0B1'], Y = ['#F3C76B', '#FFC91F', '#FBDD98', '#8A6A2A', '#7A5B20'], T = ['#4A4F55', '#33373C', '#6A7076', '#FFC91F', '#D9A200'];
    const tree = (x, y, c) => { const [a, b] = q(x, y).split(' ').map(Number); return `<path d="M${a - 1.5} ${b}h3v-14h-3z" fill="#4A4F55"/><circle cx="${a}" cy="${b - 22}" r="12" fill="${c}"/><circle cx="${a - 4}" cy="${b - 26}" r="5" fill="#fff" opacity=".18"/>`; };
    const items = [[-3, -3, 3, 3, 90, W], [1, -3, 3.5, 2.5, 60, T], [-3, 1, 2.5, 3.5, 70, Y], [1.2, 1.2, 3, 3, 128, W], [10, -3, 3, 3, 74, Y], [14, -3, 4, 2.5, 104, W], [10.5, 1.3, 2.5, 3, 48, W], [14.5, 1, 3, 3.5, 66, T], [-3, 10, 3, 3, 58, T], [1.3, 10.2, 3, 2.5, 84, W], [-3, 14.5, 3, 3, 96, W], [1.5, 14, 3, 3.5, 50, Y], [10.5, 10.5, 2.5, 2.5, 40, Y], [14, 10.3, 3.5, 3, 62, W], [10.3, 14.2, 3, 3, 72, W], [14.5, 14.5, 3, 3, 34, T]];
    items.sort((a, b) => a[0] + a[1] - b[0] - b[1]); items.forEach(b => { o += box(...b); });
    [[5.3, 2.5], [5.3, 4.6], [5.3, 11], [5.3, 14.5], [9.7, 3], [9.7, 12.8], [9.7, 17], [12, 5.4], [16.5, 5.4], [3, 9.7], [13, 9.7], [17, 9.7]].forEach((a, i) => { o += tree(a[0], a[1], i % 3 === 1 ? '#FFC91F' : '#7E848A'); });
    return `<svg viewBox="0 0 840 560" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${o}</svg>`;
  }
  root.Scene = { city, pic, angled, crossing };
})(window);
