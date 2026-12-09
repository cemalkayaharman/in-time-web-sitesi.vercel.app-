const CACHE_NAME = 'in-time-site-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/ekonomik-filomuz.html',
  '/kasko-ve-guvence.html',
  '/isletmemiz.html',
  '/konum.html',
  '/iletisim.html',
  '/site.css',
  '/site.js',
  '/admin/index.html',
  '/admin-site.js',
  '/app.js',
  '/enhancements.js',
  '/styles.css',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  '/in-time-rent-a-car-icon.png'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS_TO_CACHE)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || event.request.method !== 'GET') return;
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(fetch(event.request));
    return;
  }

  if (event.request.mode === 'navigate' || event.request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(fetch(event.request).then(async response => {
      if (response.ok && response.headers.get('content-type')?.includes('text/html')) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(event.request, response.clone());
      }
      return response;
    }).catch(async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(event.request);
      if (cached) return cached;
      if (url.pathname === '/admin' || url.pathname === '/admin/') {
        return cache.match('/admin/index.html');
      }
      if (url.pathname === '/') return cache.match('/index.html');
      throw new Error('Çevrimdışı sayfa bulunamadı');
    }));
    return;
  }

  event.respondWith(fetch(event.request).then(response => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
    }
    return response;
  }).catch(async () => {
    const cached = await caches.match(event.request);
    if (cached) return cached;
    throw new Error('Çevrimdışı kaynak bulunamadı');
  }));
});
