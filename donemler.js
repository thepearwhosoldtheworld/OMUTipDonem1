// Dönem bilgileri: kaynaklar sayfası, ana sayfa ve not hesaplayıcı buradan beslenir.
//
// bloklar: Kaynaklar sayfasındaki Drive linkleri. Linki henüz olmayan kaynakta null bırakın; sitede "Yakında" yazar.
//   Liste boşsa ([]) o dönemin kaynaklar sayfasında "Yakında" görünür.
//   eklendi: '2027-01-08' gibi bir tarih yazarsanız o blokta 7 gün boyunca "Yeni" etiketi çıkar.
// dersler: Not hesaplayıcıdaki bloklar ve AKTS'leri (müfredat tablosu). sabit: not girilmez, bu değer kullanılır.
//   Sosyal seçmeli, İngilizce, Türk Dili ve İnkılap Tarihi ortalamaya katılmadığı için listede yok.
// gelisim: 'enYuksek' (son iki gelişim sınavından yüksek olan) ya da 'ortalama' (son ikisinin ortalaması).
// sinavlar: 2026-2027 akademik takviminden. tarih: başlangıç günü, bitis: birden çok gün sürüyorsa son günü.
//   blok: true olanlarda tarih, bloğun bitiş günüdür (blok sonu sınavı bloğun son günlerinde yapılır).
//   Geçmiş tarihler ana sayfada kendiliğinden gizlenir.
window.PIRI_DONEMLER = [
  {
    no: 1,
    ad: 'Dönem 1',
    altBaslik: 'Ders kaynakları, çıkmış sorular ve not hesaplayıcı',
    hesaplayici: true,
    gelisim: 'enYuksek',
    dersler: [
      { ad: 'Uyum Haftası', akts: 1, sabit: 100 },
      { ad: 'Hayatın Temeli', akts: 4 },
      { ad: 'Yaşam', akts: 5 },
      { ad: 'Seçmeli', akts: 3 },
      { ad: 'Beslenme', akts: 5 },
      { ad: 'Enerji', akts: 5 },
      { ad: 'MÇD', akts: 5 },
      { ad: 'Üreme', akts: 5 },
      { ad: 'Destek ve Hareket', akts: 9 }
    ],
    sinavlar: [
      { ad: 'Hayatın Temeli Blok Sonu Sınavı', tarih: '2026-10-30', blok: true },
      { ad: 'Yaşam Blok Sonu Sınavı', tarih: '2026-11-27', blok: true },
      { ad: 'Seçmeli Blok Sonu Sınavı', tarih: '2026-12-11', blok: true },
      { ad: 'Beslenme Blok Sonu Sınavı', tarih: '2027-01-08', blok: true },
      { ad: 'Enerji Blok Sonu Sınavı', tarih: '2027-02-05', blok: true },
      { ad: 'MÇD Blok Sonu Sınavı', tarih: '2027-03-12', blok: true },
      { ad: 'Üreme Blok Sonu Sınavı', tarih: '2027-04-09', blok: true },
      { ad: 'Destek ve Hareket Blok Sonu Sınavı', tarih: '2027-05-28', blok: true },
      { ad: 'Telafi ve NYKS Haftası', tarih: '2027-05-31', bitis: '2027-06-04' },
      { ad: 'Yıl Sonu Sınavı', tarih: '2027-06-17', bitis: '2027-06-18' },
      { ad: 'Bütünleme Sınavı', tarih: '2027-06-29', bitis: '2027-06-30' }
    ],
    arsivler: [
      { baslik: 'Ana Google Drive', aciklama: 'Dönem 1 ortak ders arşivi', ikon: 'drive', link: 'https://drive.google.com/drive/folders/1jaAFmyPYM9ubf--rq77Wt3O_IcuoYJis' },
      { baslik: 'Toplu Öğrenci Arşivi', aciklama: "Hind Kais, Mahmoud Abdah ve Gamal Ibrahim'e katkılarından dolayı çok teşekkür ederim.", ikon: 'users', link: 'https://drive.google.com/drive/folders/16l4rqYEyTyacCxwG1jAPCQIg7DimYcNX' }
    ],
    bloklar: [
      { ad: 'Hayatın Temeli', akts: 4, ara: 'kurul tıbbi biyoloji genetik biyokimya', drive: 'https://drive.google.com/drive/folders/1o6pY8p78IpskVlpf3EJpmpCfnajtCi8g', cikmis: 'https://drive.google.com/drive/folders/180MbadQBf-7m8i85EMmMBd1Z9gUPefOa' },
      { ad: 'Yaşam', akts: 5, ara: 'kurul histoloji hücre', drive: 'https://drive.google.com/drive/folders/1t-X1fiuaBNqS4kqzlt_xufNWQWdomals', cikmis: 'https://drive.google.com/drive/folders/1lqVciygOh7RDMy924_y9hoU6i7hgnVX2' },
      { ad: 'Beslenme', akts: 5, ara: 'kurul biyokimya sindirim', drive: 'https://drive.google.com/drive/folders/1LyR63WxvYUq-D46qLZGAmkOH1FVXkf8E', cikmis: 'https://drive.google.com/drive/folders/143o17xpcl-wjaT7n-9SVaSBTn48eES6D' },
      { ad: 'Enerji', akts: 5, ara: 'kurul metabolizma biyofizik', drive: 'https://drive.google.com/drive/folders/1m0VTJsSQN8pPdkwG9APxSZdlI3FkgIwR', cikmis: 'https://drive.google.com/drive/folders/1EYN-ejCpQ5E2GuRT8gIfr_edzCTQ6JA-' },
      { ad: 'Mikroçevrede Denge (MÇD)', akts: 5, ara: 'mçd kurul fizyoloji', drive: 'https://drive.google.com/drive/folders/1Zm8gVXfIF5WmHncQszZObN4z-OoezSzZ', cikmis: 'https://drive.google.com/drive/folders/1d3OdO1jjV-_xcUcHU8RCoboK9wv1CdT7' },
      { ad: 'Üreme', akts: 5, ara: 'kurul embriyoloji', drive: 'https://drive.google.com/drive/folders/1Ty4NfHJmciSNQgGDEa42jUPRTB9S8pF6', cikmis: 'https://drive.google.com/drive/folders/1sugGf7ghEDP3iBCxavnsG9kzWWOxZ78F' },
      { ad: 'Destek ve Hareket', akts: 9, ara: 'kurul anatomi kemik kas eklem', drive: 'https://drive.google.com/drive/folders/1cPvZNNRmslAW_b2_A3fZpOnB7teAD0gX', cikmis: 'https://drive.google.com/drive/folders/1jjl3BL2b6LhDKzZDm0eYkuH8hqrutJCS' }
    ]
  },
  {
    no: 2,
    ad: 'Dönem 2',
    altBaslik: 'Not hesaplayıcı ve sınav takvimi · Kaynaklar yakında',
    hesaplayici: true,
    gelisim: 'ortalama',
    dersler: [
      { ad: 'Büyüme, Gelişme ve Davranış', akts: 6 },
      { ad: 'Beyin ve Duyular', akts: 7 },
      { ad: 'Etik ve Tıbbi Araştırma Teknikleri', akts: 5 },
      { ad: 'Kan', akts: 5 },
      { ad: 'Zedelenme', akts: 3 },
      { ad: 'Seçmeli', akts: 4 },
      { ad: 'Savunma', akts: 7 },
      { ad: 'Biyolojik Etkenler', akts: 7 }
    ],
    sinavlar: [
      { ad: 'Büyüme, Gelişme ve Davranış Blok Sonu Sınavı', tarih: '2026-10-09', blok: true },
      { ad: 'Beyin ve Duyular Blok Sonu Sınavı', tarih: '2026-12-04', blok: true },
      { ad: 'Etik ve Tıbbi Araştırma Teknikleri Blok Sonu Sınavı', tarih: '2027-01-01', blok: true },
      { ad: 'Kan Blok Sonu Sınavı', tarih: '2027-01-22', blok: true },
      { ad: 'Zedelenme Blok Sonu Sınavı', tarih: '2027-02-26', blok: true },
      { ad: 'Seçmeli Blok Sonu Sınavı', tarih: '2027-03-19', blok: true },
      { ad: 'Savunma Blok Sonu Sınavı', tarih: '2027-04-09', blok: true },
      { ad: 'Biyolojik Etkenler Blok Sonu Sınavı', tarih: '2027-05-07', blok: true },
      { ad: 'Telafi ve NYKS Haftası', tarih: '2027-05-10', bitis: '2027-05-14' },
      { ad: 'Yıl Sonu Sınavı', tarih: '2027-06-10', bitis: '2027-06-13' },
      { ad: 'Bütünleme Sınavı', tarih: '2027-06-26', bitis: '2027-06-30' }
    ],
    // Kaynaklar eklenince arsivler ve bloklar Dönem 1'deki gibi doldurulacak
    arsivler: [],
    bloklar: []
  },
  {
    no: 3,
    ad: 'Dönem 3',
    altBaslik: 'Not hesaplayıcı ve sınav takvimi · Kaynaklar yakında',
    hesaplayici: true,
    gelisim: 'ortalama',
    dersler: [
      { ad: 'Tıpta Profesyonellik', akts: 2 },
      { ad: 'Gebelik ve Doğum', akts: 5 },
      { ad: 'Tümörler', akts: 5 },
      { ad: 'Solunum ve Dolaşım', akts: 6 },
      { ad: 'Travma', akts: 5 },
      { ad: 'Enfeksiyon', akts: 5 },
      { ad: 'Endokrin Sistem', akts: 5 },
      { ad: 'Seçmeli', akts: 4 },
      { ad: 'Sindirim Sistemi', akts: 5 },
      { ad: 'Nöro-Psikiyatriye Giriş', akts: 5 },
      { ad: 'Yaşlanma', akts: 5 }
    ],
    sinavlar: [
      { ad: 'Tıpta Profesyonellik Blok Sonu Sınavı', tarih: '2026-09-18', blok: true },
      { ad: 'Gebelik ve Doğum Blok Sonu Sınavı', tarih: '2026-10-09', blok: true },
      { ad: 'Tümörler Blok Sonu Sınavı', tarih: '2026-10-30', blok: true },
      { ad: 'Solunum ve Dolaşım Blok Sonu Sınavı', tarih: '2026-11-27', blok: true },
      { ad: 'Travma Blok Sonu Sınavı', tarih: '2026-12-18', blok: true },
      { ad: 'Enfeksiyon Blok Sonu Sınavı', tarih: '2027-01-15', blok: true },
      { ad: 'Endokrin Blok Sonu Sınavı', tarih: '2027-02-26', blok: true },
      { ad: 'Seçmeli Blok Sonu Sınavı', tarih: '2027-03-19', blok: true },
      { ad: 'Sindirim Sistemi Blok Sonu Sınavı', tarih: '2027-04-09', blok: true },
      { ad: 'Nöro-Psikiyatriye Giriş Blok Sonu Sınavı', tarih: '2027-04-30', blok: true },
      { ad: 'Yaşlanma Blok Sonu Sınavı', tarih: '2027-05-21', blok: true },
      { ad: 'Telafi ve NYKS Haftası', tarih: '2027-05-24', bitis: '2027-05-28' },
      { ad: 'Yıl Sonu Sınavı', tarih: '2027-06-10', bitis: '2027-06-11' },
      { ad: 'Bütünleme Sınavı', tarih: '2027-06-22', bitis: '2027-06-23' }
    ],
    arsivler: [],
    bloklar: []
  }
];
