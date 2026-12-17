// Kaynaklar sayfası: seçili dönemin arşivlerini ve bloklarını donemler.js'ten çizer, arar.
(function () {
  const DONEMLER = window.PIRI_DONEMLER || [];
  const bul = (no) => DONEMLER.find((d) => d.no === no) || DONEMLER[0];
  const trLower = (str) => String(str || '').toLocaleLowerCase('tr').trim();

  const searchInput = document.getElementById('archive-search');
  const list = document.getElementById('resource-list');
  const quick = document.getElementById('quick-links');
  const noResults = document.getElementById('no-results');
  const title = document.getElementById('kaynak-baslik');
  const ornekNot = document.getElementById('ornek-not');

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const ikon = (cls) => { const i = el('i', cls); i.setAttribute('aria-hidden', 'true'); return i; };

  function linkBtn(href, iconCls, label) {
    if (!href) {
      const s = el('span', 'res-link-btn is-soon');
      s.append(ikon(iconCls), ' ' + label + ' · Yakında');
      return s;
    }
    const a = el('a', 'res-link-btn');
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.append(ikon(iconCls), ' ' + label);
    return a;
  }

  function arsivKart(a) {
    const kart = el(a.link ? 'a' : 'div', 'quick-link-card' + (a.link ? '' : ' is-soon'));
    if (a.link) { kart.href = a.link; kart.target = '_blank'; kart.rel = 'noopener noreferrer'; }
    const ic = el('div', 'quick-icon' + (a.ikon === 'users' ? ' cikmis-icon' : ''));
    ic.append(ikon(a.ikon === 'users' ? 'fa-solid fa-users' : 'fa-brands fa-google-drive'));
    const info = el('div', 'quick-info');
    info.append(el('h2', 'quick-title', a.baslik), el('p', null, a.link ? a.aciklama : a.aciklama + ' · Yakında'));
    kart.append(ic, info);
    if (a.link) kart.append(ikon('fa-solid fa-arrow-up-right-from-square open-ext'));
    return kart;
  }

  function blokKart(b) {
    const item = el('div', 'resource-item');
    const head = el('div', 'res-head');
    const grp = el('div', 'res-title-group');
    grp.append(el('span', 'komite-badge', 'Blok'), el('h3', null, b.ad));
    head.append(grp, el('span', 'akts-pill', b.akts + ' AKTS'));
    const links = el('div', 'res-links');
    links.append(linkBtn(b.drive, 'fa-brands fa-google-drive', 'Drive Klasörü'),
                 linkBtn(b.cikmis, 'fa-solid fa-file-lines', 'Çıkmış Sorular'));
    item.append(head, links);
    return item;
  }

  // Her dönemin blokları için arama metni bir kez hazırlanır
  const index = DONEMLER.map((d) => d.bloklar.map((b) => trLower(b.ad + ' ' + (b.ara || '') + ' ' + b.akts + ' akts')));

  let items = [];
  let donemNo = 1;

  function ciz(no) {
    const d = bul(no);
    donemNo = d.no;
    title.textContent = d.ad + ' Kaynak & Arşiv';
    document.title = d.ad + ' Ders Kaynakları & Arşiv | Piriformis';
    ornekNot.classList.toggle('hidden', !d.ornek);
    quick.replaceChildren(...d.arsivler.map(arsivKart));
    items = d.bloklar.map(blokKart);
    list.replaceChildren(...items);
    ara();
  }

  function ara() {
    const val = trLower(searchInput.value);
    const di = DONEMLER.findIndex((d) => d.no === donemNo);
    let shown = 0;
    items.forEach((item, i) => {
      const match = index[di][i].includes(val);
      item.style.display = match ? '' : 'none';
      if (match) shown++;
    });

    noResults.replaceChildren();
    if (shown === 0) {
      noResults.append(el('span', null, 'Bu dönemde sonuç bulunamadı.'));
      // Başka dönemlerde varsa oraya geçmeyi öner
      DONEMLER.forEach((d, j) => {
        if (d.no === donemNo) return;
        const sayi = index[j].filter((t) => t.includes(val)).length;
        if (!sayi) return;
        const ek = d.no === 3 ? "'te " : "'de "; // Dönem 1'de, 2'de, 3'te
        const b = el('button', 'no-results-jump', d.ad + ek + sayi + ' sonuç var');
        b.type = 'button';
        b.addEventListener('click', () => window.PiriAyar.donemSec(d.no));
        noResults.append(b);
      });
      if (noResults.childElementCount === 1) noResults.firstChild.textContent = 'Sonuç bulunamadı. Başka bir kelime deneyin.';
    }
    noResults.classList.toggle('hidden', shown > 0);
  }

  searchInput.addEventListener('input', ara);
  document.addEventListener('piri:donem', (e) => ciz(e.detail));

  // Ana sayfadaki aramadan gelindiyse (?q=...) aramayı uygula
  const q = new URLSearchParams(location.search).get('q');
  if (q) searchInput.value = q;
  ciz(window.PiriAyar ? window.PiriAyar.donem() : 1);
  if (q) document.addEventListener('DOMContentLoaded', () => searchInput.dispatchEvent(new Event('input')));
})();
