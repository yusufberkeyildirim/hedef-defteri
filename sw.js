/* İnternet yokken de uygulamanın açılmasını sağlar.
   İnternet varsa her zaman güncel dosya kullanılır ve kopyası saklanır.
   İnternet yoksa saklanan kopya gösterilir. Görevlere dokunmaz. */
const CACHE = 'hedef-defteri-v1';

/* Kurulumda index.html okunur, içinde geçen css ve js dosyaları saklanır */
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const page = await fetch('./', { cache: 'no-cache' });
    const html = await page.clone().text();
    await cache.put('./', page);
    const files = [...html.matchAll(/(?:href|src)="([^":]+)"/g)].map(m => m[1]);
    await Promise.allSettled(files.map(file => cache.add(file)));
    await self.skipWaiting();
  })());
});

/* Eski sürümlerin kopyaları silinir */
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(n => n.startsWith('hedef-defteri-') && n !== CACHE).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== self.location.origin && !isFont) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const fresh = await fetch(request);
      if (fresh.ok || (isFont && fresh.type === 'opaque')) event.waitUntil(cache.put(request, fresh.clone()));
      return fresh;
    } catch (error) {
      const saved = await cache.match(request, { ignoreSearch: !isFont });
      if (saved) return saved;
      if (request.mode === 'navigate') { const home = await cache.match('./'); if (home) return home; }
      throw error;
    }
  })());
});

/* Sistem bildirimine dokununca uygulama öne gelir */
self.addEventListener('notificationclick', event => {
  event.notification.close();
  event.waitUntil((async () => {
    const pages = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    if (pages.length) return pages[0].focus();
    return self.clients.openWindow('./');
  })());
});
