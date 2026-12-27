// Keeps the whole app on the phone. Raise the number when any file changes.
const V = 'addisbus-31';
const FILES = ['./', 'index.html', 'style.css', 'phone.css', 'app.js', 'icons.js', 'paths.js', 'streetmap.js', 'map/maplibre-gl.css', 'search.js', 'scene.js', 'sound.js', 'near.js', 'alarm.js', 'account.js', 'street.js', 'data.js', 'fonts/latin.woff2', 'fonts/ethiopic.woff2', 'icon.svg', 'logo-en.svg', 'logo-am.svg', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => (x.startsWith('addisbus-') && x !== V) || (x.startsWith('addismap-') && x !== MAP)).map(x => caches.delete(x)))).then(() => self.clients.claim())));
// The street map is large, so it is kept the first time it is opened. Raise its number when map/ changes.
const MAP = 'addismap-1';
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(f => {
    if (f.ok && u.pathname.includes('/map/')) { const c = f.clone(); e.waitUntil(caches.open(MAP).then(k => k.put(e.request, c))); }
    return f;
  })));
});
