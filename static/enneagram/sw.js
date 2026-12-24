// Opens from this device first, so it works with no internet, and fetches a fresh copy
// in the background for the next time it is opened.
const CACHE = 'enneagram-guide';
const FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)));
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const key = e.request.mode === 'navigate' ? './' : e.request;
    const kept = await cache.match(key);
    if (kept && url.pathname.includes('/iroh/')) return kept; // its names change when it does
    const fresh = fetch(e.request).then((r) => { if (r.ok) cache.put(key, r.clone()); return r; });
    if (!kept) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return kept;
  })());
});
