// OMÜ Tıp Dönem 1-2-3 not hesaplayıcı
// Kaynak: Tıp Fakültesi Eğitim-Öğretim ve Sınav Yönergesi (R3, Şubat 2026), Madde 22, 23 ve 26.
// Bloklar ve AKTS'ler donemler.js'teki "dersler" listesinden gelir.
//
// Yıl sonu başarı puanı (Tablo 2):
//   Blok başarı puanı × 0.50 + Yıl sonu sınavı × 0.25 + PDÖ × 0.10 + MDU × 0.10 + Gelişim × 0.05
// Blok başarı puanı 80 ve üzerindeyse (dilekçeyle) yıl sonu sınavından muaf olunur:
//   Blok başarı puanı × 0.75 + PDÖ × 0.10 + MDU × 0.10 + Gelişim × 0.05
// Geçmek için yıl sonu başarı puanı en az 69.50 (nihai 70), yıl sonu sınavı en az 49.50 olmalı.
// Gelişim: Dönem 1'de son iki sınavdan yüksek olan, Dönem 2 ve 3'te son ikisinin ortalaması.

const KURAL = {
    muafiyet: 80,
    gecme: 69.5,
    sinavBaraji: 49.5,
    blok: 0.5,
    blokMuaf: 0.75,
    sinav: 0.25,
    pdo: 0.1,
    mdu: 0.1,
    gelisim: 0.05
};

// Tablo 1: Öğrenci başarı göstergesi (nihai puana göre)
const HARF = [
    [90, 'AA', '4.00'], [85, 'BA', '3.57'], [80, 'BB', '3.35'], [75, 'CB', '3.14'],
    [70, 'CC', '2.92'], [40, 'DC', '2.71'], [30, 'DD', '1.42'], [0, 'FF', '0.00']
];

const r2 = (x) => Math.round(x * 100 + 1e-9) / 100; // 69.475 -> 69.48 (kayan nokta hatası olmadan)
const f2 = (x) => r2(x).toFixed(2);
const harfNotu = (nihai) => HARF.find((h) => nihai >= h[0]);

// Saf hesap: girişlerden sonucu üretir (DOM'a dokunmaz)
// girdi: { bloklar: [{akts, not}], mdu, pdo, gelisimler: [..], gelisimTuru, sinav }
function yilSonuHesapla(girdi) {
    let toplam = 0, akts = 0;
    girdi.bloklar.forEach((b) => { toplam += b.not * b.akts; akts += b.akts; });
    const bbp = r2(toplam / akts);

    const gel = girdi.gelisimler;
    const gelisim = gel.length === 0 ? 0
        : girdi.gelisimTuru === 'enYuksek' ? Math.max(...gel)
        : gel.reduce((s, x) => s + x, 0) / gel.length;

    const diger = girdi.pdo * KURAL.pdo + girdi.mdu * KURAL.mdu + gelisim * KURAL.gelisim;
    const muafYbp = r2(bbp * KURAL.blokMuaf + diger);
    const taban = bbp * KURAL.blok + diger;
    const gereken = Math.max(KURAL.sinavBaraji, Math.ceil(((KURAL.gecme - taban) / KURAL.sinav) * 100 - 1e-9) / 100);
    const ybp = girdi.sinav === null ? null : r2(taban + girdi.sinav * KURAL.sinav);

    return {
        bbp, gelisim, diger, muafYbp, gereken, ybp,
        muafHakki: bbp >= KURAL.muafiyet,
        muafGecer: muafYbp >= KURAL.gecme,
        sinavGecti: girdi.sinav !== null && girdi.sinav >= KURAL.sinavBaraji,
        ybpGecti: ybp !== null && ybp >= KURAL.gecme
    };
}

// ==========================================================
// Sayfa
// ==========================================================
const DONEMLER = window.PIRI_DONEMLER || [];
let donem = null;

const $ = (id) => document.getElementById(id);
const kutuId = (i) => 'blok-' + i;

function notOku(id) {
    const el = $(id);
    if (!el || el.value.trim() === '') return null;
    const val = parseFloat(el.value.replace(',', '.'));
    if (isNaN(val) || val < 0 || val > 100) return NaN;
    return val;
}

function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
}

