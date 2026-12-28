// Simpan fail aplikasi untuk kegunaan luar talian. Data kes tidak melalui service worker ini (IndexedDB sahaja).
const CACHE = 'situasi-pbj-segamat-v1.0.1';
const FAIL = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'js/app.js', 'js/proses.js', 'js/carta.js', 'js/peta.js', 'js/stor.js', 'lib/leaflet/leaflet.js', 'lib/leaflet/leaflet.css', 'lib/read-excel-file.min.js', 'data/lokaliti.json', 'data/mukim.geojson', 'icons/ikon-192.png', 'icons/ikon-512.png', 'icons/apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FAIL.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('situasi-pbj-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'skipWaiting') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
