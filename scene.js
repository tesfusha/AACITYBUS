/* The pictures: the city on the home page, and the three vehicles. Drawn here, no image files. */
(function (root) {
  'use strict';
  const r = (x, y, w, h, f, k = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${k ? ` rx="${k}"` : ''} ${more}/>`;
  const wheel = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="13" fill="#15181C"/><g class="spin"><circle r="7" fill="#C9D1D8"/><path d="M-6 0H6M0-6V6" stroke="#15181C" stroke-width="2"/></g></g>`;
  // a city bus seen from the side, 300 by 100
  function bus(kind, sign) {
    const c = kind === 'S' ? { body: '#1763AE', low: '#0F4A86', band: '#FFFFFF', top: '#F3F7FA' } : { body: '#C8161F', low: '#9E0E17', band: '#FFC629', top: '#FFC629' };
    let w = '';
    [58, 98, 178, 218].forEach(x => { w += r(x, 22, 35, 29, '#1E3040', 3) + `<path d="M${x + 6} 48l12-23h8l-12 23z" fill="#fff" opacity=".16"/>`; });
    const door = x => r(x, 21, 34, 62, '#1E3040', 3) + `<path d="M${x + 17} 21v62" stroke="${c.low}" stroke-width="3"/><path d="M${x + 5} 74l8-46h3l-8 46z" fill="#fff" opacity=".16"/>`;
    return `<g><path d="M8 88V24Q8 8 24 8H276Q290 8 293 24L297 58V80Q297 88 289 88Z" fill="${c.body}"/><path d="M8 24Q8 8 24 8H276Q288 8 292 18H9Z" fill="${c.top}"/>${r(8, 56, 289, 8, c.band)}<path d="M8 78H297V80Q297 88 289 88H8Z" fill="${c.low}"/>
      ${r(16, 22, 38, 29, '#1E3040', 3)}${w}${door(138)}${door(256).replace('width="34"', 'width="20"').replace(/<path d="M273[^>]*>/, '')}<path d="M280 22H289L293 52H280Z" fill="#1E3040"/>
      ${r(60, 9, 92, 11, '#15181C', 2)}<text x="106" y="18" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFB81C" class="sign">${sign}</text>${r(290, 66, 7, 7, '#FFF3C4', 2)}${r(8, 66, 5, 9, '#FF8A3C', 1)}${wheel(66, 88)}${wheel(238, 88)}</g>`;
  }
  // the light rail train, 380 by 84
  function train() {
    const car = (x, w, n) => { let s = r(x, 12, w, 56, '#F6F8F9', 5) + r(x, 50, w, 18, '#1E7A46', 0); for (let i = 0; i < n; i++) s += r(x + 9 + i * ((w - 14) / n), 21, (w - 14) / n - 5, 22, '#1E3040', 2); return s; };
    return `<g>${r(14, 66, 352, 7, '#39434C', 3)}<path d="M30 68V28Q30 12 14 14Q2 20 2 50V62Q2 68 8 68Z" fill="#F6F8F9"/><path d="M2 50H30V68H8Q2 68 2 62Z" fill="#1E7A46"/><path d="M5 44Q6 24 15 21H25V44Z" fill="#1E3040"/>${car(28, 104, 4)}${car(138, 104, 4)}${car(248, 104, 4)}<path d="M350 68V28Q350 12 366 14Q378 20 378 50V62Q378 68 372 68Z" fill="#F6F8F9"/><path d="M350 50H378V62Q378 68 372 68H350Z" fill="#1E7A46"/><path d="M375 44Q374 24 365 21H355V44Z" fill="#1E3040"/>
      ${r(131, 16, 8, 48, '#59646E')}${r(241, 16, 8, 48, '#59646E')}${[52, 104, 164, 214, 276, 328].map(x => `<circle cx="${x}" cy="73" r="6" fill="#15181C"/>`).join('')}<path d="M182 12L192 0H200" fill="none" stroke="#39434C" stroke-width="3"/></g>`;
  }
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
  function city(sign) {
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
      ${pillars}<g class="train"><g transform="translate(0 326)">${train()}</g></g><rect x="0" y="400" width="1600" height="17" class="deck"/><rect x="0" y="397" width="1600" height="4" class="deck2"/>
      <rect x="0" y="470" width="1600" height="14" class="kerb"/><rect x="0" y="484" width="1600" height="76" class="road"/>${marks}
      <g class="flowers">${Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 97 + 13) % 1600}" cy="${456 + (i * 31) % 13}" r="${3 + i % 2}"/>`).join('')}</g>
      <g class="shift"><g class="bus"><g transform="translate(935 397) scale(1.22)">${bus('A', sign)}</g></g></g></svg>`;
  }
  const pic = (kind, sign) => kind === 'R' ? `<svg viewBox="-4 -4 388 92" aria-hidden="true">${train()}</svg>` : `<svg viewBox="2 2 302 102" aria-hidden="true">${bus(kind, sign)}</svg>`;
  root.Scene = { city, pic };
})(window);
