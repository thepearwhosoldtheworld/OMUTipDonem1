// Armutları seviniz.
(function () {
  const norm = (s) => String(s).toLocaleLowerCase('tr').replace(/ı/g, 'i').trim();

  // Şiir Cloudflare'de durur; ilk açılışta alınır
  let siir = null;
  async function getPoem() {
    if (siir) return siir;
    const r = await fetch('/api/siir', { cache: 'no-cache' });
    if (!r.ok) throw new Error('siir');
    siir = await r.json();
    return siir;
  }

  // ---------- Pencere ----------
  let sheet = null;
  async function showPoem(origin) {
    let p;
    try { p = await getPoem(); } catch (_) { return; }
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.className = 'install-sheet egg-sheet';
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-modal', 'true');
      sheet.setAttribute('aria-labelledby', 'egg-title');
      const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
      sheet.innerHTML = '<div class="install-panel"><div class="install-head"><h3 id="egg-title">' + esc(p.baslik || '') + '</h3>' +
        '<button type="button" class="install-close" aria-label="Kapat"><i class="fa-solid fa-xmark"></i></button></div>' +
        '<div class="install-steps egg-body">' +
        (p.dortlukler || []).map((d) => '<p class="egg-poem">' + d.map(esc).join('<br>') + '</p>').join('') +
        (p.imza ? '<p class="egg-poem"><em>' + esc(p.imza) + '</em></p>' : '') +
        '</div></div>';
      sheet.addEventListener('click', (e) => {
        if (e.target === sheet || e.target.closest('.install-close')) closeSheet();
      });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
      document.body.appendChild(sheet);
    }
    sheet.querySelector('.install-panel').scrollTop = 0;
    if (window.PiriSheet) window.PiriSheet.open(sheet, origin);
    else sheet.classList.remove('hidden');
  }
  function closeSheet() {
    if (!sheet) return;
    if (window.PiriSheet) window.PiriSheet.close(sheet);
    else sheet.classList.add('hidden');
  }

  // ---------- 1) "Armutları seviniz." yazısına 7 dokunuş ----------
  const armut = document.getElementById('armut');
  if (armut) {
    let count = 0, last = 0;
    armut.addEventListener('click', () => {
      const now = Date.now();
      count = (now - last < 1500) ? count + 1 : 1;
      last = now;
      if (count >= 7) { count = 0; showPoem(armut); }
    });
  }

  // ---------- 2) Kaynaklar araması: "piriformis" ya da "armut" ----------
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
        if (norm(search.value) === v) { shownFor = v; showPoem(search); }
      }, 400);
    });
  }
})();