function satirlariCiz() {
    const liste = $('komite-list');
    const satirlar = donem.dersler.map((d, i) => {
        const row = el('div', 'komite-row');
        const info = el('div', 'row-info');
        const ad = el('span', 'komite-name', d.ad);
        ad.id = 'ad-' + kutuId(i);
        info.append(el('span', 'komite-badge', d.sabit !== undefined ? 'Giriş' : (donem.dersler.slice(0, i + 1).filter((x) => x.sabit === undefined).length) + '. Blok'),
                    ad, el('span', 'akts-pill', d.akts + ' AKTS'));
        const inp = el('input', d.sabit !== undefined ? 'input-fixed' : 'score-input');
        inp.id = kutuId(i);
        inp.setAttribute('aria-labelledby', ad.id);
        if (d.sabit !== undefined) {
            inp.type = 'text';
            inp.value = d.sabit;
            inp.readOnly = true;
            inp.title = 'Standart ' + d.sabit + ' olarak kabul edilir';
        } else {
            inp.type = 'number';
            inp.min = '0';
            inp.max = '100';
            inp.step = 'any';
            inp.inputMode = 'decimal';
            inp.placeholder = '0-100';
            inp.addEventListener('input', notlariSakla);
        }
        row.append(info, inp);
        return row;
    });
    liste.replaceChildren(...satirlar);

    const toplamAkts = donem.dersler.reduce((s, d) => s + d.akts, 0);
    $('akts-toplam').textContent = 'Toplam ' + toplamAkts + ' AKTS üzerinden ağırlıklı hesaplanır.';
    $('calc-baslik').textContent = donem.ad + ' Not Hesaplayıcı';
    document.title = donem.ad + ' Not Hesaplayıcı | Piriformis';
    $('gelisim-not').textContent = donem.gelisim === 'enYuksek'
        ? 'Son iki gelişim sınavından yüksek olan alınır.'
        : 'Son iki gelişim sınavının ortalaması alınır.';
}

function sonucGoster(durum, baslik, metin) {
    const ikonlar = { success: 'fa-circle-check text-green', info: 'fa-circle-info text-blue', danger: 'fa-triangle-exclamation text-red' };
    const renk = { success: 'text-green', info: 'text-blue', danger: 'text-red' }[durum];
    const banner = $('status-banner');
    banner.className = 'status-banner banner-' + durum;
    const ikon = el('i', 'fa-solid ' + ikonlar[durum]);
    ikon.style.fontSize = '24px';
    ikon.setAttribute('aria-hidden', 'true');
    const kutu = el('div');
    kutu.append(el('h3', renk, baslik), el('p', null, metin));
    banner.replaceChildren(ikon, kutu);
    return renk;
}

function metrik(id, deger, renk) {
    const m = $(id);
    m.textContent = deger;
    m.className = 'metric-value' + (renk ? ' ' + renk : '');
}

// Nihai puan tam sayıya yuvarlanır (69.50 = 70). Geçilemiyorsa harf yerine "Bütünleme" yazar.
function nihaiYaz(ybp, gecti) {
    if (ybp === null) { $('res-nihai').textContent = 'Geçme: 69.50 (nihai 70)'; return; }
    const nihai = Math.round(ybp);
    const h = harfNotu(nihai);
    $('res-nihai').textContent = 'Nihai ' + nihai + ' · ' + (gecti ? h[1] + ' (' + h[2] + ')' : 'Bütünleme');
}

