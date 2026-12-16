// Sitede dosyası olmayan adresler buraya düşer (bkz. _routes.json).
// Bu kod hiçbir gizli bilgi taşımaz: adres, şiir, soru, cevaplar ve kelime
// Cloudflare'de proje ayarı (secret) olarak durur.
//
//   ARMUT_SIIR      JSON: { "baslik": "...", "dortlukler": [["dize", ...], ...], "imza": "..." }
//   ARMUT_YOL       gizli adres (ör. "kelime" -> /kelime)
//   ARMUT_SORU      gizli adreste sorulan soru
//   ARMUT_CEVAPLAR  kabul edilen cevaplar, "|" ile ayrılmış
//   ARMUT_KELIME    doğru cevapta gösterilen gizli kelime
//   ARMUT_BULUNDU   "1" ise gizli kelime yerine "bulundu" mesajı gösterilir

const MAX_DENEME = 10;          // bir IP için
const DENEME_SURESI = 600;      // saniye

function norm(s) {
  return String(s || '')
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const NO_STORE = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' };

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...NO_STORE },
  });
}

async function denemeSayaci(request, origin) {
  const ip = request.headers.get('CF-Connecting-IP') || 'yok';
  const key = new Request(origin + '/__sayac/' + encodeURIComponent(ip));
  const cache = caches.default;
  const eski = await cache.match(key);
  const sayi = eski ? parseInt(await eski.text(), 10) || 0 : 0;
  return {
    asildi: sayi >= MAX_DENEME,
    artir: () => cache.put(key, new Response(String(sayi + 1), {
      headers: { 'Cache-Control': 'max-age=' + DENEME_SURESI },
    })),
  };
}

function sayfa(env) {
  const bulundu = env.ARMUT_BULUNDU === '1';
  const icerik = bulundu
    ? '<h2 style="margin-bottom:10px">Bu gizli armut bulundu!</h2>' +
      '<p class="subtitle">Ama bulan arkadaşım, bu linki unutma: ileride burada sana ve bulan herkese özel küçük sürprizlerim olacak.</p>'
    : '<p class="subtitle" style="margin-bottom:18px">' + esc(env.ARMUT_SORU || '') + '</p>' +
      '<form id="f" autocomplete="off">' +
      '<div class="search-box-wrap"><input id="c" style="padding-left:16px" maxlength="120" placeholder="Cevabın" aria-label="Cevabın" required></div>' +
      '<button class="main-cta-btn" style="margin-top:12px;width:100%">Cevapla</button></form>' +
      '<p id="m" class="subtitle" style="margin-top:14px" aria-live="polite"></p>';
  return '<!DOCTYPE html><html lang="tr"><head><meta charset="UTF-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">' +
    '<meta name="robots" content="noindex"><title>Armut | Piriformis</title>' +
    '<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="stylesheet" href="/style.css"></head>' +
    '<body><div class="container"><header class="header"><h1>Gizli armut</h1></header><main class="page-main">' +
    '<section class="card-section">' + icerik + '</section>' +
    '<p style="text-align:center;margin-top:24px"><a href="/" class="support-link">Portala dön</a></p></main></div>' +
    (bulundu ? '' : '<script>' +
      'const f=document.getElementById("f"),c=document.getElementById("c"),m=document.getElementById("m");' +
      'f.addEventListener("submit",async e=>{e.preventDefault();m.textContent="";' +
      'try{const r=await fetch(location.pathname,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({cevap:c.value})});' +
      'const d=await r.json();' +
      'if(r.status===429){m.textContent="Çok fazla deneme yaptın, biraz sonra tekrar dene.";return}' +
      'if(d.bulundu){f.remove();m.innerHTML="<strong>Bu gizli armut bulundu!</strong><br>Ama bulan arkadaşım, bu linki unutma: ileride burada sana ve bulan herkese özel küçük sürprizlerim olacak.";return}' +
      'if(!d.dogru){m.textContent="Yanlış cevap, tekrar dene.";return}' +
      'f.remove();m.innerHTML="<strong style=\\"font-size:18px;color:#fff\\">Tebrikler, gizli armudu buldun!</strong><br><br>Bu ekranın görüntüsünü al ve aşağıdaki gizli kelimeyle birlikte WhatsApp\\u2019tan sitenin sahibine yaz. İlk yazan hediyeyi kazanır.<br><br>Gizli kelime:<br><strong id=\\"k\\" style=\\"color:#fff\\"></strong>";' +
      'document.getElementById("k").textContent=d.kelime' +
      '}catch(_){m.textContent="Bağlantı kurulamadı, tekrar dene."}});' +
      '</script>') +
    '</body></html>';
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);

  // Şiir: egg.js buradan alır
  if (url.pathname === '/api/siir') {
    if (!env.ARMUT_SIIR) return json({ hata: 'yok' }, 404);
    try { return json(JSON.parse(env.ARMUT_SIIR)); } catch (_) { return json({ hata: 'yok' }, 404); }
  }

  let yol = url.pathname.replace(/^\/+|\/+$/g, '');
  try { yol = decodeURIComponent(yol); } catch (_) { return next(); }
  if (!env.ARMUT_YOL || !yol || norm(yol) !== norm(env.ARMUT_YOL)) return next();

  if (request.method === 'GET' || request.method === 'HEAD') {
    return new Response(sayfa(env), {
      headers: { 'Content-Type': 'text/html; charset=utf-8', ...NO_STORE },
    });
  }

  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'GET, POST' } });

  if (env.ARMUT_BULUNDU === '1') return json({ bulundu: true });

  const sayac = await denemeSayaci(request, url.origin);
  if (sayac.asildi) return json({ hata: 'cok' }, 429);

  let cevap = '';
  try { cevap = String((await request.json()).cevap || '').slice(0, 120); } catch (_) {}
  const dogru = (env.ARMUT_CEVAPLAR || '').split('|').map(norm).filter(Boolean).includes(norm(cevap));

  if (!dogru) {
    context.waitUntil(sayac.artir());
    return json({ dogru: false });
  }
  return json({ dogru: true, kelime: env.ARMUT_KELIME || '' });
}
