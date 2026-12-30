// Opens instantly from the saved copy, so it works offline. To release a new
// version, bump VERSION: the phone then downloads all the files together and switches over.
const VERSION = 3;
const CACHE = `pareto10-v${VERSION}`;
const FILES = ['./', 'index.html', 'app.js', 'figures.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(async f => {
    const r = await fetch(`${f}?v=${VERSION}`, { cache: 'reload' }); // ?v= skips any stale copy on the server side
    if (!r.ok) throw new Error(`${f}: ${r.status}`);
    await c.put(f, r);
  }))));
});
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('pareto10') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE)
    .then(c => c.match(e.request, { ignoreSearch: true }))
    .then(hit => hit || fetch(e.request)));
});
