/* The street map behind the trip, line and place pages. It is one file in this folder (map/addis.bin), so there is no key, no bill
   and no outside company. Loaded on the first page that shows a map; until it is ready, or if it cannot run, the drawn map stays. */
(function (root) {
  'use strict';
  const INK = '#15181C', here = p => new URL(p, document.baseURI).href;
  const add = (tag, o) => new Promise((ok, no) => { const e = Object.assign(document.createElement(tag), o); e.onload = ok; e.onerror = no; document.head.append(e); });
  // addis.bin: 4 bytes with the length of the list, the list {name: [start, size]}, then the pieces, each zipped
  let pack = null;
  async function piece(name) {
    const at = pack.list[name]; if (!at) return new ArrayBuffer(0);
    const s = new Blob([pack.bytes.subarray(pack.base + at[0], pack.base + at[0] + at[1])]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(s).arrayBuffer();
  }
  function style(lang) {
    const col = c => ({ type: 'geojson', data: { type: 'FeatureCollection', features: [] } }), name = ['get', lang], is = (...k) => ['in', ['get', 'k'], ['literal', k]];
    const w = (...s) => ['interpolate', ['exponential', 1.5], ['zoom'], ...s], text = (o, p) => ({ layout: { 'text-font': ['m'], 'text-field': name, ...o }, paint: { 'text-halo-color': '#fff', 'text-halo-width': 1.6, ...p } });
    const road = (id, k, color, width, min) => ({ id, type: 'line', source: 'city', 'source-layer': 'roads', minzoom: min || 0, filter: is(...k), layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': color, 'line-width': width } });
    return {
      version: 8, glyphs: 'addis://g/{range}?{fontstack}',
      sources: { city: { type: 'vector', tiles: ['addis://{z}/{x}/{y}'], minzoom: 8, maxzoom: 14 }, trip: col(), dots: col(), hubs: col() },
      layers: [
        { id: 'ground', type: 'background', paint: { 'background-color': '#EAEBEC' } },
        { id: 'site', type: 'fill', source: 'city', 'source-layer': 'landuse', filter: is('site'), paint: { 'fill-color': '#E1E2E3' } },
        { id: 'green', type: 'fill', source: 'city', 'source-layer': 'landuse', filter: is('green'), paint: { 'fill-color': '#DDDFDC' } },
        { id: 'air', type: 'fill', source: 'city', 'source-layer': 'landuse', filter: is('air'), paint: { 'fill-color': '#E0E1E2' } },
        { id: 'water', type: 'fill', source: 'city', 'source-layer': 'water', filter: ['==', ['geometry-type'], 'Polygon'], paint: { 'fill-color': '#D0D4D8' } },
        { id: 'river', type: 'line', source: 'city', 'source-layer': 'water', filter: ['==', ['geometry-type'], 'LineString'], paint: { 'line-color': '#D0D4D8', 'line-width': w(10, .6, 16, 5) } },
        { id: 'house', type: 'fill', source: 'city', 'source-layer': 'buildings', minzoom: 14, paint: { 'fill-color': '#E0E1E2', 'fill-opacity': ['interpolate', ['linear'], ['zoom'], 14, 0, 15, 1] } },
        road('path', ['p'], '#D8D9DA', w(14, .6, 18, 3), 14.5),
        road('case', ['h', 'a', 'm'], '#CCCDCE', ['interpolate', ['exponential', 1.5], ['zoom'], 11, ['match', ['get', 'k'], 'm', 0, 2], 14, ['match', ['get', 'k'], 'm', 2.6, 7], 18, ['match', ['get', 'k'], 'm', 16, 30]]),
        road('small', ['m'], '#FFFFFF', w(12, .5, 14, 1.6, 18, 14)),
        road('main', ['a'], '#FFFFFF', w(9, .8, 12, 2.4, 14, 5.4, 18, 27)),
        road('ring', ['h'], '#FFE58F', w(8, 1, 12, 3, 14, 6, 18, 28)),
        { ...road('rail', ['r'], '#B0B1B2', w(11, .8, 16, 2.5)), layout: {} },
        { id: 'roadname', type: 'symbol', source: 'city', 'source-layer': 'roads', minzoom: 13.5, filter: ['has', 'en'], ...text({ 'symbol-placement': 'line', 'text-size': 12.5 }, { 'text-color': '#636465' }) },
        { id: 'walk', type: 'line', source: 'trip', filter: ['==', ['get', 'as'], 'walk'], layout: { 'line-cap': 'round' }, paint: { 'line-color': INK, 'line-width': 5, 'line-dasharray': [0, 1.8] } },
        { id: 'thin', type: 'line', source: 'trip', filter: ['==', ['get', 'as'], 'thin'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'c'], 'line-width': 3.5, 'line-opacity': .85 } },
        { id: 'under', type: 'line', source: 'trip', filter: ['==', ['get', 'as'], 'way'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['case', ['==', ['get', 'c'], INK], '#FFFFFF', INK], 'line-width': w(10, 8, 16, 15) } },
        { id: 'over', type: 'line', source: 'trip', filter: ['==', ['get', 'as'], 'way'], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': ['get', 'c'], 'line-width': w(10, 5, 16, 10) } },
        { id: 'dots', type: 'circle', source: 'dots', paint: { 'circle-radius': w(10, 3, 15, 6), 'circle-color': '#fff', 'circle-stroke-color': INK, 'circle-stroke-width': 2 } },
        { id: 'poi', type: 'symbol', source: 'city', 'source-layer': 'pois', minzoom: 14.5, ...text({ 'text-size': 12, 'text-max-width': 8 }, { 'text-color': '#737475' }) },
        { id: 'area', type: 'symbol', source: 'city', 'source-layer': 'places', minzoom: 11.5, filter: is('area'), ...text({ 'text-size': w(11, 11.5, 15, 15), 'text-max-width': 7 }, { 'text-color': '#5B5C5D' }) },
        { id: 'dotname', type: 'symbol', source: 'dots', minzoom: 12.8, filter: ['!=', ['get', 't'], ''], ...text({ 'text-field': ['get', 't'], 'text-size': 13, 'text-variable-anchor': ['left', 'right', 'top', 'bottom'], 'text-radial-offset': .8, 'text-justify': 'auto', 'text-max-width': 9 }, { 'text-color': INK }) },
        { id: 'hubs', type: 'symbol', source: 'hubs', ...text({ 'text-field': ['get', 't'], 'text-size': w(10, 14, 14, 17), 'symbol-sort-key': ['get', 'o'], 'text-padding': 7 }, { 'text-color': INK, 'text-halo-width': 2.4 }) },
        { id: 'city', type: 'symbol', source: 'city', 'source-layer': 'places', maxzoom: 11.5, filter: is('city'), ...text({ 'text-size': 13 }, { 'text-color': '#5B5C5D' }) }
      ]
    };
  }
  root.streetMap = async function (box, lang, narrow, onReady, onFail) {
    try {
      if (!root.DecompressionStream || !Object.hasOwn || (navigator.connection || {}).saveData) throw 0;
      const [bytes] = await Promise.all([fetch(here('map/addis.bin')).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }), root.maplibregl || add('script', { src: here('map/maplibre-gl.js') })]);
      const u = new Uint8Array(bytes), n = new DataView(bytes).getUint32(0, true); pack = { bytes: u, base: 4 + n, list: JSON.parse(new TextDecoder().decode(u.subarray(4, 4 + n))) };
      const M = root.maplibregl; M.addProtocol('addis', async q => ({ data: await piece(q.url.slice(8).split('?')[0]) }));
      const el = document.createElement('div'); el.className = 'street'; box.append(el);
      const map = new M.Map({ container: el, style: style(lang), center: [38.76, 9.0], zoom: 11, minZoom: 8, maxZoom: 17.5, maxBounds: [[37.9, 8.4], [39.7, 9.9]], attributionControl: false, dragRotate: false, pitchWithRotate: false, touchPitch: false, cooperativeGestures: narrow, locale: { 'CooperativeGesturesHandler.MobileHelpText': lang === 'am' ? 'ካርታውን ለማንቀሳቀስ ሁለት ጣት ተጠቀም' : 'Use two fingers to move the map', 'CooperativeGesturesHandler.WindowsHelpText': 'Ctrl + scroll to zoom', 'CooperativeGesturesHandler.MacHelpText': '⌘ + scroll to zoom', 'NavigationControl.ZoomIn': lang === 'am' ? 'አቅርብ' : 'Zoom in', 'NavigationControl.ZoomOut': lang === 'am' ? 'አርቅ' : 'Zoom out' } });
      map.touchZoomRotate.disableRotation(); map.addControl(new M.NavigationControl({ showCompass: false }), narrow ? 'top-left' : 'bottom-left');
      await new Promise((ok, no) => { map.once('load', ok); setTimeout(no, 20000); });
      const calm = matchMedia('(prefers-reduced-motion:reduce)'), ll = p => [p[1], p[0]], point = (p, o) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: ll(p) }, properties: o });
      let ways = [], dots = [], hubs = [], pins = [], acts = {}, first = true, booked = 0;
      const put = () => { booked = 0; [['trip', ways], ['dots', dots], ['hubs', hubs]].forEach(([k, f]) => map.getSource(k).setData({ type: 'FeatureCollection', features: f })); }, soon = () => { if (!booked) booked = requestAnimationFrame(put); };
      const line = as => (pts, c) => { ways.push({ type: 'Feature', geometry: { type: 'LineString', coordinates: pts.map(ll) }, properties: { as, c: c || '' } }); soon(); };
      ['dots', 'hubs'].forEach(k => { map.on('click', k, e => { const a = acts[e.features[0].properties.id]; if (a) a(); }); map.on('mouseenter', k, () => { map.getCanvas().style.cursor = 'pointer'; }); map.on('mouseleave', k, () => { map.getCanvas().style.cursor = ''; }); });
      let id = 0;
      const sides = () => (pins.forEach(p => { const e = p.getElement(), x = map.project(p.getLngLat()).x; e.classList.remove('up', 'down'); e.classList.toggle('left', x + e.firstChild.offsetWidth + 34 > map.getContainer().clientWidth); }), clear());
      // two labels on top of each other: the later one moves above its dot, or below it
      const clear = () => { const put = []; pins.forEach(p => { const e = p.getElement(), box = () => e.firstChild.getBoundingClientRect(), dots = pins.filter(o => o !== p).map(o => o.getElement().getBoundingClientRect()), hit = () => { const a = box(); return [...put, ...dots].some(b => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom); }; for (const c of ['up', 'down']) { if (!hit()) break; e.classList.remove('up', 'down'); e.classList.add(c); } put.push(box()); }); };
      map.on('moveend', sides);
      onReady({
        speak(l) { ['roadname', 'poi', 'area', 'city'].forEach(k => map.setLayoutProperty(k, 'text-field', ['get', l])); },
        clear() { ways = []; dots = []; hubs = []; acts = {}; pins.forEach(p => p.remove()); pins = []; soon(); },
        way: line('way'), thin: line('thin'), walk: line('walk'),
        mark(p, kind, t, open, rank) {
          if (kind === 'stop' || kind === 'hub') { id++; if (open) acts[id] = open; (kind === 'stop' ? dots : hubs).push(point(p, { id, t: t || '', o: -(rank || 0) })); return soon(); }
          const b = document.createElement('div'), s = document.createElement('span'); b.className = 'pin-' + kind; s.textContent = t; b.append(s); pins.push(new M.Marker({ element: b }).setLngLat(ll(p)).addTo(map)); requestAnimationFrame(sides);
        },
        fit(pts) { map.resize(); const b = new M.LngLatBounds(); pts.forEach(p => b.extend(ll(p))); map.fitBounds(b, { padding: narrow ? { top: 56, right: 56, bottom: 76, left: 66 } : { top: 80, right: 130, bottom: 80, left: 80 }, maxZoom: 15.5, duration: first || calm.matches ? 0 : 700 }); first = false; }
      });
    } catch (e) { const el = box.querySelector('.street'); if (el) el.remove(); onFail(); }
  };
})(window);
