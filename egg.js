// Armutları seviniz.
(function () {
  const ITER = 100000;
  const D = {"hesap":[["td1ucq5T8Mzz6cn+YhoIWg==","d5MqKb3C1y7ICjTL","76YQTbDMtcWloGrPT/eGkOfzuKsYWncX4A=="]],"arama":[["PI8now2CwsWd+NintKnw0Q==","4MdAB1V/viST9T5R","KkVfHJKZQDx8eb/Nky/a/qTvpLWY2Q=="],["n3l41aymF8UhpgehNvmyNg==","gyVHdY6mr5R5bUUx","cC/X2j1Qp2AkCdM4j5Up4QZeIT5Ybw=="]]};

  const norm = (s) => String(s).toLocaleLowerCase('tr').replace(/ı/g, 'i')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9|]/g, '');
  const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

  async function tryOpen(secret, list) {
    if (!window.crypto || !crypto.subtle) return null;
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(norm(secret)), 'PBKDF2', false, ['deriveKey']);
    for (const [salt, iv, ct] of list) {
      try {
        const key = await crypto.subtle.deriveKey(
          { name: 'PBKDF2', salt: bytes(salt), iterations: ITER, hash: 'SHA-256' },
          base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
        const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(iv) }, key, bytes(ct));
        return new TextDecoder().decode(plain);
      } catch (e) { /* yanlış */ }
    }
    return null;
  }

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

  function showPrize(word) {
    const safe = word.replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
    openSheet(
      '<p><strong>Tebrikler, gizli armudu buldun!</strong></p>' +
      '<p>Bu ekranın görüntüsünü al ve aşağıdaki gizli kelimeyle birlikte WhatsApp\'tan sitenin sahibine yaz. İlk yazan hediyeyi kazanır.</p>' +
      '<p class="egg-word">Gizli kelime: <strong>' + safe + '</strong></p>');
  }

  function showFound() {
    openSheet(
      '<p><strong>Bu gizli armut bulundu!</strong></p>' +
      '<p>Hediyesi sahibine ulaştı. Ama sitede başka gizli armutlar da var, aramaya devam.</p>');
  }

  // ---------- 1) Footer'a 7 dokunuş (bulundu) ----------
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

  // ---------- 2) Hesaplayıcı ----------
  // script.js tüm blok notları girildiğinde çağırır; bulunursa true döner
  async function tryCalc(values) {
    const word = await tryOpen(values.map((v) => String(parseFloat(v))).join('|'), D.hesap);
    if (word) { showPrize(word); return true; }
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
      if (v.length < 4 || v.length > 12) return;
      timer = setTimeout(async () => {
        const word = await tryOpen(v, D.arama);
        if (word && norm(search.value) === v) { shownFor = v; showPrize(word); }
      }, 400);
    });
  }

  window.Armut = { tryCalc };
})();
