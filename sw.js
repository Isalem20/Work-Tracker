// Work Tracker service worker.
// IMPORTANT: change CACHE_VERSION every time you upload a new index.html.
const CACHE_VERSION = 'v2026-12-04-1';
const CACHE_NAME = 'work-tracker-' + CACHE_VERSION;
const SHELL = ['./', 'index.html', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const NAV_TIMEOUT_MS = 4000;   // on a weak connection fall back to the saved copy after 4s

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // cache:'reload' skips the browser's own HTTP cache, otherwise GitHub Pages (max-age=600)
    // can hand us the OLD index.html for up to 10 minutes and we would store that as "new".
    await Promise.all(SHELL.map(async url => {
      try {
        const res = await fetch(new Request(url, { cache: 'reload' }));
        if (res && res.ok) await cache.put(url, res);
      } catch (_) { /* one missing file must not break the install */ }
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('work-tracker-') && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function fetchFresh(url) {
  return Promise.race([
    fetch(url, { cache: 'no-cache', credentials: 'same-origin' }),   // always revalidate with the server
    new Promise((_, reject) => setTimeout(() => reject(new Error('timeout')), NAV_TIMEOUT_MS))
  ]);
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Opening the app: newest version from the network, saved copy only when offline / too slow.
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const res = await fetchFresh(req.url);
        if (!res || !res.ok) throw new Error('bad status');
        cache.put('index.html', res.clone());
        return res;
      } catch (_) {
        return (await cache.match('index.html')) || (await cache.match('./')) || Response.error();
      }
    })());
    return;
  }

  // Same-site files (icons, manifest): saved copy first, refreshed in the background.
  if (url.origin === self.location.origin) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(req);
      const network = fetch(req.url, { cache: 'no-cache' }).then(res => {
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      }).catch(() => cached);
      return cached || network;
    })());
    return;
  }

  // Other sites (the Excel library): saved after the first load so Excel export also works offline.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(req);
    if (cached) return cached;
    const res = await fetch(req);
    cache.put(req, res.clone());
    return res;
  })());
});
