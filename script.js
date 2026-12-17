// OMÜ Tıp Dönem 1 - Kurul ve AKTS Dağılımı
// Toplam: 1 + 4 + 5 + 3 + 5 + 5 + 5 + 5 + 9 = 42 AKTS
const kurullar = [
    { id: 'k_uyum', akts: 1, defaultVal: 100 }, // Uyum Haftası (Sabit 100)
    { id: 'k1', akts: 4 },                      // 1. Blok: Hayatın Temeli
    { id: 'k2', akts: 5 },                      // 2. Blok: Yaşam
    { id: 'k3', akts: 3 },                      // 3. Blok: Seçmeli Kurul
    { id: 'k4', akts: 5 },                      // 4. Blok: Beslenme
    { id: 'k5', akts: 5 },                      // 5. Blok: Enerji
    { id: 'k6', akts: 5 },                      // 6. Blok: Mikroçevrede Denge (MÇD)
    { id: 'k7', akts: 5 },                      // 7. Blok: Üreme
    { id: 'k8', akts: 9 }                       // 8. Blok: Destek ve Hareket
];

// Bir input kutusundaki notu okur.
// Boşsa null, 0-100 dışında ya da sayı değilse NaN döner.
function notOku(id) {
    const inputElem = document.getElementById(id);
    if (!inputElem || inputElem.value.trim() === '') return null;
    const val = parseFloat(inputElem.value);
    if (isNaN(val) || val < 0 || val > 100) return NaN;
    return val;
}

const alanAdlari = {
    k1: '1. Blok', k2: '2. Blok', k3: '3. Blok', k4: '4. Blok',
    k5: '5. Blok', k6: '6. Blok', k7: '7. Blok', k8: '8. Blok',
    mdu: 'MDÜ', pdo: 'PDÖ', 'final-input': 'Final'
};

