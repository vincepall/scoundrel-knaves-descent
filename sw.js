// Offline-First Service Worker for Scroundrel (GitHub Pages subpath-safe)
const CACHE_NAME = 'scroundrel-v139';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/art/logo-crest.webp',
  './styles/themes.css',
  './styles/main.css',
  './styles/cinematics.css',
  './src/main.js',
  './src/data/catalog.js',
  './src/data/codexLore.js',
  './src/data/storyLore.js',
  './src/data/bossDialogues.js',
  './src/data/endgame.js',
  './src/game/engine.js',
  './src/game/storage.js',
  './src/game/audio.js',
  './src/ui/icons.js',
  './src/ui/domUtils.js',
  './src/ui/shareCard.js',
  './src/ui/cinematic.js',
  './src/ui/fxCanvas.js',
  './src/ui/cardArt.js',
  './src/ui/mapView.js',
  './src/ui/hudView.js',
  './src/ui/codexModal.js',
  './src/ui/endgameModals.js',
  './src/ui/modals.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const isCodeOrDoc =
    event.request.mode === 'navigate' ||
    /\.(html|js|css|webmanifest)$/i.test(url.pathname) ||
    url.pathname.endsWith('/');

  if (isCodeOrDoc) {
    // Network-first for code & HTML so updates appear immediately online, with offline cache fallback
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => caches.match(event.request).then((c) => c || caches.match('./index.html')))
    );
    return;
  }

  // Cache-first for static artwork assets (fast & offline-ready)
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => new Response('', { status: 404, statusText: 'Offline asset unavailable' }));
    })
  );
});
