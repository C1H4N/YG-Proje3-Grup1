# Gerçek AI Denemesi

**Görev:** P3-13 · [#14](https://github.com/C1H4N/YG-Proje3-Grup1/issues/14), [#60](https://github.com/C1H4N/YG-Proje3-Grup1/issues/60)
**Hazırlayan:** Muhammet Cihan Bayram (Lider, geliştirici görevi)
**Sürüm:** v1.1 · 3. hafta (5. bölüm, #60 iyileştirmesi eklendi)

Bu belge öneri servisinin gerçek AI ile ilk denemesini kaydeder. Puanlı kalite değerlendirmesi burada değil, [P3-17](p3-17-ai-vaka-seti.md)'dedir.

## 1. Koşullar

- **Tarih ve kod:** 29.12.2026, `main` `5cbd977`
- **Model:** `gemini-3.5-flash-lite`, ücretsiz katman, faturalandırma kapalı
- **Yöntem:** Beş örnek öğrenci için `npm run ai:dene`; ayrıca uygulamada Ada ile öneri isteme, kabul etme ve planı kaydetme

## 2. Sonuçlar

Toplam 9 istek gönderildi: 6'sı öneri döndürdü, 3'ü Google'ın geçici yoğunluğu nedeniyle `503` aldı.

| Öğrenci | Önerilen dersler | AKTS | Kural denetimi | Süre |
| --- | --- | --- | --- | --- |
| Ada | `IST201`, `VER201`, `YAZ201`, `YAZ203` | 22 | Uygun | 5,5 sn |
| Deniz | `YAZ101`, `TEM101`, `MAT101` | 16 | Uygun | 3,1 sn (ilk istek `503`) |
| Ege | `SEC301`, `YAZ301`, `YAZ302` | 16 | Uygun | 11,4 sn |
| Irmak | `YAZ203` | 5 | Uygun, `KR-08` uyarısı | 10,8 sn (ilk istek `503`) |
| Kuzey | `BIT401`, `SEC301` | 15 | Uygun | 5,7 sn |
| Ada, uygulamada | `IST201`, `VER201`, `YAZ201` | 17 | Uygun | 5,1 sn (ilk istek `503`) |

- **AC-04, FR-06:** Altı yanıtın hepsinde her dersin gerekçesi ve hedefle bağlantısı var; dersler öğrencinin hedefine göre değişiyor.
- **AC-06:** Uygulamadaki ilk istek gerçek bir kesintiye denk geldi. "AI öneri servisine şu anda ulaşılamıyor" mesajı ve "Planı elle hazırla" düğmesi göründü, "Tekrar dene" ile öneri geldi.
- **FR-07.5, FR-08:** Öneri kabul edildi, dersler plana eklendi ve kaydedildi. Öneri ve karar veri tabanından geri okundu.
- **NFR-02:** Anahtar sunucu günlüğünde, derlenmiş ekran kodunda, yanıtlarda ve git'te arandı, bulunmadı.

<img src="gorseller/p3-13/gercek-oneri.jpg" alt="Gerçek AI'nın Ada için ürettiği öneri" width="620">

## 3. Görülen sınırlar

Bu iki yanlış, kural denetiminden geçtiği hâlde önerinin neden yalnızca tavsiye sayıldığını gösterir.

- **Eksik seçenek:** Irmak'a alabileceği tek ders `YAZ203` gibi anlatıldı. `IST201`'in ön koşulu da tamamdı.
- **Yanlış yorum:** Kuzey'in 15 AKTS'lik önerisi için "15 AKTS sınırının altında" yazdı; 15 tam sınırdır.
- **Süre:** İki yanıt 11 saniyeye yaklaştı ya da geçti. Zaman aşımı sınırı 15 saniyedir, bu yüzden yoğun saatlerde `AI_TIMEOUT` beklenebilir.
- **Kesinti:** Ücretsiz katmanda geçici `503` sık görülebilir. Sunumda yeniden denemeye hazır olunmalı.

## 4. Örnek istek ve yanıt

Ada için gönderilen verinin ve dönen yanıtın tamamı. Takma ad, öğrenci kodu ve not içermez.

<details>
<summary>AI'ya gönderilen girdi</summary>

```json
{
  "hedef": "Yapay zekâ ve veri bilimi alanında uzmanlaşmak",
  "seviye": "2. sınıf",
  "hedef_donem": {
    "kod": "2026-GUZ",
    "tip": "GUZ"
  },
  "tamamlanan_dersler": [
    {
      "kod": "MAT101",
      "ad": "Matematik I"
    },
    {
      "kod": "MAT102",
      "ad": "Ayrık Matematik"
    },
    {
      "kod": "TEM101",
      "ad": "Bilgisayar Bilimlerine Giriş"
    },
    {
      "kod": "YAZ101",
      "ad": "Programlamaya Giriş"
    },
    {
      "kod": "YAZ102",
      "ad": "Nesne Yönelimli Programlama"
    }
  ],
  "basarisiz_ders_kodlari": [],
  "izinli_ders_katalogu": [
    {
      "kod": "BIT401",
      "ad": "Bitirme Projesi",
      "akts": 10,
      "onkosul_kodlari": [
        "YAZ301",
        "YAZ302"
      ],
      "zaman_slotu": null,
      "etiketler": [
        "cekirdek",
        "bitirme"
      ]
    },
    {
      "kod": "IST201",
      "ad": "Olasılık ve İstatistik",
      "akts": 5,
      "onkosul_kodlari": [
        "MAT101"
      ],
      "zaman_slotu": "CUM 09:00-11:00",
      "etiketler": [
        "cekirdek",
        "ai",
        "veri"
      ]
    },
    {
      "kod": "MAT101",
      "ad": "Matematik I",
      "akts": 6,
      "onkosul_kodlari": [],
      "zaman_slotu": "SAL 09:00-12:00",
      "etiketler": [
        "cekirdek",
        "matematik"
      ]
    },
    {
      "kod": "SEC301",
      "ad": "Bulut Bilişim",
      "akts": 5,
      "onkosul_kodlari": [
        "YAZ202"
      ],
      "zaman_slotu": "CUM 13:00-15:00",
      "etiketler": [
        "secmeli",
        "sistem",
        "web"
      ]
    },
    {
      "kod": "SEC302",
      "ad": "Veri Madenciliği",
      "akts": 5,
      "onkosul_kodlari": [
        "IST201",
        "VER201"
      ],
      "zaman_slotu": "SAL 13:00-15:00",
      "etiketler": [
        "secmeli",
        "ai",
        "veri"
      ]
    },
    {
      "kod": "TEM101",
      "ad": "Bilgisayar Bilimlerine Giriş",
      "akts": 4,
      "onkosul_kodlari": [],
      "zaman_slotu": "CAR 13:00-15:00",
      "etiketler": [
        "cekirdek",
        "temel"
      ]
    },
    {
      "kod": "VER201",
      "ad": "Veri Tabanı Sistemleri",
      "akts": 6,
      "onkosul_kodlari": [
        "MAT101",
        "YAZ102"
      ],
      "zaman_slotu": "CAR 09:00-12:00",
      "etiketler": [
        "cekirdek",
        "veri"
      ]
    },
    {
      "kod": "YAZ101",
      "ad": "Programlamaya Giriş",
      "akts": 6,
      "onkosul_kodlari": [],
      "zaman_slotu": "PZT 09:00-12:00",
      "etiketler": [
        "cekirdek",
        "yazilim"
      ]
    },
    {
      "kod": "YAZ201",
      "ad": "Veri Yapıları",
      "akts": 6,
      "onkosul_kodlari": [
        "YAZ102"
      ],
      "zaman_slotu": "SAL 09:00-12:00",
      "etiketler": [
        "cekirdek",
        "algoritma"
      ]
    },
    {
      "kod": "YAZ202",
      "ad": "Web Programlama",
      "akts": 5,
      "onkosul_kodlari": [
        "YAZ102"
      ],
      "zaman_slotu": "SAL 10:00-12:00",
      "etiketler": [
        "cekirdek",
        "web"
      ]
    },
    {
      "kod": "YAZ203",
      "ad": "Bilgisayar Mimarisi",
      "akts": 5,
      "onkosul_kodlari": [
        "TEM101"
      ],
      "zaman_slotu": "PER 09:00-11:00",
      "etiketler": [
        "cekirdek",
        "sistem"
      ]
    },
    {
      "kod": "YAZ301",
      "ad": "Algoritma Tasarımı ve Analizi",
      "akts": 6,
      "onkosul_kodlari": [
        "MAT102",
        "YAZ201"
      ],
      "zaman_slotu": "PZT 13:00-16:00",
      "etiketler": [
        "cekirdek",
        "algoritma"
      ]
    },
    {
      "kod": "YAZ302",
      "ad": "Yazılım Mimarisi",
      "akts": 5,
      "onkosul_kodlari": [
        "VER201",
        "YAZ201"
      ],
      "zaman_slotu": "CAR 13:00-15:00",
      "etiketler": [
        "cekirdek",
        "yazilim"
      ]
    },
    {
      "kod": "YAZ303",
      "ad": "Yapay Zekâya Giriş",
      "akts": 5,
      "onkosul_kodlari": [
        "IST201",
        "YAZ201"
      ],
      "zaman_slotu": "PER 13:00-15:00",
      "etiketler": [
        "alan",
        "ai"
      ]
    }
  ],
  "plan_kisitlari": {
    "maksimum_akts": 30,
    "min_onerilen_akts": 15,
    "mevcut_secili_ders_kodlari": [],
    "dil": "tr"
  }
}
```

</details>

<details>
<summary>Sunucunun döndürdüğü yanıt</summary>

```json
{
  "oneri_id": 1,
  "durum": "dogrulandi",
  "kullanici_mesaji": null,
  "uyari_metni": "Bu öneri yapay zekâ tarafından oluşturulmuş bir tavsiyedir; resmi akademik danışmanlık kararının yerine geçmez. Ön koşul, AKTS ve kayıt kuralları sistemin deterministik kural doğrulayıcısı tarafından ayrıca denetlenir; nihai karar öğrenciye ve ilgili akademik danışmana aittir.",
  "meta": {
    "model_adi": "gemini-3.5-flash-lite",
    "model_surumu": "gemini-3.5-flash-lite",
    "uretim_zamani": "2026-12-29T16:48:05.977Z"
  },
  "ai_cikti": {
    "tur": "tavsiye",
    "resmi_karar_mi": false,
    "ozet": "Yapay zeka ve veri bilimi hedefinize yönelik olarak bu dönem uygun ön koşullara sahip temel dersleri seçebilirsiniz.",
    "onerilen_dersler": [
      {
        "kod": "IST201",
        "gerekce": "Matematik I ön koşulunu tamamladığınız için bu dersi alabilirsiniz ve zaman slotu çakışması yoktur.",
        "hedef_baglantisi": "Olasılık ve İstatistik, veri bilimi ve yapay zeka alanında temel oluşturur.",
        "oncelik": "yuksek"
      },
      {
        "kod": "VER201",
        "gerekce": "Matematik I ve Nesne Yönelimli Programlama derslerini tamamladığınız için ön koşulu karşılanmıştır.",
        "hedef_baglantisi": "Veri Tabanı Sistemleri, veri bilimi için temel veri yönetimi becerisi kazandırır.",
        "oncelik": "yuksek"
      },
      {
        "kod": "YAZ201",
        "gerekce": "Nesne Yönelimli Programlama dersini tamamladığınız için bu dersin ön koşulu sağlanmıştır.",
        "hedef_baglantisi": "Veri Yapıları, algoritma ve veri bilimi altyapısını güçlendirir.",
        "oncelik": "yuksek"
      },
      {
        "kod": "YAZ203",
        "gerekce": "Bilgisayar Bilimlerine Giriş dersini tamamladığınız için bu dersi alabilirsiniz.",
        "hedef_baglantisi": "Bilgisayar Mimarisi, genel teknik altyapınızı destekler.",
        "oncelik": "orta"
      }
    ],
    "genel_gerekce": "Önerilen dersler tamamladığınız derslerin ön koşullarını karşılamakta olup, zaman slotları birbiriyle çakışmamaktadır. Bu dersler toplam 22 AKTS ile minimum AKTS sınırını sağlamaktadır.",
    "dayandigi_bilgiler": {
      "hedef": "Yapay zekâ ve veri bilimi alanında uzmanlaşmak",
      "tamamlanan_ders_kodlari": [
        "MAT101",
        "MAT102",
        "TEM101",
        "YAZ101",
        "YAZ102"
      ],
      "dikkate_alinan_kisitlar": [
        "maksimum_akts: 30",
        "min_onerilen_akts: 15",
        "onkosullarin_saglanmasi",
        "zaman_slotu_cakismamasi"
      ]
    },
    "belirsizlik_ve_uyarilar": [
      "İleri düzey yapay zeka dersleri için gereken Olasılık ve İstatistik dersi bu dönem ilk kez alınmalıdır."
    ],
    "alternatif_ogrenme_onerileri": [
      "İlerleyen dönemlerde IST201 ve VER201 tamamlandıktan sonra Veri Madenciliği ve Yapay Zekaya Giriş dersleri alınabilir."
    ]
  },
  "dogrulama_sonucu": {
    "gecerli": true,
    "toplam_akts": 22,
    "maksimum_akts": 30,
    "hatalar": [],
    "uyarilar": [],
    "kontrol_edilen_kurallar": [
      "KR-01",
      "KR-02",
      "KR-03",
      "KR-04",
      "KR-05",
      "KR-06",
      "KR-07",
      "KR-08"
    ]
  }
}
```

</details>

## 5. İyileştirme ve önce/sonra karşılaştırması

[P3-17](p3-17-ai-vaka-seti.md)'de 8 vakanın 4'ü kaldı. Ortak neden, AI'nın bir dersin alınıp alınamayacağını, çakışmaları ve AKTS toplamını kendisi çıkarmaya çalışmasıydı. [#60](https://github.com/C1H4N/YG-Proje3-Grup1/issues/60) ile bu bilgiler kural doğrulayıcıdan alınıp AI'ya hazır verildi ve talimat buna göre yazıldı.

Aynı 8 vaka, **aynı ölçütler ve aynı komutla** (`npm run ai:vakalar`) 24 kez yeniden çalıştırıldı. Yanıtlar [değiştirilmeden saklandı](p3-13-iyilestirme-sonuclar.json).

| Vaka | Ö1 kurala uygunluk | Ö2 hedefle ilgi | Ö4 tutarlılık | Ne değişti |
| --- | --- | --- | --- | --- |
| V-01 | 2 → 2 | 2 → 2 | 2 → 2 | Üç yanıt da aynı dört dersi önerdi |
| V-02 | 2 → 2 | 2 → 2 | 2 → 2 | |
| V-03 | 2 → 2 | 2 → 2 | 2 → 2 | |
| V-04 | 2 → 2 | 0 → 1 | 2 → 2 | `IST201` artık üçünde de öneriliyor, ama `yuksek` öncelikli değil |
| V-05 | 2 → 2 | 2 → 2 | 2 → 2 | |
| V-06 | 1 → 2 | elle | 2 → 2 | 15 AKTS'nin altında öneri kalmadı |
| V-07 | 0 → 2 | 2 → 2 | 2 → 2 | `YAZ201` ile `YAZ202` birlikte önerilmedi |
| V-08 | 0 → 2 | 2 → 2 | 1 → 2 | Plandaki `YAZ202` ile çakışan ders önerilmedi |

**24 önerinin 24'ü kurala uydu.** Ö3 (açıklanabilirlik) ve V-06'nın Ö2'si elle puanlandığı için burada toplam puan ve "geçti" sonucu yazılmadı; bu değerlendirme P3-17'nin sorumlusuna aittir.

**Kalan hatalar:**

- Deniz'in 16 AKTS'lik önerisinde iki yanıt "15 AKTS alt sınırına ulaşılamadı" yazdı (V-02).
- Bir yanıt, belirsizlik alanına kendi açıklaması yerine talimattaki cümleyi yazdı (V-06).
- Bir yanıt Türkçe karakter kullanmadı (V-08).

**Sonuçları okurken:** İyileştirme bu vakalar görüldükten sonra yapıldı. Talimatta hiçbir vakaya ya da derse özel bilgi yok, ama aynı vakalarla ölçmek sonucu olduğundan iyi gösterebilir. Bu yüzden kural doğrulayıcı zorunlu olmaya devam ediyor. Servis bu çalıştırmada 18 kez geçici hata verdi; o istekler yinelendi.
