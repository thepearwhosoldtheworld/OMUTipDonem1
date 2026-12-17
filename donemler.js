// Dönemlerin kaynakları: kaynaklar sayfası ve ana sayfa buradan beslenir.
// Yeni bir blok eklemek için ilgili dönemin "bloklar" listesine bir satır yazmanız yeterli.
// Linki henüz olmayan bir kaynakta link yerine null bırakın; sitede "Yakında" yazar.
// eklendi: '2027-01-08' gibi bir tarih yazarsanız o blokta 7 gün boyunca "Yeni" etiketi çıkar.
// sinavlar: ana sayfada sıradaki sınava kaç gün kaldığı gösterilir. Geçmiş tarihler kendiliğinden gizlenir.
window.PIRI_DONEMLER = [
  {
    no: 1,
    ad: 'Dönem 1',
    altBaslik: 'Ders kaynakları, çıkmış sorular ve not hesaplayıcı',
    hesaplayici: true,
    // ÖRNEK TARİHLER: gerçek sınav tarihleriyle değiştirip "ornek: true" kısmını silin
    sinavlar: [
      { ad: 'Beslenme Kurul Sınavı', tarih: '2027-01-08', ornek: true },
      { ad: 'Enerji Kurul Sınavı', tarih: '2027-02-26', ornek: true },
      { ad: 'Mikroçevrede Denge Kurul Sınavı', tarih: '2027-04-02', ornek: true },
      { ad: 'Üreme Kurul Sınavı', tarih: '2027-05-07', ornek: true },
      { ad: 'Destek ve Hareket Kurul Sınavı', tarih: '2027-06-11', ornek: true }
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
    // ÖRNEK: blok adları ve AKTS'ler yer tutucudur, gerçekleriyle değiştirilecek
    no: 2,
    ad: 'Dönem 2',
    ornek: true,
    altBaslik: 'Ders kaynakları ve çıkmış sorular',
    hesaplayici: false,
    sinavlar: [
      { ad: 'Örnek Blok: Dolaşım ve Solunum Sınavı', tarih: '2027-01-15', ornek: true }
    ],
    arsivler: [
      { baslik: 'Ana Google Drive', aciklama: 'Dönem 2 ortak ders arşivi', ikon: 'drive', link: null }
    ],
    bloklar: [
      { ad: 'Örnek Blok: Dolaşım ve Solunum', akts: 6, ara: 'kalp akciğer fizyoloji', drive: null, cikmis: null, eklendi: '2026-12-17' },
      { ad: 'Örnek Blok: Sinir Sistemi', akts: 7, ara: 'nöroanatomi beyin', drive: null, cikmis: null, eklendi: '2026-12-17' },
      { ad: 'Örnek Blok: Sindirim ve Metabolizma', akts: 6, ara: 'gastrointestinal karaciğer', drive: null, cikmis: null },
      { ad: 'Örnek Blok: Endokrin ve Üreme', akts: 5, ara: 'hormon', drive: null, cikmis: null }
    ]
  },
  {
    // ÖRNEK: blok adları ve AKTS'ler yer tutucudur, gerçekleriyle değiştirilecek
    no: 3,
    ad: 'Dönem 3',
    ornek: true,
    altBaslik: 'Ders kaynakları ve çıkmış sorular',
    hesaplayici: false,
    sinavlar: [
      { ad: 'Örnek Blok: Enfeksiyon Hastalıkları Sınavı', tarih: '2027-01-22', ornek: true }
    ],
    arsivler: [
      { baslik: 'Ana Google Drive', aciklama: 'Dönem 3 ortak ders arşivi', ikon: 'drive', link: null }
    ],
    bloklar: [
      { ad: 'Örnek Blok: Enfeksiyon Hastalıkları', akts: 7, ara: 'mikrobiyoloji farmakoloji', drive: null, cikmis: null },
      { ad: 'Örnek Blok: Neoplazi', akts: 6, ara: 'onkoloji patoloji', drive: null, cikmis: null },
      { ad: 'Örnek Blok: Kardiyovasküler Sistem', akts: 6, ara: 'kalp hastalıkları', drive: null, cikmis: null },
      { ad: 'Örnek Blok: Hematopoetik Sistem', akts: 5, ara: 'kan hematoloji', drive: null, cikmis: null }
    ]
  }
];
