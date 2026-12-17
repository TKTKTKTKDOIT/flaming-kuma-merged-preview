/* Flaming Kuma #342 PWA Service Worker
 * - Network-first for same-origin app shell so GitHub Pages updates appear immediately.
 * - Offline cache fallback for installable standalone PWA & ?test_owner=1 mode.
 * - Never intercepts Supabase Auth/REST/Realtime or cross-origin requests.
 */
const CACHE_NAME = 'flaming-kuma-pwa-v7';
const APP_SHELL = [
  './',
  './index.html',
  './kuma-data.js?v=1',
  './kuma-features.js?v=1',
  './barcode-scanner.js?v=2',
  './role-mode.js?v=2',
  './kumamainlogo2-transparent.png',
  './manifest.json',
  './manifest-test.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './assets/brand/wordmark.webp',
  './assets/brand/cover-spread.webp',
  './assets/characters/kuma-chef.webp',
  './assets/characters/kuma-barista.webp',
  './assets/characters/kuma-stock.webp',
  './assets/characters/kuma-boss.webp',
  './assets/characters/kuma-mvp.webp',
  './assets/characters/kuma-welcome.webp',
  './assets/characters/kuma-vip.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('flaming-kuma-pwa-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Navigation requests (including ?test_owner=1 or OAuth redirects): network-first, fallback to cached index.html
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok && !url.search.includes('code=') && !url.search.includes('error=')) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', copy)).catch(() => {});
          }
          return res;
        })
        .catch(() =>
          caches.match('./index.html', { ignoreSearch: true })
            .then((cached) => cached || caches.match('./', { ignoreSearch: true }))
        )
    );
    return;
  }

  // Same-origin static assets: network-first with cache fallback
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          return res;
        }
        return caches.match(req)
          .then((cached) => cached || caches.match(req, { ignoreSearch: true }))
          .then((cached) => cached || res);
      })
      .catch(() =>
        caches.match(req).then((cached) => cached || caches.match(req, { ignoreSearch: true }))
      )
  );
});
