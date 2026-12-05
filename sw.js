const CACHE_NAME = 'piriformis-v8';

// Kurulumda önbelleğe alınan temel dosyalar (Cloudflare .html'siz adresleri kullanıyor)
const CORE_ASSETS = [
  '/',
  '/hesaplayici',
  '/kaynaklar',
  '/iletisim',
  '/style.css',
  '/script.js',
  '/install.js',
  '/manifest.json',
  '/logo.png',
  '/logo-512.png',
  '/favicon.ico',
  '/arka-plan.jpg'
];

// Dış kaynaklardan sadece ikon kütüphanesi önbelleğe alınır
const CACHEABLE_HOSTS = ['cdnjs.cloudflare.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      // Bir dosya alınamazsa kurulum tamamen başarısız olmasın
      .then((cache) => Promise.allSettled(CORE_ASSETS.map((url) => cache.add(url))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// "/hesaplayici.html" ve "/hesaplayici" aynı sayfadır; "/index.html" ise "/"
function alternateUrl(url) {
  const u = new URL(url);
  if (u.pathname.endsWith('/index.html')) {
    u.pathname = u.pathname.slice(0, -'index.html'.length);
  } else if (u.pathname.endsWith('.html')) {
    u.pathname = u.pathname.slice(0, -'.html'.length);
  } else {
    return null;
  }
  return u.href;
}

async function fromCache(request) {
  const cached = await caches.match(request, { ignoreSearch: true });
  if (cached) return cached;
  const alt = alternateUrl(request.url);
  return alt ? caches.match(alt, { ignoreSearch: true }) : undefined;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const sameOrigin = url.origin === self.location.origin;
  if (!sameOrigin && !CACHEABLE_HOSTS.includes(url.hostname)) return;

  // Ağ öncelikli: güncel içerik gelir, başarılı yanıt önbelleği tazeler;
  // ağ yoksa önbellekteki kopya kullanılır.
  event.respondWith(
    fetch(request)
      .then((response) => {
        const cacheable = sameOrigin
          ? (response.ok && response.type === 'basic' && !response.redirected)
          : (response.ok || response.type === 'opaque');
        if (cacheable) {
          const copy = response.clone();
          event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)));
        }
        return response;
      })
      .catch(async () => (await fromCache(request)) || Response.error())
  );
});
