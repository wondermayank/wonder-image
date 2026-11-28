const CACHE_NAME = 'wondercanva-v2';
const CORE_ASSETS = [
  './',
  './index.html',
  './edit.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './resources/catalog.js',
  './resources/packs/templates.js',
  './resources/packs/icons.js',
  './resources/packs/emojis.js',
  './resources/packs/illustrations.js',
  './resources/packs/audio.js'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(resp => {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
        }
        return resp;
      }).catch(() => cached);
    })
  );
});
