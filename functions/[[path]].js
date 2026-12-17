const LIMIT = 10;
const WINDOW = 600;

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

function parse(s) {
  try { return JSON.parse(s || '{}'); } catch (_) { return {}; }
}

const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; font-src 'self' https://cdnjs.cloudflare.com; img-src 'self' data:; connect-src 'self' https://cdnjs.cloudflare.com https://formspree.io https://cloudflareinsights.com; form-action 'self' https://formspree.io; base-uri 'self'; frame-ancestors 'self'; object-src 'none'; upgrade-insecure-requests";
const HEADERS = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff' };
const PAGE_HEADERS = { ...HEADERS, 'Content-Security-Policy': CSP, 'X-Frame-Options': 'SAMEORIGIN', 'Referrer-Policy': 'strict-origin-when-cross-origin' };

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...HEADERS },
  });
}

async function counter(request, origin) {
  const ip = request.headers.get('CF-Connecting-IP') || '-';
  const key = new Request(origin + '/__c/' + encodeURIComponent(ip));
  const cache = caches.default;
  const hit = await cache.match(key);
  const n = hit ? parseInt(await hit.text(), 10) || 0 : 0;
  return {
    over: n >= LIMIT,
    add: () => cache.put(key, new Response(String(n + 1), {
      headers: { 'Cache-Control': 'max-age=' + WINDOW },
    })),
  };
}

function page(env) {
  const t = parse(env.FORM_TEXTS);
  const closed = env.FORM_CLOSED === '1';
  const body = closed
    ? (t.closed || '')
    : '<p class="subtitle" style="margin-bottom:18px">' + esc(env.FORM_PROMPT || '') + '</p>' +
      '<form id="f" autocomplete="off">' +
      '<div class="search-box-wrap"><input id="c" style="padding-left:16px" maxlength="120" placeholder="' + esc(t.placeholder || '') + '" aria-label="' + esc(t.placeholder || '') + '" required></div>' +
      '<button class="main-cta-btn" style="margin-top:12px;width:100%">' + esc(t.button || 'OK') + '</button></form>' +
      '<p id="m" class="subtitle" style="margin-top:14px" aria-live="polite"></p>';
  const client = { closed: t.closed || '', success: t.success || '', wrong: t.wrong || '', busy: t.busy || '', offline: t.offline || '' };
  return '<!DOCTYPE html><html lang="tr"><head><meta charset="UTF-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0">' +
    '<meta name="robots" content="noindex"><title>' + esc(t.title || 'Piriformis') + '</title>' +
    '<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="stylesheet" href="/style.css"><meta name="theme-color" content="#000000"><script src="/ayarlar.js"></script></head>' +
    '<body><div class="container"><header class="header"><h1>' + esc(t.heading || '') + '</h1></header><main class="page-main">' +
    '<section class="card-section">' + body + '</section>' +
    '<p style="text-align:center;margin-top:24px"><a href="/" class="support-link">' + esc(t.back || 'Portala dön') + '</a></p></main></div>' +
    (closed ? '' : '<script>' +
      'const T=' + JSON.stringify(client).replace(/</g, '\\u003c') + ';' +
      'const f=document.getElementById("f"),c=document.getElementById("c"),m=document.getElementById("m");' +
      'f.addEventListener("submit",async e=>{e.preventDefault();m.textContent="";' +
      'try{const r=await fetch(location.pathname,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({value:c.value})});' +
      'const d=await r.json();' +
      'if(r.status===429){m.textContent=T.busy;return}' +
      'if(d.closed){f.remove();m.innerHTML=T.closed;return}' +
      'if(!d.ok){m.textContent=T.wrong;return}' +
      'f.remove();m.innerHTML=T.success;const k=document.getElementById("k");if(k)k.textContent=d.text' +
      '}catch(_){m.textContent=T.offline}});' +
      '</script>') +
    '</body></html>';
}

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);

  if (url.pathname === '/api/icerik') {
    if (!env.PAGE_CONTENT) return json({}, 404);
    try { return json(JSON.parse(env.PAGE_CONTENT)); } catch (_) { return json({}, 404); }
  }

  let slug = url.pathname.replace(/^\/+|\/+$/g, '');
  try { slug = decodeURIComponent(slug); } catch (_) { return next(); }
  if (!env.PAGE_SLUG || !slug || norm(slug) !== norm(env.PAGE_SLUG)) return next();

  if (request.method === 'GET' || request.method === 'HEAD') {
    return new Response(page(env), {
      headers: { 'Content-Type': 'text/html; charset=utf-8', ...PAGE_HEADERS },
    });
  }

  if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'GET, POST' } });

  if (env.FORM_CLOSED === '1') return json({ closed: true });

  const limit = await counter(request, url.origin);
  if (limit.over) return json({}, 429);

  let value = '';
  try { value = String((await request.json()).value || '').slice(0, 120); } catch (_) {}
  const ok = (env.FORM_ACCEPT || '').split('|').map(norm).filter(Boolean).includes(norm(value));

  if (!ok) {
    context.waitUntil(limit.add());
    return json({ ok: false });
  }
  return json({ ok: true, text: env.FORM_RESULT || '' });
}
