# Wireframe ve Ekran Akışı

**Görev:** P3-06 · [#7](https://github.com/C1H4N/YG-Proje3-Grup1/issues/7)
**Hazırlayan:** Selin Özbay (Dokümantasyon / Sunum)
**Sürüm:** v1.1 · 1. hafta (dönem planına haftalık pano eklendi)

Bu belge uygulamanın ekranlarını, ekranlar arası geçişleri ve uyarıların yerini gösterir. Ekranlar #10, #15 ve #16'da buna göre kodlanır. Senaryolar [P3-01](p3-01-paydaslar-ve-senaryolar.md)'den, örnek dersler ve kurallar [P3-03](p3-03-akademik-kurallar.md)'ten, AI metinleri [P3-11](p3-11-ai-tasarimi.md)'den alındı. Bütün kişiler hayalidir.

Görseller yalnızca yerleşimi anlatır, bu yüzden gri tonlarla çizildi. Renk, yazı tipi ve boşluklar proje kökündeki [DESIGN.md](../DESIGN.md) dosyasındadır.

**Kaynak:** [wireframe.html](gorseller/wireframe/wireframe.html). Dosya indirilip tarayıcıda açılır. Pencere 760 pikselden darsa mobil yerleşim görünür. Görseller 1280×720 ve 390×844 boyutlarında, sayfanın tamamı alınarak kaydedildi.

## 1. Ekran listesi

| Kod | Ekran | Ne için | İlgili gereksinim |
| --- | --- | --- | --- |
| E1 | [Demo kullanıcı seçimi](#e1) | Öğrenci ya da danışman olarak başlamak. Giriş ve parola yok (KK-03) | FR-01, FR-10 |
| E2 | [Öğrenci panosu](#e2) | Tamamlanan AKTS, plan durumu, hedef ve son öneri tek bakışta | FR-01, FR-03 |
| E3 | [Akademik profil](#e3) | Takma ad, sınıf ve hedefi düzenlemek; boş hedefte hata mesajı | FR-01 |
| E4 | [Akademik geçmiş](#e4) | Tamamlanan, başarısız, devam eden ve planlanan dersler | FR-03 |
| E5 | [Dönem planı](#e5) | Katalogdan ders seçmek; haftalık programı, AKTS toplamını ve kural hatalarını görmek | FR-02, FR-04, FR-05, AC-01, AC-02, AC-03 |
| E6 | [AI önerisi](#e6) | Öneriyi gerekçesiyle görmek; kabul, düzenle, reddet | FR-06, FR-07, NFR-06, AC-04 |
| E6-ihlal | [AI önerisi, kural ihlali var](#e6-ihlal) | Hangi dersin hangi kurala takıldığını görmek | NFR-04, AC-05 |
| E6-hata | [AI önerisi, servise ulaşılamıyor](#e6-hata) | Anlaşılır mesaj ve elle planlamaya geçiş | FR-09, NFR-05, AC-06 |
| E7 | [Öneri geçmişi](#e7) | Eski önerileri, denetim sonucunu ve verilen kararı görmek | FR-08, AC-07 |
| E8 | [Danışman görünümü](#e8) | Seçilen öğrencinin planını ve öneri geçmişini salt okunur görmek | FR-10 |

Ders ve dönem yönetim sayfası #9'da yapılacağı için burada yok.

## 2. Ekran akışı

```mermaid
flowchart TD
    E1["E1 · Demo kullanıcı seçimi"] -->|öğrenci| E2["E2 · Öğrenci panosu"]
    E1 -->|danışman| E8["E8 · Danışman görünümü<br>(salt okunur)"]
    E2 --> E3["E3 · Akademik profil"]
    E2 --> E4["E4 · Akademik geçmiş"]
    E2 --> E5["E5 · Dönem planı"]
    E2 --> E7["E7 · Öneri geçmişi"]
    E4 -->|planı düzenle| E5
    E5 -->|planı kaydet| E5
    E2 -->|öneri iste| D{"Sonuç"}
    E5 -->|öneri iste| D
    E7 -->|öneri iste| D
    D -->|kurallara uygun| E6["E6 · AI önerisi"]
    D -->|kural ihlali| E6I["E6-ihlal"]
    D -->|servise ulaşılamadı| E6H["E6-hata"]
    E6 -->|kabul et ya da düzenle| E5
    E6 -->|reddet| E7
    E6I -->|düzenle| E5
    E6I -->|reddet| E7
    E6H -->|elle hazırla| E5
    E6H -->|tekrar dene| D
```

Öğrenci ekranlarında menü hep görünür: Pano, Geçmiş, Plan, Öneriler. Masaüstünde üstte, mobilde altta durur. "Öneriler" E7'yi, sağ üstteki "Profil" E3'ü açar. "Değiştir" E1'e döner.

## 3. Uyarı ve durumların yeri

| Durum | Nerede ve nasıl |
| --- | --- |
| Kural hatası (KR-01, 02, 03, 04, 06, 07) | E5'te haftalık panonun üstünde. Mesaj "Hata:" ile başlar, kuralın kodunu ve ne yapılacağını söyler. Ders kartında "Hatalı" yazar |
| Çakışan dersler (KR-06) | Masaüstünde panoda yan yana durur, mobilde dersin altında "çakışıyor" yazar |
| Saati belli olmayan ders | Panonun altında ayrı satırda durur; çakışma denetimine girmez (V-09) |
| Kural uyarısı (KR-05, KR-08) | Aynı yerde, "Uyarı:" ile başlar. Planı geçersiz yapmaz |
| Öneri hazırlanıyor | "AI önerisi al" düğmesi kapanır, "Öneri hazırlanıyor…" yazar. En fazla 15 saniye sürer (P3-11) |
| AI hatası | E6-hata. Metin, P3-11'deki hata koduna göre değişir; kayıtlı plan yerinde kalır |
| Tavsiye uyarısı | Her öneride, derslerin üstünde. Metin P3-11'deki standart metindir |
| Boş liste | Plan ya da öneri yoksa bunu söyleyen bir cümle ve ilgili düğme görünür |

Hata, uyarı ve kararlar yalnızca renkle değil, yazıyla da ayrılır (NFR-01.2). Düğmeler en az 44 piksel yüksektir.

## 4. Karar bekleyen noktalar

Ekranlar aşağıdaki önerilere göre çizildi. P3-01 ve P3-02'de açık yazmadıkları için Elanur'un onayı gerekiyor.

| No | Soru | Öneri | Gerekçe |
| --- | --- | --- | --- |
| 1 | Kural hatası olan plan kaydedilebilir mi? | Evet, "Kurala uymuyor" işaretiyle | Öğrenci yarım kalan planını kaybetmez, danışman da hatayı görür (UH-06) |
| 2 | Kural ihlali olan öneri kabul edilebilir mi? | Hayır, "Kabul et" kapalıdır; düzenlenir ya da reddedilir | İhlalli öneri plana doğrudan girmez (NFR-04.1) |
| 3 | Kabul edilen öneri mevcut plana ne yapar? | Dersler E5'teki plana eklenir, zaten olanlar tekrar eklenmez. Öğrenci "Planı kaydet" deyince kaydedilir | Öğrencinin kendi seçtiği dersler silinmez ve son plan yeniden denetlenir |

## 5. Ekranlar

### E1

Demo kullanıcı seçimi

| Masaüstü | Mobil |
| --- | --- |
| <img src="gorseller/wireframe/e1-masaustu.png" alt="Demo kullanıcı seçimi, masaüstü" width="620"> | <img src="gorseller/wireframe/e1-mobil.png" alt="Demo kullanıcı seçimi, mobil" width="220"> |

### E2

Öğrenci panosu

| Masaüstü | Mobil |
| --- | --- |
| <img src="gorseller/wireframe/e2-masaustu.png" alt="Öğrenci panosu, masaüstü" width="620"> | <img src="gorseller/wireframe/e2-mobil.png" alt="Öğrenci panosu, mobil" width="220"> |

### E3

Akademik profil

| Masaüstü | Mobil |
| --- | --- |
| <img src="gorseller/wireframe/e3-masaustu.png" alt="Akademik profil, masaüstü" width="620"> | <img src="gorseller/wireframe/e3-mobil.png" alt="Akademik profil, mobil" width="220"> |

### E4

Akademik geçmiş

| Masaüstü | Mobil |
| --- | --- |
| <img src="gorseller/wireframe/e4-masaustu.png" alt="Akademik geçmiş, masaüstü" width="620"> | <img src="gorseller/wireframe/e4-mobil.png" alt="Akademik geçmiş, mobil" width="220"> |

### E5

Dönem planı

| Masaüstü | Mobil |
| --- | --- |
| <img src="gorseller/wireframe/e5-masaustu.png" alt="Dönem planı, masaüstü" width="620"> | <img src="gorseller/wireframe/e5-mobil.png" alt="Dönem planı, mobil" width="220"> |

### E6

AI önerisi

| Masaüstü | Mobil |
| --- | --- |
| <img src="gorseller/wireframe/e6-masaustu.png" alt="AI önerisi, masaüstü" width="620"> | <img src="gorseller/wireframe/e6-mobil.png" alt="AI önerisi, mobil" width="220"> |

### E6-ihlal

AI önerisi, kural ihlali var

| Masaüstü | Mobil |
| --- | --- |
| <img src="gorseller/wireframe/e6-ihlal-masaustu.png" alt="AI önerisi, kural ihlali var, masaüstü" width="620"> | <img src="gorseller/wireframe/e6-ihlal-mobil.png" alt="AI önerisi, kural ihlali var, mobil" width="220"> |

### E6-hata

AI önerisi, servise ulaşılamıyor

| Masaüstü | Mobil |
| --- | --- |
| <img src="gorseller/wireframe/e6-hata-masaustu.png" alt="AI önerisi, servise ulaşılamıyor, masaüstü" width="620"> | <img src="gorseller/wireframe/e6-hata-mobil.png" alt="AI önerisi, servise ulaşılamıyor, mobil" width="220"> |

### E7

Öneri geçmişi

| Masaüstü | Mobil |
| --- | --- |
| <img src="gorseller/wireframe/e7-masaustu.png" alt="Öneri geçmişi, masaüstü" width="620"> | <img src="gorseller/wireframe/e7-mobil.png" alt="Öneri geçmişi, mobil" width="220"> |

### E8

Danışman görünümü

| Masaüstü | Mobil |
| --- | --- |
| <img src="gorseller/wireframe/e8-masaustu.png" alt="Danışman görünümü, masaüstü" width="620"> | <img src="gorseller/wireframe/e8-mobil.png" alt="Danışman görünümü, mobil" width="220"> |

## 6. Bağlı görevler

- **#10 (P3-09):** E1–E5 ekranları ve E8'deki plan bölümü
- **#15 (P3-14):** E6, E6-ihlal ve E6-hata
- **#16 (P3-15):** E7 ve E8'deki öneri geçmişi bölümü
