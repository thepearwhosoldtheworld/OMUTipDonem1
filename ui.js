// Mikro etkileşimler: her biri yalnızca kendi öğesi sayfada varsa çalışır.
(function () {
  // Animasyonsuz mod: Görünüm ayarı ya da telefonun "hareketi azalt" ayarı (ayarlar.js)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const calm = () => (window.PiriAyar ? window.PiriAyar.calm() : reduceMotion.matches);

  // ==========================================================
  // Pencere: dokunulan yerden büyüyerek açılır (origin-aware)
  // ==========================================================
  function openSheet(sheet, origin) {
    const panel = sheet.querySelector('.install-panel');
    sheet.classList.remove('hidden', 'is-closing', 'is-opening');
    if (panel) {
      panel.style.transformOrigin = 'center bottom';
      if (origin && !calm()) {
        const o = origin.getBoundingClientRect();
        const p = panel.getBoundingClientRect();
        panel.style.transformOrigin = `${o.left + o.width / 2 - p.left}px ${o.top + o.height / 2 - p.top}px`;
      }
      void panel.offsetWidth; // animasyonu yeniden başlat
    }
    sheet.classList.add('is-opening');
  }

  function closeSheet(sheet) {
    if (!sheet || sheet.classList.contains('hidden')) return;
    if (calm()) { sheet.classList.add('hidden'); return; }
    sheet.classList.remove('is-opening');
    sheet.classList.add('is-closing');
    const done = () => {
      clearTimeout(timer);
      sheet.removeEventListener('animationend', onEnd);
      if (sheet.classList.contains('is-closing')) {
        sheet.classList.remove('is-closing');
        sheet.classList.add('hidden');
      }
    };
    const onEnd = (e) => { if (e.target === sheet) done(); };
    const timer = setTimeout(done, 400);
    sheet.addEventListener('animationend', onEnd);
  }

  window.PiriSheet = { open: openSheet, close: closeSheet };

  // ==========================================================
  // Ana sayfa: arama simgesi genişleyip arama kutusuna dönüşür
  // ==========================================================
  const homeSearch = document.querySelector('.home-search');
  if (homeSearch) {
    const toggle = homeSearch.querySelector('.hs-toggle');
    const input = homeSearch.querySelector('.hs-input');

    const open = () => {
      homeSearch.classList.add('open');
      toggle.setAttribute('aria-expanded', 'true');
      input.tabIndex = 0;
      input.focus();
    };
    const close = () => {
      homeSearch.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      input.tabIndex = -1;
    };

    toggle.addEventListener('click', open);
    input.addEventListener('blur', () => {
      setTimeout(() => { if (!input.value.trim() && document.activeElement !== input) close(); }, 150);
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { input.value = ''; input.blur(); close(); }
    });
    homeSearch.addEventListener('submit', (e) => {
      if (!input.value.trim()) { e.preventDefault(); input.focus(); }
    });
  }

  // ==========================================================
  // Hesaplayıcı: "Temizle" basılı tutularak onaylanır
  // ==========================================================
  const holdBtn = document.getElementById('clear-btn');
  if (holdBtn) {
    const HOLD_MS = 800;
    const text = holdBtn.querySelector('.hold-text');
    const icon = holdBtn.querySelector('.hold-icon');
    let timer = null, startedAt = 0, msgTimer = null;

    const say = (msg, iconClass, ms) => {
      clearTimeout(msgTimer);
      text.textContent = msg;
      icon.className = 'hold-icon fa-solid ' + iconClass;
      msgTimer = setTimeout(() => {
        text.textContent = 'Temizle';
        icon.className = 'hold-icon fa-solid fa-rotate-right';
        holdBtn.classList.remove('done');
      }, ms);
    };

    const start = () => {
      if (timer || holdBtn.classList.contains('done')) return;
      startedAt = Date.now();
      holdBtn.classList.add('holding');
      timer = setTimeout(() => {
        timer = null;
        holdBtn.classList.remove('holding');
        holdBtn.classList.add('done');
        if (typeof sifirla === 'function') sifirla();
        if (navigator.vibrate) navigator.vibrate(15);
        say('Temizlendi', 'fa-check', 1400);
      }, HOLD_MS);
    };

    const cancel = () => {
      if (!timer) return;
      clearTimeout(timer);
      timer = null;
      holdBtn.classList.remove('holding');
      if (Date.now() - startedAt < 300) say('Basılı tutun', 'fa-hand-pointer', 1400);
    };

    holdBtn.addEventListener('pointerdown', (e) => { if (e.button === 0) start(); });
    ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach((ev) => holdBtn.addEventListener(ev, cancel));
    holdBtn.addEventListener('keydown', (e) => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(); }
    });
    holdBtn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') cancel(); });
    holdBtn.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // ==========================================================
  // İletişim: "Gönder" butonu ilerleme çubuğuna dönüşür
  // ==========================================================
  const form = document.getElementById('contact-form');
  const sendBtn = form && form.querySelector('.progress-btn');
  if (form && sendBtn && window.fetch && window.FormData) {
    const bar = sendBtn.querySelector('.pb-bar');
    const text = sendBtn.querySelector('.pb-text');
    const icon = sendBtn.querySelector('.pb-icon');
    let busy = false;

    const setState = (state, label, iconClass) => {
      sendBtn.classList.remove('sending', 'sent', 'failed');
      if (state) sendBtn.classList.add(state);
      text.textContent = label;
      icon.className = 'pb-icon fa-solid ' + iconClass;
    };

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (busy) return;
      busy = true;
      sendBtn.disabled = true;
      setState('sending', 'Gönderiliyor', 'fa-paper-plane');

      // Sunucu yanıt verene kadar çubuk %90'a doğru yavaşlayarak ilerler
      let progress = 0;
      bar.style.width = '0%';
      const tick = setInterval(() => {
        progress += (90 - progress) * 0.08;
        bar.style.width = progress.toFixed(1) + '%';
      }, 50);

      try {
        const res = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' }
        });
        clearInterval(tick);
        if (!res.ok) {
          // Formspree bu isteği kabul etmediyse (ör. doğrulama gerekiyorsa) normal yolla gönder
          form.submit();
          return;
        }
        bar.style.width = '100%';
        await new Promise((r) => setTimeout(r, calm() ? 0 : 250));
        form.reset();
        setState('sent', 'Gönderildi, teşekkürler', 'fa-check');
        setTimeout(() => { bar.style.width = '0%'; setState(null, 'Gönder', 'fa-paper-plane'); }, 3500);
      } catch (err) {
        clearInterval(tick);
        bar.style.width = '0%';
        setState('failed', 'Gönderilemedi, tekrar deneyin', 'fa-triangle-exclamation');
        setTimeout(() => setState(null, 'Gönder', 'fa-paper-plane'), 3500);
      } finally {
        busy = false;
        sendBtn.disabled = false;
      }
    });
  }

  // ==========================================================
  // Destek: kalp dokununca sıvı gibi dolup zıplar
  // ==========================================================
  const support = document.querySelector('.support-link');
  if (support) {
    support.addEventListener('click', () => {
      support.classList.remove('pop');
      void support.offsetWidth;
      support.classList.add('filled', 'pop');
    });
  }
})();
