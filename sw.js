// The first visit saves the whole game, so it plays offline from then on.
// After that: fresh from the network when there is one, from the saved copy when there isn't.
const CACHE = 'blast-o-zombies';
const FILES = [
  './', 'index.html', 'manifest.webmanifest', 'css/style.css',
  ...'audio data kit main models places sim store view vendor/three'.split(' ').map((n) => `js/${n}.js`),
  'assets/fredoka.woff2', 'assets/titan-one.woff2', 'assets/icon-192.png', 'assets/icon-512.png',
];
// If any file fails to download, the install fails too and the browser tries again on the next visit.
self.addEventListener('install', (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))); });
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy))); }
    return r;
  }).catch(async () => (await (await caches.open(CACHE)).match(e.request, { ignoreSearch: true })) || Response.error()));
});
