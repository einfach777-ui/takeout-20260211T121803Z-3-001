const CACHE_NAME = 'vokabeltrainer-cache-v1';
const URLS_TO_CACHE = [
  './',
  './index.html',
  './dinojump.html',
  './mahjong.html',
  './mahjong_pro.html',
  './snake.html',
  './stoppuhr.html',
  './vokabeltrainer.html',
  './vokabeltrainer_pro.html'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      return cache.addAll(URLS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.map(key => {
        if (key !== CACHE_NAME) return caches.delete(key);
      })
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  // Only handle GET requests
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        // Put a copy in cache for future
        if (!response || response.status !== 200 || response.type !== 'basic') return response;
        const respClone = response.clone();
        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, respClone);
        });
        return response;
      }).catch(() => {
        // Fallback to cache root if available
        return caches.match('./index.html');
      });
    })
  );
});
