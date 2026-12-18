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

  // Sabitlenen bloklar: dönem başına blok adları, bu cihazda saklanır
  const SABIT_KEY = 'piri-sabit';
  function sabitler() {
    try { const v = JSON.parse(window.PiriAyar.oku(SABIT_KEY, '{}')); return v && typeof v === 'object' ? v : {}; }
    catch (e) { return {}; }
  }
  const sabitMi = (no, ad) => (sabitler()[no] || []).includes(ad);
  function sabitDegistir(no, ad) {
    const v = sabitler();
    const liste = v[no] || [];
    v[no] = liste.includes(ad) ? liste.filter((x) => x !== ad) : liste.concat(ad);
    window.PiriAyar.yaz(SABIT_KEY, JSON.stringify(v));
  }

  const yeniMi = (b) => window.PiriAyar.yeniMi(b.eklendi);

  function blokKart(b, no) {
    const sabit = sabitMi(no, b.ad);
    const item = el('div', 'resource-item' + (sabit ? ' is-pinned' : ''));
    const head = el('div', 'res-head');
    const grp = el('div', 'res-title-group');
    const ust = el('div', 'res-badges');
    ust.append(el('span', 'komite-badge', 'Blok'));
    if (yeniMi(b)) ust.append(el('span', 'new-pill', 'Yeni'));
    grp.append(ust, el('h3', null, b.ad), el('span', 'akts-pill', b.akts + ' AKTS'));

    const pin = el('button', 'pin-btn');
    pin.type = 'button';
    pin.setAttribute('aria-pressed', String(sabit));
    pin.setAttribute('aria-label', (sabit ? 'Sabitlemeyi kaldır: ' : 'Üste sabitle: ') + b.ad);
    pin.title = sabit ? 'Sabitlemeyi kaldır' : 'Üste sabitle';
    pin.append(ikon(sabit ? 'fa-solid fa-star' : 'fa-regular fa-star'));
    pin.addEventListener('click', () => {
      sabitDegistir(no, b.ad);
      ciz(no);
      // Odak, yeri değişen kartın butonunda kalsın
      const yeni = list.querySelector('[data-ad="' + CSS.escape(b.ad) + '"] .pin-btn');
      if (yeni) yeni.focus();
    });
    head.append(grp, pin);
    item.dataset.ad = b.ad;
    const links = el('div', 'res-links');
    links.append(linkBtn(b.drive, 'fa-brands fa-google-drive', 'Drive Klasörü'),
                 linkBtn(b.cikmis, 'fa-solid fa-file-lines', 'Çıkmış Sorular'));
    item.append(head, links);
    return item;
  }

  // Her dönemin blokları için arama metni bir kez hazırlanır ("yeni" yazınca yeni eklenenler çıkar)
  const index = DONEMLER.map((d) => d.bloklar.map((b) => trLower(b.ad + ' ' + (b.ara || '') + ' ' + b.akts + ' akts' + (yeniMi(b) ? ' yeni' : ''))));

  // Kaynakları henüz eklenmemiş dönem için "Yakında" kutusu
  function yakindaKutu(d) {
    const kutu = el('div', 'kaynak-yakinda');
    const ic = el('div', 'yakinda-ikon');
    ic.append(ikon('fa-solid fa-hourglass-half'));
    const a = el('a', 'res-link-btn');
    a.href = 'hesaplayici.html';
    a.append(ikon('fa-solid fa-calculator'), ' Not Hesaplayıcı');
    kutu.append(ic, el('h3', null, d.ad + ' kaynakları yakında'),
      el('p', null, 'Kaynaklar hazırlanıyor, eklendiğinde burada görünecek. Bu sırada not hesaplayıcıyı kullanabilirsiniz.'), a);
    return kutu;
  }

  let items = [];
  let order = [];
  let donemNo = 1;

  function ciz(no) {
    const d = bul(no);
    donemNo = d.no;
    title.textContent = d.ad + ' Kaynak & Arşiv';
    document.title = d.ad + ' Ders Kaynakları & Arşiv | Piriformis';
    quick.replaceChildren(...d.arsivler.map(arsivKart));
    quick.classList.toggle('hidden', d.arsivler.length === 0);
    // Sabitlenenler önce, sonra diğerleri; her grup kendi sırasında
    const sira = d.bloklar.map((b, i) => i);
    sira.sort((a, b) => (sabitMi(d.no, d.bloklar[b].ad) - sabitMi(d.no, d.bloklar[a].ad)) || a - b);
    order = sira;
    items = sira.map((i) => blokKart(d.bloklar[i], d.no));
    list.replaceChildren(...(items.length ? items : [yakindaKutu(d)]));
    ara();
  }

  function ara() {
    const val = trLower(searchInput.value);
    const di = DONEMLER.findIndex((d) => d.no === donemNo);
    let shown = 0;
    items.forEach((item, i) => {
      const match = index[di][order[i]].includes(val);
      item.style.display = match ? '' : 'none';
      if (match) shown++;
    });

    noResults.replaceChildren();
    // Kaynağı olmayan dönemde arama boşsa sadece "Yakında" kutusu görünür
    const yakinda = list.querySelector('.kaynak-yakinda');
    if (yakinda) yakinda.classList.toggle('hidden', val !== '');
    if (!items.length && val === '') shown = 1;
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
