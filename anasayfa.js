// Ana sayfa: seçili döneme göre başlıkları, yeni kaynak sayısını ve sıradaki sınavı günceller.
(function () {
  const DONEMLER = window.PIRI_DONEMLER || [];
  const A = window.PiriAyar;
  const $ = (id) => document.getElementById(id);

  const tarihOku = (t) => { const [y, m, g] = t.split('-').map(Number); return new Date(y, m - 1, g); };
  const ayAdi = (d) => d.toLocaleDateString('tr-TR', { month: 'long' });

  // "8 Ocak Cuma" ya da birden çok gün sürüyorsa "17–18 Haziran", "31 Mayıs – 4 Haziran"
  function tarihYazisi(s) {
    const bas = tarihOku(s.tarih);
    if (!s.bitis) {
      const gun = bas.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
      return s.blok ? 'Blok bitişi: ' + gun : gun;
    }
    const son = tarihOku(s.bitis);
    if (bas.getMonth() === son.getMonth()) return bas.getDate() + '–' + son.getDate() + ' ' + ayAdi(son);
    return bas.getDate() + ' ' + ayAdi(bas) + ' – ' + son.getDate() + ' ' + ayAdi(son);
  }

  function sinavGoster(d) {
    const strip = $('exam-strip');
    const siradaki = (d.sinavlar || [])
      .map((s) => ({ ...s, gun: A.gunFarki(s.tarih), sonGun: A.gunFarki(s.bitis || s.tarih) }))
      .filter((s) => s.gun !== null && s.sonGun !== null && s.sonGun >= 0)
      .sort((a, b) => a.gun - b.gun)[0];
    strip.classList.toggle('hidden', !siradaki);
    if (!siradaki) return;

    $('exam-ad').textContent = siradaki.ad;
    $('exam-tarih').textContent = tarihYazisi(siradaki);

    const sayac = $('exam-count');
    sayac.replaceChildren();
    const s = document.createElement('strong');
    if (siradaki.gun < 0) {
      s.className = 'exam-today';
      s.textContent = 'Sürüyor';
      sayac.append(s);
    } else if (siradaki.gun <= 1) {
      s.className = 'exam-today';
      s.textContent = siradaki.gun === 0 ? 'Bugün' : 'Yarın';
      sayac.append(s);
    } else {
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

    // Kaynakları henüz eklenmemiş dönem
    const bos = d.bloklar.length === 0;
    $('hero-soon').classList.toggle('hidden', !bos);
    $('hero-sub').textContent = bos ? 'Kaynaklar hazırlanıyor, yakında burada' : 'Blok notları, çıkmış sorular ve Drive arşivleri';

    $('calc-sub').textContent = d.hesaplayici ? 'Blok ortalaması ve gereken final' : d.ad + ' hesaplayıcısı yakında';
    $('calc-pill').classList.toggle('hidden', d.hesaplayici);

    sinavGoster(d);
  }

  guncelle(A ? A.donem() : 1);
  document.addEventListener('piri:donem', (e) => guncelle(e.detail));
})();
