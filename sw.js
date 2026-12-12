/* 词跃 CET · 离线缓存（网络优先，离线兜底） */
const CACHE = 'ciyue-cet-coins-v6';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './words.js',
  './avatars.js',
  './app.js',
  './manifest.webmanifest',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/apple-touch-icon.png',
  './assets/avatars/q01.jpg',
  './assets/avatars/q02.jpg',
  './assets/avatars/q03.jpg',
  './assets/avatars/q04.jpg',
  './assets/avatars/q05.jpg',
  './assets/avatars/q06.jpg',
  './assets/avatars/q07.jpg',
  './assets/avatars/q08.jpg',
  './assets/avatars/q09.jpg',
  './assets/avatars/q10.jpg',
  './assets/avatars/q11.jpg',
  './assets/avatars/q12.jpg',
  './favicon.ico'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key.startsWith('ciyue-cet-coins-') && key !== CACHE).map((key) => caches.delete(key))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const request = event.request;
  event.respondWith(
    fetch(request).then((response) => {
      if (response && response.status === 200 && response.type === 'basic') {
        const copy = response.clone();
        caches.open(CACHE).then((cache) => cache.put(request, copy));
      }
      return response;
    }).catch(() => {
      return caches.match(request).then((cached) => {
        if (cached) return cached;
        if (request.mode === 'navigate') return caches.match('./index.html');
        return Response.error();
      });
    })
  );
});
