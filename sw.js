// Work Tracker — Service Worker
// Bump CACHE_VERSION any time index.html (or any cached asset) changes,
// so returning users automatically get the new version instead of a stale cached copy.
const CACHE_VERSION = 'v2026-08-28-3';
const CACHE_NAME = `work-tracker-${CACHE_VERSION}`;

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-180.png',
  'https://cdn.jsdelivr.net/npm/xlsx-js-style@1.2.0/dist/xlsx.min.js'
];

// ── INSTALL: pre-cache the core app shell ──────────────────────
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting()) // activate this version immediately, don't wait for old tabs to close
  );
});

// ── ACTIVATE: drop any caches from older versions ──────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim()) // take control of already-open tabs right away
  );
});

// ── FETCH: stale-while-revalidate ───────────────────────────────
// Serve instantly from cache when available (fast + fully offline-capable),
// while quietly re-fetching from the network in the background to refresh
// the cache for next time. If there's no cache yet and the network fails
// (fully offline first load), the request simply fails as expected.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});// ── FETCH: stale-while-revalidate ───────────────────────────────
// Serve instantly from cache when available (fast + fully offline-capable),
// while quietly re-fetching from the network in the background to refresh
// the cache for next time. If there's no cache yet and the network fails
// (fully offline first load), the request simply fails as expected.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});      .catch(() => caches.match(event.request))
  );
});      .catch(() => caches.match(event.request))
  );
});      .catch(() => caches.match(event.request))
  );
});      .catch(() => caches.match(event.request))
  );
});