function hesapla() {
    const hatali = [];
    const bloklar = [];
    let girilmeyen = 0;
    donem.dersler.forEach((d, i) => {
        if (d.sabit !== undefined) { bloklar.push({ akts: d.akts, not: d.sabit }); return; }
        const v = notOku(kutuId(i));
        if (v === null) { girilmeyen++; return; }
        if (isNaN(v)) { hatali.push(d.ad); return; }
        bloklar.push({ akts: d.akts, not: v });
    });

    let mdu = notOku('mdu');
    let pdo = notOku('pdo');
    const g1 = notOku('gelisim1');
    const g2 = notOku('gelisim2');
    const sinav = notOku('final-input');
    [['MDU', mdu], ['PDÖ', pdo], ['1. Gelişim', g1], ['2. Gelişim', g2], ['Yıl Sonu Sınavı', sinav]]
        .forEach(([ad, v]) => { if (Number.isNaN(v)) hatali.push(ad); });

    if (hatali.length) {
        alert('Notlar 0 ile 100 arasında olmalıdır. Lütfen şu alanları kontrol edin: ' + hatali.join(', '));
        return;
    }
    const notluBlok = donem.dersler.filter((d) => d.sabit === undefined).length - girilmeyen;
    if (notluBlok === 0) {
        alert('Lütfen en az bir blok sınav notu giriniz.');
        return;
    }
    if (mdu === null) mdu = 100;
    if (pdo === null) pdo = 100;
    const gelisimler = [g1, g2].filter((v) => v !== null);

    const s = yilSonuHesapla({ bloklar, mdu, pdo, gelisimler, gelisimTuru: donem.gelisim, sinav });

    $('result-area').classList.remove('hidden');
    metrik('res-blok-ort', f2(s.bbp));

    const notlar = [];
    if (girilmeyen > 0) notlar.push(girilmeyen + ' blok notu girilmedi. Sonuç sadece girilen bloklara göre hesaplanmış bir tahmindir.');
    if (gelisimler.length === 0) notlar.push('Gelişim sınavı notu girilmediği için 0 kabul edildi. Girdiğinizde yıl sonu puanınız en fazla 5 puan artar.');

    const gelisimAciklama = gelisimler.length === 0 ? 'girilmedi'
        : gelisimler.length === 1 ? 'Not: ' + gelisimler[0]
        : (donem.gelisim === 'enYuksek' ? 'Yüksek olan: ' : 'Ortalama: ') + f2(s.gelisim);
    const satir = (ad, oran, aciklama, deger) => '• ' + ad + ' (%' + oran + (aciklama ? ' · ' + aciklama : '') + '): ' + f2(deger);
    const ortakSatirlar = [
        satir('PDÖ', 10, 'Not: ' + pdo, pdo * KURAL.pdo),
        satir('MDU', 10, 'Not: ' + mdu, mdu * KURAL.mdu),
        satir('Gelişim', 5, gelisimAciklama, s.gelisim * KURAL.gelisim)
    ];

    let baslik, satirlar, sonSatir;

    if (sinav === null && s.muafHakki) {
        // Muafiyet: yıl sonu sınavına girmeden
        if (s.muafGecer) {
            const renk = sonucGoster('success', 'Yıl Sonu Sınavından Muaf Olabilirsiniz', 'Blok başarı puanınız 80.00 ve üzerinde. Muafiyet, öğrenci işlerine dilekçe verilerek istenir.');
            metrik('res-gereken-final', 'Muaf', renk);
            metrik('res-yil-sonu', f2(s.muafYbp), renk);
        } else {
            const renk = sonucGoster('info', 'Muafiyet Yetmiyor, Sınava Girin', 'Muaf olsanız yıl sonu puanınız ' + f2(s.muafYbp) + ' olur ve 69.50 barajının altında kalır.');
            metrik('res-gereken-final', s.gereken > 100 ? '> 100' : s.gereken.toFixed(2), renk);
            metrik('res-yil-sonu', f2(s.muafYbp), renk);
        }
        nihaiYaz(s.muafYbp, s.muafGecer);
        baslik = 'Muafiyetle Yıl Sonu Başarı Puanı:';
        satirlar = [satir('Blok başarı puanı', 75, null, s.bbp * KURAL.blokMuaf)].concat(ortakSatirlar);
        sonSatir = 'Yıl sonu başarı puanınız: ' + f2(s.muafYbp);
    } else if (sinav !== null) {
        // Yıl sonu (ya da bütünleme) sınavı notu girilmiş
        if (s.sinavGecti && s.ybpGecti) {
            const renk = sonucGoster('success', 'Tebrikler, Sınıfı Geçtiniz!', 'Yıl sonu sınavı 49.50 barajını ve yıl sonu başarı puanı 69.50 barajını geçiyor.');
            metrik('res-gereken-final', sinav.toFixed(2), renk);
            metrik('res-yil-sonu', f2(s.ybp), renk);
        } else {
            const sebep = !s.sinavGecti ? 'Yıl sonu sınavı notunuz 49.50 barajının altında.' : 'Yıl sonu başarı puanınız 69.50 barajının altında.';
            const but = s.gereken > 100 ? ' Bütünlemede 100 alınsa bile 69.50 barajına ulaşılamıyor.' : ' Bütünlemede en az ' + s.gereken.toFixed(2) + ' almanız gerekiyor.';
            const renk = sonucGoster('danger', 'Bütünlemeye Kaldınız', sebep + but);
            metrik('res-gereken-final', sinav.toFixed(2), renk);
            metrik('res-yil-sonu', f2(s.ybp), renk);
        }
        nihaiYaz(s.ybp, s.sinavGecti && s.ybpGecti);
        baslik = 'Yıl Sonu Başarı Puanı Dökümü:';
        satirlar = [satir('Blok başarı puanı', 50, null, s.bbp * KURAL.blok), satir('Yıl sonu sınavı', 25, 'Not: ' + sinav, sinav * KURAL.sinav)].concat(ortakSatirlar);
        sonSatir = 'Yıl sonu başarı puanınız: ' + f2(s.ybp);
        if (s.muafHakki) notlar.push('Blok başarı puanınız 80.00 ve üzerinde. Muafiyet isteseydiniz yıl sonu puanınız ' + f2(s.muafYbp) + ' olurdu.');
    } else {
        // Sınava girilecek: gereken not
        if (s.gereken > 100) {
            const renk = sonucGoster('danger', 'Bütünleme İhtimali Yüksek', 'Mevcut notlarla yıl sonu sınavında 100 alınsa bile 69.50 barajına ulaşılamıyor.');
            metrik('res-gereken-final', '> 100', renk);
            metrik('res-yil-sonu', '--', renk);
            nihaiYaz(null);
        } else {
            const renk = sonucGoster('info', 'Yıl Sonu Sınavına Girmeniz Gerekiyor', 'Blok başarı puanınız 80.00 altında olduğu için muafiyet hakkınız yok. Geçmek için sınavda en az ' + s.gereken.toFixed(2) + ' almalısınız.');
            metrik('res-gereken-final', s.gereken.toFixed(2), renk);
            const tahmini = r2(s.bbp * KURAL.blok + s.diger + s.gereken * KURAL.sinav);
            metrik('res-yil-sonu', f2(tahmini), renk);
            nihaiYaz(tahmini, true);
        }
        baslik = 'Yıl Sonu Sınavıyla Geçme Hesabı:';
        satirlar = [satir('Blok başarı puanı', 50, null, s.bbp * KURAL.blok)].concat(ortakSatirlar);
        sonSatir = 'Sınav hariç toplam: ' + f2(s.bbp * KURAL.blok + s.diger) + ' · Sınavın katkısı: %25 · Sınav barajı: 49.50';
    }

    const aciklama = $('res-explainer');
    aciklama.replaceChildren();
    const b = el('strong', null, baslik);
    aciklama.append(b);
    satirlar.forEach((t) => aciklama.append(document.createElement('br'), t));
    aciklama.append(document.createElement('br'), el('strong', null, sonSatir));
    notlar.forEach((t) => {
        aciklama.append(document.createElement('br'), document.createElement('br'));
        aciklama.append(el('strong', null, 'Not: '), t);
    });
}

