// Offline-First Service Worker for Scroundrel (GitHub Pages subpath-safe)
const CACHE_NAME = 'scroundrel-v59';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/art/logo-crest.webp',
  './styles/themes.css',
  './styles/main.css',
  './src/main.js',
  './src/data/catalog.js',
  './src/data/codexLore.js',
  './src/data/storyLore.js',
  './src/game/engine.js',
  './src/game/storage.js',
  './src/game/audio.js',
  './src/ui/icons.js',
  './src/ui/shareCard.js',
  './src/ui/cinematic.js',
  './src/ui/fxCanvas.js',
  './src/ui/cardArt.js',
  './src/ui/mapView.js',
  './src/ui/hudView.js',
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
        .catch(() => caches.match('./index.html'));
    })
  );
});
