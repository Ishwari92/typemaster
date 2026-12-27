/*
 * Offline support. The build fills in VERSION and FILES (see plugin.js).
 *
 * Every version keeps its own complete copy of the app, so the page and its
 * scripts always match. A new version waits until the user accepts it or
 * closes every tab, so it can never interrupt a test.
 */
const VERSION = '__VERSION__';
const FILES = __FILES__;
const PREFIX = 'typemaster-';
const CACHE = PREFIX + VERSION;

self.addEventListener('install', (event) => {
  const requests = FILES.map((url) => new Request(url, { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(names.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n)));
      await self.clients.claim(); // offline works from the first visit
    })(),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'activate') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  // The app has one page; its routes are in the hash. Anything else, such as a
  // future API, goes to the network untouched.
  const path = url.pathname === '/index.html' ? '/' : url.pathname;
  if (!FILES.includes(path)) return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => (await cache.match(path)) ?? fetch(request)),
  );
});
