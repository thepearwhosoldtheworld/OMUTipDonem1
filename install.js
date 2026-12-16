// "Uygulamayı Yükle" butonu
// - Android/masaüstü Chrome & Edge: tarayıcının yükleme penceresini açar
// - iPhone/iPad ve diğerleri: ana ekrana ekleme adımlarını gösterir
(function () {
  const btn = document.getElementById('install-btn');
  const sheet = document.getElementById('install-sheet');
  if (!btn || !sheet) return;

  const ua = navigator.userAgent || '';
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isInApp = /Instagram|FBAN|FBAV|FB_IAB|WhatsApp|Snapchat|TikTok|musical_ly|Twitter|Line\//i.test(ua);
  const isIOSChrome = /CriOS/.test(ua);

  let deferredPrompt = null;

  // Uygulama olarak açıldıysa buton gereksiz
  if (isStandalone) return;
  btn.classList.remove('hidden');

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    btn.classList.add('hidden');
    closeSheet();
  });

  function stepsHtml() {
    if (isInApp) {
      return `
        <p>Uygulama içi tarayıcılarda (Instagram, WhatsApp vb.) ana ekrana ekleme çalışmaz.</p>
        <ol>
          <li>Sağ üstteki <strong>⋯</strong> menüsüne dokunun.</li>
          <li><strong>${isIOS ? "Safari'de aç" : 'Tarayıcıda aç'}</strong> seçeneğini seçin.</li>
          <li>Açılan sayfada bu butona tekrar dokunun.</li>
        </ol>`;
    }
    if (isIOS) {
      return `
        <ol>
          <li>${isIOSChrome
            ? 'Adres çubuğundaki <strong>Paylaş</strong> simgesine'
            : 'Alttaki <strong>Paylaş</strong> butonuna'}
            <i class="fa-solid fa-arrow-up-from-bracket"></i> dokunun.</li>
          <li>Listeyi kaydırıp <strong>Ana Ekrana Ekle</strong>'yi seçin.</li>
          <li>Sağ üstteki <strong>Ekle</strong>'ye dokunun.</li>
        </ol>
        ${isIOSChrome ? '' : '<p class="install-note">Bu adımlar Safari içindir.</p>'}`;
    }
    return `
      <ol>
        <li>Tarayıcının menüsünü açın (<strong>⋮</strong> veya <strong>⋯</strong>).</li>
        <li><strong>Ana ekrana ekle</strong> ya da <strong>Uygulamayı yükle</strong>'yi seçin.</li>
      </ol>
      <p class="install-note">Seçenek görünmüyorsa siteyi Chrome veya Safari'de açın.</p>`;
  }

  function openSheet() {
    document.getElementById('install-steps').innerHTML = stepsHtml();
    if (window.PiriSheet) window.PiriSheet.open(sheet, btn);
    else sheet.classList.remove('hidden');
    sheet.querySelector('.install-close').focus();
  }

  function closeSheet() {
    if (window.PiriSheet) window.PiriSheet.close(sheet);
    else sheet.classList.add('hidden');
  }

  btn.addEventListener('click', async () => {
    if (deferredPrompt) {
      const prompt = deferredPrompt;
      deferredPrompt = null; // bir istem yalnızca bir kez kullanılabilir
      prompt.prompt();
      const { outcome } = await prompt.userChoice;
      if (outcome === 'accepted') btn.classList.add('hidden');
      return;
    }
    openSheet();
  });

  sheet.addEventListener('click', (e) => {
    if (e.target === sheet || e.target.closest('.install-close')) closeSheet();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSheet();
  });
})();
