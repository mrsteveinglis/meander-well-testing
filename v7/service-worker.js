// V7 offline repair: refresh all assets on installation, including corrected app.js.
const CACHE = 'meander-v7-isolated-3';
const base = self.registration.scope;
const assets = ['index.html', 'app.js', 'manifest.webmanifest'].map(p => new URL(p, base).href);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(assets.map(url => new Request(url, {cache: 'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(base)) return;
  const url = new URL(request.url);
  const canonical = url.origin + url.pathname;
  const index = assets[0];
  if (request.mode === 'navigate' && (canonical === base || canonical === index)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(index)) || fetch(request);
    })());
  } else if (assets.includes(canonical)) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(canonical)) || fetch(request);
    })());
  }
});
