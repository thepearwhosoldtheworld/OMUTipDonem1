// Görünüm ayarları (tema, animasyonlar) ve seçili dönem.
// Sayfanın <head> kısmında, CSS'ten hemen sonra yüklenir; böylece sayfa
// yanlış temayla bir an görünüp sonra değişmez.
(function () {
  const root = document.documentElement;
  const KEY_TEMA = 'piri-tema';       // 'oto' | 'acik' | 'koyu'
  const KEY_HAREKET = 'piri-hareket'; // 'oto' | 'acik' | 'kapali'
  const KEY_DONEM = 'piri-donem';     // '1' | '2' | '3'
  const darkMq = window.matchMedia('(prefers-color-scheme: dark)');
  const calmMq = window.matchMedia('(prefers-reduced-motion: reduce)');

  const oku = (k, v) => { try { return localStorage.getItem(k) || v; } catch (e) { return v; } };
  const yaz = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  function uygula() {
    const tema = oku(KEY_TEMA, 'oto');
    const acik = tema === 'acik' || (tema === 'oto' && !darkMq.matches);
    root.dataset.theme = acik ? 'light' : 'dark';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', acik ? '#f2f2f7' : '#000000');

    const hareket = oku(KEY_HAREKET, 'oto');
    root.classList.toggle('no-motion', hareket === 'kapali' || (hareket === 'oto' && calmMq.matches));
  }

  // Dönem: adresteki ?d=2 önce gelir, yoksa son seçilen dönem
  const sayilar = ['1', '2', '3'];
  const adrestekiDonem = new URLSearchParams(location.search).get('d');
  if (sayilar.includes(adrestekiDonem)) yaz(KEY_DONEM, adrestekiDonem);
  let donem = oku(KEY_DONEM, '1');
  if (!sayilar.includes(donem)) donem = '1';
  root.dataset.donem = donem;

  uygula();
  const izle = (mq) => (mq.addEventListener ? mq.addEventListener('change', uygula) : mq.addListener(uygula));
  izle(darkMq);
  izle(calmMq);
  // Başka bir sekmede değiştirilirse bu sekme de uysun
  window.addEventListener('storage', (e) => { if (e.key === KEY_TEMA || e.key === KEY_HAREKET) uygula(); });

  function donemSec(no) {
    no = String(no);
    if (!sayilar.includes(no) || no === root.dataset.donem) return;
    yaz(KEY_DONEM, no);
    root.dataset.donem = no;
    document.dispatchEvent(new CustomEvent('piri:donem', { detail: Number(no) }));
  }

  // '2027-01-08' gibi bir tarihe bugünden kaç gün var (geçmişse eksi); tarih yoksa null
  function gunFarki(tarih) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(tarih || '');
    if (!m) return null;
    const hedef = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    const bugun = new Date();
    bugun.setHours(0, 0, 0, 0);
    return Math.round((hedef - bugun) / 86400000);
  }

  const YENI_GUN = 7;

  window.PiriAyar = {
    calm: () => root.classList.contains('no-motion'),
    donem: () => Number(root.dataset.donem),
    donemSec,
    gunFarki,
    // Son 7 gün içinde eklendiyse "Yeni"
    yeniMi: (tarih) => { const g = gunFarki(tarih); return g !== null && g <= 0 && g > -YENI_GUN; },
    oku,
    yaz
  };

  // ==========================================================
  // Parçalı seçici (segmented control): kayan zemin dokunulan seçeneğe gider
  // ==========================================================
  function seg(el, onChange) {
    const btns = Array.from(el.querySelectorAll('[role="radio"]'));
    el.style.setProperty('--n', btns.length);
    const sec = (i, odak) => {
      btns.forEach((b, j) => {
        b.setAttribute('aria-checked', String(i === j));
        b.tabIndex = i === j ? 0 : -1;
      });
      el.style.setProperty('--i', i);
      if (odak) btns[i].focus();
    };
    const deger = (v) => {
      const i = btns.findIndex((b) => b.dataset.value === String(v));
      if (i >= 0) sec(i, false);
    };
    btns.forEach((b, i) => b.addEventListener('click', () => {
      if (b.getAttribute('aria-checked') === 'true') return;
      sec(i, false);
      onChange(b.dataset.value);
    }));
    el.addEventListener('keydown', (e) => {
      const simdi = btns.findIndex((b) => b.getAttribute('aria-checked') === 'true');
      let i = simdi;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') i = (simdi + 1) % btns.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') i = (simdi - 1 + btns.length) % btns.length;
      else return;
      e.preventDefault();
      sec(i, true);
      onChange(btns[i].dataset.value);
    });
    // İlk konum yerleşene kadar kayma animasyonu olmasın
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('seg-ready')));
    return { deger };
  }
  window.PiriAyar.seg = seg;

  // ==========================================================
  // Görünüm penceresi
  // ==========================================================
  function pencereKur() {
    const sheet = document.createElement('div');
    sheet.id = 'ayar-sheet';
    sheet.className = 'install-sheet ayar-sheet hidden';
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    sheet.setAttribute('aria-labelledby', 'ayar-title');
    sheet.innerHTML =
      '<div class="install-panel">' +
        '<div class="install-head">' +
          '<h3 id="ayar-title"><i class="fa-solid fa-circle-half-stroke"></i> Görünüm</h3>' +
          '<button type="button" class="install-close" aria-label="Kapat"><i class="fa-solid fa-xmark"></i></button>' +
        '</div>' +
        '<p class="ayar-label" id="tema-lbl">Tema</p>' +
        '<div class="seg" role="radiogroup" aria-labelledby="tema-lbl">' +
          '<span class="seg-pill" aria-hidden="true"></span>' +
          '<button type="button" role="radio" data-value="oto"><i class="fa-solid fa-circle-half-stroke"></i> Otomatik</button>' +
          '<button type="button" role="radio" data-value="acik"><i class="fa-solid fa-sun"></i> Açık</button>' +
          '<button type="button" role="radio" data-value="koyu"><i class="fa-solid fa-moon"></i> Koyu</button>' +
        '</div>' +
        '<p class="ayar-note">Otomatik: telefonunuzun açık/koyu ayarına uyar.</p>' +
        '<label class="ayar-switch-row">' +
          '<span class="ayar-switch-text">' +
            '<span class="ayar-row-title">Animasyonları kapat</span>' +
            '<span class="ayar-note">Geçişler ve hareketler olmadan, düz görünüm</span>' +
          '</span>' +
          '<input type="checkbox" role="switch" class="switch" id="hareket-sw">' +
        '</label>' +
      '</div>';
    document.body.appendChild(sheet);

    const temaSeg = seg(sheet.querySelector('.seg'), (v) => { yaz(KEY_TEMA, v); uygula(); });
    const sw = sheet.querySelector('#hareket-sw');
    sw.addEventListener('change', () => { yaz(KEY_HAREKET, sw.checked ? 'kapali' : 'acik'); uygula(); });

    let acan = null;
    const kapat = () => {
      if (window.PiriSheet) window.PiriSheet.close(sheet); else sheet.classList.add('hidden');
      if (acan) acan.focus();
    };
    sheet.querySelector('.install-close').addEventListener('click', kapat);
    sheet.addEventListener('click', (e) => { if (e.target === sheet) kapat(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !sheet.classList.contains('hidden')) kapat(); });

    return (kaynak) => {
      acan = kaynak;
      temaSeg.deger(oku(KEY_TEMA, 'oto'));
      sw.checked = root.classList.contains('no-motion');
      if (window.PiriSheet) window.PiriSheet.open(sheet, kaynak); else sheet.classList.remove('hidden');
      sheet.querySelector('[role="radio"][aria-checked="true"]').focus();
    };
  }

  document.addEventListener('DOMContentLoaded', () => {
    const butonlar = document.querySelectorAll('[data-ayar]');
    if (butonlar.length) {
      let ac = null;
      butonlar.forEach((b) => b.addEventListener('click', () => {
        if (!ac) ac = pencereKur();
        ac(b);
      }));
    }

    // Sayfadaki dönem seçicileri
    document.querySelectorAll('.donem-seg').forEach((el) => {
      const s = seg(el, (v) => donemSec(v));
      s.deger(root.dataset.donem);
      document.addEventListener('piri:donem', (e) => s.deger(e.detail));
    });
  });
})();
