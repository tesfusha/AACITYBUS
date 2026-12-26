/* The Google map behind the trip, line and place pages. Loaded once, on the first page that shows a map.
   https://developers.google.com/maps/documentation/javascript/load-maps-js-api?utm_campaign=gmp_git_agentskills_v1 */
(function (root) {
  'use strict';
  const CASE = '#1B1F24';
  root.googleMap = function (box, lang, narrow, onReady, onFail) {
    const cfg = root.MAPS || {}; if (!cfg.key || !navigator.onLine) return onFail();
    let done = false; const fail = () => { if (done === 'bad') return; done = 'bad'; onFail(); };
    root.gm_authFailure = fail;                    // Google calls this when the key is wrong or blocked
    root.__gmapReady = async () => {
      try {
        const [{ Map, Polyline }, { AdvancedMarkerElement }, { LatLngBounds }] = await Promise.all(['maps', 'marker', 'core'].map(l => google.maps.importLibrary(l)));
        if (done === 'bad') return;
        const el = document.createElement('div'); el.className = 'gmap'; box.append(el);
        const map = new Map(el, { center: { lat: 9.01, lng: 38.76 }, zoom: 12, mapId: cfg.mapId || 'DEMO_MAP_ID', internalUsageAttributionIds: ['gmp_git_agentskills_v1'], disableDefaultUI: true, zoomControl: !narrow, clickableIcons: false, gestureHandling: narrow ? 'cooperative' : 'greedy' });
        let kept = []; const at = p => ({ lat: p[0], lng: p[1] });
        done = true;
        onReady({
          clear() { kept.forEach(k => { if (k.setMap) k.setMap(null); else k.map = null; }); kept = []; },
          way(pts, color) { const path = pts.map(at); kept.push(new Polyline({ map, path, strokeColor: CASE, strokeWeight: 10, zIndex: 1 }), new Polyline({ map, path, strokeColor: color, strokeWeight: 6, zIndex: 2 })); },
          thin(pts, color) { kept.push(new Polyline({ map, path: pts.map(at), strokeColor: color, strokeWeight: 4, strokeOpacity: .85 })); },
          walk(pts) { kept.push(new Polyline({ map, path: pts.map(at), strokeOpacity: 0, zIndex: 3, icons: [{ icon: { path: 0, scale: 2.6, fillColor: CASE, fillOpacity: 1, strokeWeight: 0 }, offset: '0', repeat: '10px' }] })); },
          mark(p, kind, text, open, rank) {
            const m = new AdvancedMarkerElement({ map, position: at(p), title: text || '', gmpClickable: !!open, zIndex: rank || (kind === 'stop' ? 5 : 9), collisionBehavior: kind === 'hub' ? 'OPTIONAL_AND_HIDES_LOWER_PRIORITY' : 'REQUIRED' }), b = document.createElement('div'); b.className = 'gm-' + kind; if (text && kind !== 'stop') { const s = document.createElement('span'); s.textContent = text; b.append(s); }
            m.append(b); if (open) { m.style.cursor = 'pointer'; m.addEventListener('gmp-click', open); } kept.push(m);
          },
          fit(pts) { const b = new LatLngBounds(); pts.forEach(p => b.extend(at(p))); map.fitBounds(b, narrow ? { top: 46, right: 40, bottom: 62, left: 40 } : 80); }
        });
      } catch (e) { fail(); }
    };
    const s = document.createElement('script'); s.async = true; s.onerror = fail;
    s.src = 'https://maps.googleapis.com/maps/api/js?' + new URLSearchParams({ key: cfg.key, v: 'weekly', loading: 'async', libraries: 'marker', language: lang, region: 'ET', callback: '__gmapReady' });
    document.head.append(s); setTimeout(() => { if (!done) fail(); }, 15000);
  };
})(window);
