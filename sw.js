const CACHE_VERSION = 'v11';
const CACHE_NAME = 'sama-ai-aden-' + CACHE_VERSION;
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=11',
  './native_bridge.js?v=11',
  './storage_db.js?v=11',
  './zip_builder.js?v=11',
  './generators.js?v=11',
  './app.js?v=11',
  './manifest.json?v=4',
  './manifest.webmanifest',
  './assets/sama-mascot.png',
  './assets/sama-logo.png',
  './assets/school-logo.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Delete ONLY outdated static asset caches; NEVER touch IndexedDB or localStorage!
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => k.startsWith('sama-ai-aden-') && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// Network-First for HTML/CSS/JS (seamless online updates + 100% offline cache fallback),
// Cache-First for fonts & static images.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.pathname.startsWith('/api/')) return;

  const isSameOrigin = url.origin === self.location.origin;
  const isGoogleFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!isSameOrigin && !isGoogleFont) return;

  const isAppShell = isSameOrigin && (
    event.request.mode === 'navigate' ||
    /\.(html|css|js|json|webmanifest)$/.test(url.pathname) ||
    url.pathname === '/'
  );

  if (isAppShell) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request).then((c) => c || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => new Response('', { status: 504 }));
    })
  );
});