function hesapla() {
    let agirlikliToplam = 0;
    let girilenAktsToplami = 0;
    let girilenKurulSayisi = 0;
    const hataliAlanlar = [];

    // 1. Kurul notlarını topla
    for (let k of kurullar) {
        let val = notOku(k.id);

        // Uyum haftası için değer boşsa varsayılan 100 al
        if (k.defaultVal !== undefined && (val === null || isNaN(val))) {
            val = k.defaultVal;
        }

        if (val === null) continue;
        if (isNaN(val)) {
            hataliAlanlar.push(alanAdlari[k.id] || k.id);
            continue;
        }

        agirlikliToplam += val * k.akts;
        girilenAktsToplami += k.akts;
        if (k.id !== 'k_uyum') girilenKurulSayisi++;
    }

    // MDÜ ve PDÖ (Boş bırakılırsa 100 varsayılır)
    let mdu = notOku('mdu');
    let pdo = notOku('pdo');
    // Opsiyonel Final Notu Kutusu
    const girilenFinal = notOku('final-input');

    if (Number.isNaN(mdu)) hataliAlanlar.push(alanAdlari.mdu);
    if (Number.isNaN(pdo)) hataliAlanlar.push(alanAdlari.pdo);
    if (Number.isNaN(girilenFinal)) hataliAlanlar.push(alanAdlari['final-input']);

    if (hataliAlanlar.length > 0) {
        alert("Notlar 0 ile 100 arasında olmalıdır. Lütfen şu alanları kontrol edin: " + hataliAlanlar.join(', '));
        return;
    }

    if (girilenKurulSayisi === 0) {
        alert("Lütfen en az bir kurul sınav notu giriniz.");
        return;
    }

    if (mdu === null) mdu = 100;
    if (pdo === null) pdo = 100;

    // Blok Ortalaması
    const blokOrtalamasi = agirlikliToplam / girilenAktsToplami;
    const eksikKurulSayisi = kurullar.length - 1 - girilenKurulSayisi;
    const eksikUyarisi = eksikKurulSayisi > 0
        ? `<br><br><strong>Not:</strong> ${eksikKurulSayisi} blok notu girilmedi. Sonuç sadece girilen bloklara göre hesaplanmış bir tahmindir.`
        : '';

    // Arayüz Elementleri
    const resultBox = document.getElementById('result-area');
    const statusBanner = document.getElementById('status-banner');
    const blokOrtVal = document.getElementById('res-blok-ort');
    const gerekenFinalVal = document.getElementById('res-gereken-final');
    const yilSonuVal = document.getElementById('res-yil-sonu');
    const descExplainer = document.getElementById('res-explainer');

    if (resultBox) resultBox.classList.remove('hidden');
    if (blokOrtVal) blokOrtVal.innerText = blokOrtalamasi.toFixed(2);

    // ==========================================================
    // 1. DURUM: BLOK ORTALAMASI >= 80.00 (FİNALSİZ GEÇME / MUAFİYET)
    // Formül: [(Blok * 0.75) + (MDÜ * 0.10) + (PDÖ * 0.10)] * (100 / 95)
    // ==========================================================
    if (blokOrtalamasi >= 80.00) {
        const hamToplam = (blokOrtalamasi * 0.75) + (mdu * 0.10) + (pdo * 0.10);
        const muafiyetNotu = hamToplam * (100 / 95);

        statusBanner.className = 'status-banner banner-success';
        statusBanner.innerHTML = `
            <i class="fa-solid fa-circle-check text-green" style="font-size: 24px;"></i>
            <div>
                <h3 class="text-green">Tebrikler, Finalden Muafsınız!</h3>
                <p>Blok ortalamanız 80.00 üzerinde olduğu için finale girmeden doğrudan geçtiniz.</p>
            </div>
        `;

        gerekenFinalVal.innerText = "Muaf";
        gerekenFinalVal.className = "metric-value text-green";

        yilSonuVal.innerText = muafiyetNotu.toFixed(2);
        yilSonuVal.className = "metric-value text-green";

        descExplainer.innerHTML = `
            <strong>Finalsiz Geçme (Muafiyet) Hesabı:</strong><br>
            • Blok Katkısı (%75): <strong>${(blokOrtalamasi * 0.75).toFixed(2)}</strong><br>
            • MDÜ Katkısı (%10 - Not: ${mdu}): <strong>${(mdu * 0.10).toFixed(2)}</strong><br>
            • PDÖ Katkısı (%10 - Not: ${pdo}): <strong>${(pdo * 0.10).toFixed(2)}</strong><br>
            • Normalizasyon Çarpanı: <strong>100 / 95</strong><br>
            <strong>Yıl Sonu Başarı Notunuz:</strong> [${hamToplam.toFixed(2)}] × (100/95) = <strong>${muafiyetNotu.toFixed(2)}</strong>${eksikUyarisi}
        `;
        return;
    }

    // ==========================================================
    // 2. DURUM: BLOK ORTALAMASI < 80.00 (FİNALE GİRENLER)
    // Formül: [(Blok * 0.50) + (Final * 0.25) + (MDÜ * 0.10) + (PDÖ * 0.10)] * (100 / 95)
    // ==========================================================
    const tabanBilesenler = (blokOrtalamasi * 0.50) + (mdu * 0.10) + (pdo * 0.10);

    // SENARYO A: Kullanıcı Final Sınav Notunu Girdiyse
    if (girilenFinal !== null) {
        const hamYilSonu = tabanBilesenler + (girilenFinal * 0.25);
        const gercekYilSonu = hamYilSonu * (100 / 95);

        const barajGecti = girilenFinal >= 49.50;
        const ortalamaGecti = gercekYilSonu >= 69.50;

        if (barajGecti && ortalamaGecti) {
            statusBanner.className = 'status-banner banner-success';
            statusBanner.innerHTML = `
                <i class="fa-solid fa-circle-check text-green" style="font-size: 24px;"></i>
                <div>
                    <h3 class="text-green">Tebrikler, Sınıfı Geçtiniz!</h3>
                    <p>Girilen final notuyla 49.50 final barajını ve 69.50 yıl sonu barajını geçtiniz.</p>
                </div>
            `;
            gerekenFinalVal.innerText = girilenFinal.toFixed(1);
            gerekenFinalVal.className = "metric-value text-green";
            yilSonuVal.innerText = gercekYilSonu.toFixed(2);
            yilSonuVal.className = "metric-value text-green";
        } else {
            statusBanner.className = 'status-banner banner-danger';
            let hataSebebi = !barajGecti ? "Final notunuz 49.50 barajının altında kaldı." : "Yıl sonu ortalamanız 69.50 barajının altında kaldı.";
            statusBanner.innerHTML = `
                <i class="fa-solid fa-triangle-exclamation text-red" style="font-size: 24px;"></i>
                <div>
                    <h3 class="text-red">Bütünlemeye Kaldınız</h3>
                    <p>${hataSebebi}</p>
                </div>
            `;
            gerekenFinalVal.innerText = girilenFinal.toFixed(1);
            gerekenFinalVal.className = "metric-value text-red";
            yilSonuVal.innerText = gercekYilSonu.toFixed(2);
            yilSonuVal.className = "metric-value text-red";
        }

        descExplainer.innerHTML = `
            <strong>Hesaplanan Yıl Sonu Notu Dökümü:</strong><br>
            • Blok Katkısı (%50): <strong>${(blokOrtalamasi * 0.50).toFixed(2)}</strong><br>
            • Final Katkısı (%25 - Not: ${girilenFinal}): <strong>${(girilenFinal * 0.25).toFixed(2)}</strong><br>
            • MDÜ Katkısı (%10 - Not: ${mdu}): <strong>${(mdu * 0.10).toFixed(2)}</strong><br>
            • PDÖ Katkısı (%10 - Not: ${pdo}): <strong>${(pdo * 0.10).toFixed(2)}</strong><br>
            <strong>Yıl Sonu Notunuz:</strong> [${hamYilSonu.toFixed(2)}] × (100/95) = <strong>${gercekYilSonu.toFixed(2)}</strong>${eksikUyarisi}
        `;
        return;
    }

    // SENARYO B: Final Notu Boş Bırakıldıysa (Gereken Final Hesabı)
    const gerekenHamToplam = 69.50 * 0.95; // 66.025
    const gerekenFinalHam = (gerekenHamToplam - tabanBilesenler) / 0.25;
    let gerekenFinal = Math.max(49.50, gerekenFinalHam);

    if (gerekenFinal > 100) {
        statusBanner.className = 'status-banner banner-danger';
        statusBanner.innerHTML = `
            <i class="fa-solid fa-triangle-exclamation text-red" style="font-size: 24px;"></i>
            <div>
                <h3 class="text-red">Bütünleme İhtimali Yüksek</h3>
                <p>Mevcut blok ortalaması ile finalde 100 alınsa dahi 69.50 barajına ulaşılamıyor.</p>
            </div>
        `;
        gerekenFinalVal.innerText = "> 100";
        gerekenFinalVal.className = "metric-value text-red";
        yilSonuVal.innerText = "--";
        yilSonuVal.className = "metric-value text-red";
    } else {
        statusBanner.className = 'status-banner banner-info';
        statusBanner.innerHTML = `
            <i class="fa-solid fa-circle-info text-blue" style="font-size: 24px;"></i>
            <div>
                <h3 class="text-blue">Final Sınavına Girmeniz Gerekiyor</h3>
                <p>Blok ortalamanız 80.00 altında olduğu için muafiyet kazanamadınız.</p>
            </div>
        `;
        gerekenFinalVal.innerText = gerekenFinal.toFixed(1);
        gerekenFinalVal.className = "metric-value text-blue";

        const tahminiHam = tabanBilesenler + (gerekenFinal * 0.25);
        const tahminiYilSonu = tahminiHam * (100 / 95);
        yilSonuVal.innerText = tahminiYilSonu.toFixed(2);
        yilSonuVal.className = "metric-value text-blue";
    }

    descExplainer.innerHTML = `
        <strong>Final ile Geçme Hesabı:</strong><br>
        Formül: [(Blok × 0.50) + (Final × 0.25) + (MDÜ × 0.10) + (PDÖ × 0.10)] × (100/95) ≥ 69.50<br>
        • Final barajı en az <strong>49.50</strong> puandır.<br>
        • Final notunuz açıklandığında yukarıdaki kutucuğa yazarak kesinleşen ortalamanızı görebilirsiniz.${eksikUyarisi}
    `;
}

