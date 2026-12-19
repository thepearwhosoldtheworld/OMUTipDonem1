const CACHE_NAME = 'piriformis-v37';

// Kurulumda önbelleğe alınan temel dosyalar (Cloudflare .html'siz adresleri kullanıyor)
const CORE_ASSETS = [
  '/',
  '/hesaplayici',
  '/kaynaklar',
  '/iletisim',
  '/gizlilik',
  '/style.css',
  '/script.js',
  '/ui.js',
  '/install.js',
  '/egg.js',
  '/yenilikler.js',
  '/ayarlar.js',
  '/donemler.js',
  '/kaynaklar.js',
  '/anasayfa.js',
  '/manifest.json',
  '/logo.png',
  '/logo-512.png',
  '/favicon.ico',
  '/arka-plan.jpg',
  '/fonts/syne-800.woff2'
];

// Dış kaynaklardan sadece ikon kütüphanesi önbelleğe alınır
const CACHEABLE_HOSTS = ['cdnjs.cloudflare.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      // Bir dosya alınamazsa kurulum tamamen başarısız olmasın
      .then((cache) => Promise.allSettled(CORE_ASSETS.map((url) =>
        fetch(url, { cache: 'no-cache' }).then((response) => {
          if (response.ok && !isHtmlFallback(new URL(url, self.location), response)) {
            return cache.put(url, response);
          }
        })
      )))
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

// Sunucu olmayan bir dosya için (ör. resim) HTML sayfa döndürdüyse önbelleğe alma
function isHtmlFallback(url, response) {
  const type = response.headers.get('content-type') || '';
  const ext = (url.pathname.match(/\.([a-z0-9]+)$/i) || [])[1];
  return type.includes('text/html') && !!ext && ext.toLowerCase() !== 'html';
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
          ? (response.ok && response.type === 'basic' && !response.redirected && !isHtmlFallback(url, response))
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
