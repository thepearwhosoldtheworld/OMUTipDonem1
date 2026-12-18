// Yenilikler: her sürümde bir kez gösterilen duyuru penceresi.
// Yeni sürümde SURUM'u değiştirip metni güncellemek yeterli.
(function () {
  const SURUM = 'v3.0';
  const ANAHTAR = 'piriformis-yenilikler';

  const BASLIK = 'Piriformis v3.0 yayında!';
  const METIN = [
    'Arkadaşlar, site yine yenilendi:',
    '<strong>Dönem 2 ve 3 geldi:</strong> Ana sayfanın üstünden döneminizi seçin, site o döneme göre açılsın. Dönem 2 ve 3 kaynakları yakında eklenecek.',
    '<strong>Not hesaplayıcı üç dönemde:</strong> Notlarınızı girin; geçip geçmediğinizi, muafiyeti ve finalde kaç almanız gerektiğini görün. Notlarınız sadece telefonunuzda saklanır.',
    '<strong>Sıradaki sınav:</strong> Ana sayfada bir sonraki sınava kaç gün kaldığı yazıyor.',
    '<strong>Açık ve koyu tema:</strong> Ana sayfadaki <strong>Görünüm</strong> bölümünden temayı seçebilir, animasyonları kapatabilirsiniz.',
    '<strong>Sık kullandığınız bloklar en üstte:</strong> Kaynaklarda bir bloğun yıldızına dokunun, en üste sabitlensin. Yeni eklenen kaynaklarda "Yeni" etiketi çıkıyor.',
    '<strong>Gizlilik politikası:</strong> Sitenin hangi bilgileri topladığını her sayfanın altındaki bağlantıdan okuyabilirsiniz.',
    'Herobrine tekrardan kaldırıldı.',
    'Eski gizli armut hâlâ bulunmayı bekliyor.',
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
