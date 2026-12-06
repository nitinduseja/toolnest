const CACHE_NAME = 'toolnest-v5';
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/favicon.svg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/apple-touch-icon.png',
  '/site.webmanifest',
];

const BYPASS_CACHE_PATHS = new Set(['/sw.js', '/precache-manifest.json']);
const FONT_ORIGINS = new Set(['https://fonts.googleapis.com', 'https://fonts.gstatic.com']);

async function warmManifestAssets() {
  const cache = await caches.open(CACHE_NAME);
  await Promise.allSettled(PRECACHE_URLS.map((url) => cache.add(url)));

  const allowedPaths = new Set(PRECACHE_URLS);
  try {
    const res = await fetch('/precache-manifest.json', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      const assets = Array.isArray(data && data.assets) ? data.assets : [];
      const existing = new Set((await cache.keys()).map((req) => new URL(req.url).pathname));
      const missing = assets.filter((u) => {
        if (typeof u !== 'string') return false;
        allowedPaths.add(u);
        return !existing.has(u);
      });
      await Promise.allSettled(missing.map((url) => cache.add(url)));

      // Prune stale same-origin assets removed from the latest precache manifest
      const allKeys = await cache.keys();
      await Promise.allSettled(
        allKeys
          .filter((req) => {
            const url = new URL(req.url);
            return (
              url.origin === self.location.origin &&
              url.pathname.startsWith('/assets/') &&
              !allowedPaths.has(url.pathname)
            );
          })
          .map((req) => cache.delete(req))
      );
    }
  } catch {
    // Offline fallback retains previously cached assets
  }

  return (await cache.keys()).length;
}

self.addEventListener('install', (event) => {
  const isFirstInstall = !self.registration.active;
  event.waitUntil(
    warmManifestAssets().then(() => {
      if (isFirstInstall) {
        return self.skipWaiting();
      }
      return undefined;
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (!event.data) return;
  if (event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data.type === 'WARM_OFFLINE_CACHE') {
    const replyPort = event.ports && event.ports[0];
    event.waitUntil(
      warmManifestAssets().then((cachedCount) => {
        if (replyPort) {
          replyPort.postMessage({ type: 'OFFLINE_CACHE_READY', cachedCount });
        }
      })
    );
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  const isSameOrigin = url.origin === self.location.origin;
  const isFontAsset = FONT_ORIGINS.has(url.origin);
  if (!isSameOrigin && !isFontAsset) return;
  if (isSameOrigin && BYPASS_CACHE_PATHS.has(url.pathname)) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok && isSameOrigin) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('/index.html', clone));
          }
          return response;
        })
        .catch(() => caches.match('/index.html').then((matched) => matched || caches.match('/')))
    );
    return;
  }

  // Immutable content-hashed build chunks & font binaries: cache-first
  if (isSameOrigin && url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(request).then((cachedResponse) => {
        if (cachedResponse) return cachedResponse;
        return fetch(request).then((networkResponse) => {
          if (networkResponse && networkResponse.ok) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
          }
          return networkResponse;
        });
      })
    );
    return;
  }

  // Remaining static assets & font stylesheets: stale-while-revalidate
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      const fetchPromise = fetch(request)
        .then((networkResponse) => {
          if (networkResponse && (networkResponse.ok || networkResponse.type === 'opaque')) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});