function sifirla() {
    donem.dersler.forEach((d, i) => {
        const inp = $(kutuId(i));
        if (inp && d.sabit === undefined) inp.value = '';
    });
    ['gelisim1', 'gelisim2', 'final-input'].forEach((id) => { $(id).value = ''; });
    $('result-area').classList.add('hidden');
    notlariSakla();
}

// ==========================================================
// Girilen notlar sadece bu cihazda, dönem başına saklanır
// ==========================================================
const DIGER_ALANLAR = ['mdu', 'pdo', 'gelisim1', 'gelisim2', 'final-input'];
const notKey = () => 'piri-notlar-d' + donem.no;

function notlariSakla() {
    const kayit = { bloklar: {} };
    donem.dersler.forEach((d, i) => {
        const inp = $(kutuId(i));
        if (d.sabit === undefined && inp && inp.value.trim() !== '') kayit.bloklar[d.ad] = inp.value.trim();
    });
    DIGER_ALANLAR.forEach((id) => {
        const v = $(id).value.trim();
        if (v !== '') kayit[id] = v;
    });
    try {
        const bos = Object.keys(kayit.bloklar).length === 0 && Object.keys(kayit).length === 1;
        if (bos) localStorage.removeItem(notKey());
        else localStorage.setItem(notKey(), JSON.stringify(kayit));
    } catch (e) {}
}

function notlariYukle() {
    let kayit = null;
    try { kayit = JSON.parse(localStorage.getItem(notKey()) || 'null'); } catch (e) {}
    // MDU ve PDÖ varsayılan 100, diğerleri boş
    $('mdu').value = '100';
    $('pdo').value = '100';
    ['gelisim1', 'gelisim2', 'final-input'].forEach((id) => { $(id).value = ''; });
    $('result-area').classList.add('hidden');
    if (!kayit || typeof kayit !== 'object') return;

    let blokVar = false;
    let hepsiGecerli = true;
    const gecerli = (s) => { const n = parseFloat(String(s).replace(',', '.')); return !isNaN(n) && n >= 0 && n <= 100; };
    const bloklar = kayit.bloklar && typeof kayit.bloklar === 'object' ? kayit.bloklar : {};
    donem.dersler.forEach((d, i) => {
        const v = bloklar[d.ad];
        if (d.sabit !== undefined || typeof v !== 'string') return;
        $(kutuId(i)).value = v;
        blokVar = true;
        if (!gecerli(v)) hepsiGecerli = false;
    });
    DIGER_ALANLAR.forEach((id) => {
        if (typeof kayit[id] !== 'string') return;
        $(id).value = kayit[id];
        if (!gecerli(kayit[id])) hepsiGecerli = false;
    });
    // Kayıtlı notlar geçerliyse sonucu da hemen göster
    if (blokVar && hepsiGecerli) hesapla();
}

function donemAc(no) {
    const d = DONEMLER.find((x) => x.no === no && x.hesaplayici) || DONEMLER[0];
    if (!d) return;
    donem = d;
    satirlariCiz();
    notlariYukle();
}

if ($('komite-list')) {
    DIGER_ALANLAR.forEach((id) => $(id).addEventListener('input', notlariSakla));
    $('hesapla-btn').addEventListener('click', hesapla);
    document.addEventListener('piri:donem', (e) => donemAc(e.detail));
    donemAc(window.PiriAyar ? window.PiriAyar.donem() : 1);
}
