// Ana sayfa: seçili döneme göre başlıkları günceller.
(function () {
  const DONEMLER = window.PIRI_DONEMLER || [];
  const $ = (id) => document.getElementById(id);

  function guncelle(no) {
    const d = DONEMLER.find((x) => x.no === no) || DONEMLER[0];
    if (!d) return;
    $('home-sub').textContent = d.altBaslik;
    $('hero-title').textContent = d.ad + ' Kaynakları & Arşiv';
    // Hesaplayıcı şimdilik yalnızca Dönem 1 için var
    $('calc-sub').textContent = d.hesaplayici ? 'Blok ortalaması ve gereken final' : d.ad + ' hesaplayıcısı yakında';
    $('calc-pill').classList.toggle('hidden', d.hesaplayici);
  }

  guncelle(window.PiriAyar ? window.PiriAyar.donem() : 1);
  document.addEventListener('piri:donem', (e) => guncelle(e.detail));
})();
