// Yenilikler: her sürümde bir kez gösterilen duyuru penceresi.
// Yeni sürümde SURUM'u değiştirip metni güncellemek yeterli.
(function () {
  const SURUM = 'v2.0';
  const ANAHTAR = 'piriformis-yenilikler';

  const BASLIK = 'Piriformis v2.0 yayında!';
  const METIN = [
    'Arkadaşlar, site yenilendi:',
    '<strong>Daha sade:</strong> Ana sayfa baştan tasarlandı. En çok kullandığınız <strong>Kaynaklar</strong> artık en üstte, gerisi altında tek listede.',
    '<strong>Ana sayfadan arama:</strong> "Kaynaklarda ara" kutusuna yazın, aradığınız kaynağa doğrudan gidin.',
    '<strong>Her telefonda:</strong> Küçük, büyük ya da katlanır, hangi telefonu kullanırsanız kullanın site sorunsuz çalışıyor.',
    '<strong>Yeni bir gizli armut:</strong> Sitede yine bir armut saklı, bu sefer bulması çok daha zor. Gizli armut bulundu, ama sürprizler bitmedi. İpucu: bu sefer GitHub\'a bakmak işe yaramayacak xD',
    'Herobrine geri eklendi.',
    'Bir hata görürseniz ya da eklenmesini istediğiniz bir kaynak varsa <a href="/iletisim">Geri Bildirim</a> sayfasından yazabilirsiniz.',
    '<strong>Armutları seviniz.</strong>',
  ];

  // Depolama yoksa (ör. gizli sekme) her açılışta göstermemek için hiç gösterme
  let gorulen;
  try { gorulen = localStorage.getItem(ANAHTAR); } catch (_) { return; }
  if (gorulen === SURUM) return;

  // Aramayla gelinmişse (ör. ?q=) o sayfanın kendi penceresiyle çakışmasın
  if (new URLSearchParams(location.search).has('q')) return;

  function goster() {
    if (document.querySelector('.install-sheet:not(.hidden)')) return; // başka pencere açıksa sonraki ziyarete kalsın
    try { localStorage.setItem(ANAHTAR, SURUM); } catch (_) { return; }

    const sheet = document.createElement('div');
    sheet.className = 'install-sheet news-sheet hidden';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', 'news-title');
    sheet.innerHTML = '<div class="install-panel"><div class="install-head"><h3 id="news-title">' + BASLIK + '</h3>' +
      '<button type="button" class="install-close" aria-label="Kapat"><i class="fa-solid fa-xmark"></i></button></div>' +
      '<div class="install-steps news-body">' + METIN.map((p) => '<p>' + p + '</p>').join('') + '</div>' +
      '<button type="button" class="main-cta-btn news-ok">Tamam</button></div>';
    document.body.appendChild(sheet);

    const kapat = () => {
      document.removeEventListener('keydown', onKey);
      if (window.PiriSheet) window.PiriSheet.close(sheet); else sheet.classList.add('hidden');
    };
    const onKey = (e) => { if (e.key === 'Escape') kapat(); };
    sheet.addEventListener('click', (e) => {
      if (e.target === sheet || e.target.closest('.install-close') || e.target.closest('.news-ok')) kapat();
    });
    document.addEventListener('keydown', onKey);

    if (window.PiriSheet) window.PiriSheet.open(sheet, null); else sheet.classList.remove('hidden');
    sheet.querySelector('.news-ok').focus({ preventScroll: true });
  }

  const basla = () => setTimeout(goster, 500);
  if (document.readyState === 'complete') basla();
  else window.addEventListener('load', basla, { once: true });
})();