function sifirla() {
    kurullar.forEach(k => {
        const inp = document.getElementById(k.id);
        if (inp && k.id !== 'k_uyum') {
            inp.value = '';
        }
    });
    const finalInp = document.getElementById('final-input');
    if (finalInp) finalInp.value = '';
    const resultBox = document.getElementById('result-area');
    if (resultBox) resultBox.classList.add('hidden');
    notlariSakla();
}

// ==========================================================
// Girilen notlar sadece bu cihazda saklanır; sayfa yeniden açılınca geri gelir
// ==========================================================
const NOT_KEY = 'piri-notlar-d1';
const saklananAlanlar = kurullar.filter(k => k.id !== 'k_uyum').map(k => k.id).concat(['mdu', 'pdo', 'final-input']);

function notlariSakla() {
    const notlar = {};
    saklananAlanlar.forEach(id => {
        const el = document.getElementById(id);
        if (el && el.value.trim() !== '') notlar[id] = el.value.trim();
    });
    try {
        if (Object.keys(notlar).length) localStorage.setItem(NOT_KEY, JSON.stringify(notlar));
        else localStorage.removeItem(NOT_KEY);
    } catch (e) {}
}

function notlariYukle() {
    let notlar = null;
    try { notlar = JSON.parse(localStorage.getItem(NOT_KEY) || 'null'); } catch (e) {}
    if (!notlar || typeof notlar !== 'object') return;
    let blokVar = false;
    let hepsiGecerli = true;
    saklananAlanlar.forEach(id => {
        const el = document.getElementById(id);
        if (!el || typeof notlar[id] !== 'string') return;
        el.value = notlar[id];
        const n = parseFloat(notlar[id]);
        if (isNaN(n) || n < 0 || n > 100) hepsiGecerli = false;
        if (/^k\d$/.test(id)) blokVar = true;
    });
    // Kayıtlı notlar geçerliyse sonucu da hemen göster
    if (blokVar && hepsiGecerli) hesapla();
}

saklananAlanlar.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', notlariSakla);
});
notlariYukle();
