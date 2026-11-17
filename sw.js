/* Service worker do app da Maria Pacheco.
   Estratégia: guarda a casca do app em cache para abrir sem internet,
   e serve sempre a versão nova quando há rede (stale-while-revalidate). */

const CACHE = 'mp-agenda-v4';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './splash-1170x2532.png',
  './brand-heart.png',
  './brand-name.png',
  './brand-sub.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => cached || caches.match('./index.html'));

      // Casca do app: entrega do cache na hora (abre rápido e offline).
      if (req.mode === 'navigate' || req.destination === 'document') {
        return cached || network;
      }
      return network.catch(() => cached);
    })
  );
});
