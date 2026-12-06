// Armutları seviniz.
// Üç gizli armudun da sahibi bulundu; her biri artık teşekkür mesajı gösterir.
(function () {
  const norm = (s) => String(s).toLocaleLowerCase('tr').replace(/ı/g, 'i').trim();

  // ---------- Pencere ----------
  let sheet = null;
  function openSheet(html) {
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.className = 'install-sheet egg-sheet';
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
      sheet.innerHTML = '<div class="install-panel"><div class="install-head"><h3>Gizli Armut</h3>' +
        '<button type="button" class="install-close" aria-label="Kapat"><i class="fa-solid fa-xmark"></i></button></div>' +
        '<div class="install-steps egg-body"></div></div>';
      sheet.addEventListener('click', (e) => {
        if (e.target === sheet || e.target.closest('.install-close')) closeSheet();
      });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
      document.body.appendChild(sheet);
    }
    sheet.querySelector('.egg-body').innerHTML = html;
    sheet.classList.remove('hidden');
  }
  function closeSheet() { if (sheet) sheet.classList.add('hidden'); }

  function showFound() {
    openSheet(
      '<p><strong>Bu gizli armut bulundu!</strong></p>' +
      '<p>Hediyesi sahibine ulaştı. Sitedeki tüm gizli armutlar bulundu, katılan herkese teşekkürler.</p>');
  }

  // ---------- 1) Footer'a 7 dokunuş ----------
  const armut = document.getElementById('armut');
  if (armut) {
    let count = 0, last = 0;
    armut.addEventListener('click', () => {
      const now = Date.now();
      count = (now - last < 1500) ? count + 1 : 1;
      last = now;
      if (count >= 7) { count = 0; showFound(); }
    });
  }

  // ---------- 2) Hesaplayıcı: tüm bloklar 50 ----------
  // script.js tüm blok notları girildiğinde çağırır; armut açılırsa true döner
  async function tryCalc(values) {
    if (values.every((v) => parseFloat(v) === 50)) { showFound(); return true; }
    return false;
  }

  // ---------- 3) Kaynaklar araması ----------
  const search = document.getElementById('archive-search');
  if (search) {
    let timer = null, shownFor = '';
    search.addEventListener('input', () => {
      clearTimeout(timer);
      const v = norm(search.value);
      if (v === shownFor) return;
      shownFor = '';
      if (v !== 'piriformis' && v !== 'armut') return;
      timer = setTimeout(() => {
        if (norm(search.value) === v) { shownFor = v; showFound(); }
      }, 400);
    });
  }

  window.Armut = { tryCalc };
})();
