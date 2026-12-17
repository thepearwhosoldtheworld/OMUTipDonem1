// Ana sayfa: seçili döneme göre başlıkları, yeni kaynak sayısını ve sıradaki sınavı günceller.
(function () {
  const DONEMLER = window.PIRI_DONEMLER || [];
  const A = window.PiriAyar;
  const $ = (id) => document.getElementById(id);

  function sinavGoster(d) {
    const strip = $('exam-strip');
    const siradaki = (d.sinavlar || [])
      .map((s) => ({ ...s, gun: A.gunFarki(s.tarih) }))
      .filter((s) => s.gun !== null && s.gun >= 0)
      .sort((a, b) => a.gun - b.gun)[0];
    strip.classList.toggle('hidden', !siradaki);
    if (!siradaki) return;

    const [y, m, g] = siradaki.tarih.split('-').map(Number);
    $('exam-ad').textContent = siradaki.ad;
    $('exam-tarih').textContent = new Date(y, m - 1, g).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
    $('exam-ornek').classList.toggle('hidden', !siradaki.ornek);

    const sayac = $('exam-count');
    sayac.replaceChildren();
    if (siradaki.gun <= 1) {
      const s = document.createElement('strong');
      s.className = 'exam-today';
      s.textContent = siradaki.gun === 0 ? 'Bugün' : 'Yarın';
      sayac.append(s);
    } else {
      const s = document.createElement('strong');
      s.textContent = siradaki.gun;
      const l = document.createElement('span');
      l.textContent = 'gün kaldı';
      sayac.append(s, l);
    }
  }

  function guncelle(no) {
    const d = DONEMLER.find((x) => x.no === no) || DONEMLER[0];
    if (!d) return;
    $('home-sub').textContent = d.altBaslik;
    $('hero-title').textContent = d.ad + ' Kaynakları & Arşiv';

    const yeni = d.bloklar.filter((b) => A.yeniMi(b.eklendi)).length;
    $('hero-new').textContent = yeni + ' yeni';
    $('hero-new').classList.toggle('hidden', yeni === 0);

    // Hesaplayıcı şimdilik yalnızca Dönem 1 için var
    $('calc-sub').textContent = d.hesaplayici ? 'Blok ortalaması ve gereken final' : d.ad + ' hesaplayıcısı yakında';
    $('calc-pill').classList.toggle('hidden', d.hesaplayici);

    sinavGoster(d);
  }

  guncelle(A ? A.donem() : 1);
  document.addEventListener('piri:donem', (e) => guncelle(e.detail));
})();
