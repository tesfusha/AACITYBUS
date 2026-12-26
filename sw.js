// Keeps the whole app on the phone. Raise the number when any file changes.
const V = 'addisbus-7';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'config.js', 'paths.js', 'gmap.js', 'search.js', 'scene.js', 'data.js', 'fonts/latin.woff2', 'fonts/ethiopic.woff2', 'icon.svg', 'logo-en.svg', 'logo-am.svg', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('addisbus-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET' && new URL(e.request.url).origin === location.origin) e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
