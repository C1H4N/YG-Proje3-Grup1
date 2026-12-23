# Örnek Akademik Kurallar ve Sentetik Test Veri Seti

**Görev:** P3-03 · [#3](https://github.com/C1H4N/YG-Proje3-Grup1/issues/3)
**Hazırlayan:** Elanur Kılıç (Analist)
**Sürüm:** v2 · 1. hafta (ders geçmişi dönemleri düzeltildi, TV-14 ve çıktı alanları eklendi)

> **Önemli Uyarı (Varsayımsal Kurallar):** Bu belgedeki tüm dersler, ön koşul zincirleri, dönem AKTS limitleri, haftalık saat slotları ve öğrenci profilleri **tamamen örnek/varsayımsal ve sentetiktir**. Herhangi bir yükseköğretim kurumunun resmi yönetmeliği veya gerçek öğrencilerin verileri değildir (**NFR-03**).

## 1. Amaç ve kural doğrulayıcı sözleşmesi

Bu belge, **#11 (`P3-10`)** kapsamında geliştirilecek deterministik kural doğrulayıcının uygulayacağı kuralları ve **#8 (`P3-07`)** ile **#13 (`P3-12`)** görevlerinde kullanılacak sentetik test veri setini tanımlar.

### Sabit sayısal parametreler (örnek)

| Parametre | Örnek değer | Açıklama |
| --- | --- | --- |
| `maksimum_donem_akts` | **30** | Bir öğrencinin tek bir dönem planında seçebileceği en fazla toplam AKTS (**AC-03**). |
| `min_onerilen_donem_akts` | **15** | Bilgilendirme amaçlı alt eşik; altındaki planlar hata değil `UYARI` üretir. |
| `gecer_not_kumesi` | `AA`, `BA`, `BB`, `CB`, `CC`, `DC`, `DD` | Ön koşulun tamamlanmış sayılması için kabul edilen örnek harf notları. |
| `basarisiz_not_kumesi` | `FD`, `FF`, `DZ` | Dersi tamamlanmış saymayan örnek notlar. |

### İhlal önem düzeyleri

- **`HATA`:** Kuralın kesin ihlalidir. Plan/AI önerisi **`gecerli: false`** olarak işaretlenir; düzeltilmeden "kurala uygun" kabul edilmez.
- **`UYARI`:** Engelleyici değildir ancak öğrenciye ve danışmana gösterilmesi gereken dikkat gerektiren durumdur. Tek başına **`gecerli: false`** yapmaz (yalnızca `UYARI` varsa `gecerli: true`, `uyarilar` listesi dolu döner).

## 2. Örnek akademik kurallar

### Kural özet tablosu

| Kural ID | Kural adı | Önem | MVP önceliği (#11) | İlgili gereksinim |
| --- | --- | --- | --- | --- |
| **KR-01** | Ders katalogda bulunmalı | `HATA` | Zorunlu | FR-05, NFR-04, AC-05 |
| **KR-02** | Ön koşul dersleri tamamlanmış olmalı | `HATA` | Zorunlu | FR-02, FR-05, AC-02 |
| **KR-03** | Dönem AKTS üst sınırı (en fazla 30 AKTS) | `HATA` | Zorunlu | FR-05, AC-03 |
| **KR-04** | Aynı plan içinde ders tekrarı yasaktır | `HATA` | Zorunlu | FR-05 |
| **KR-05** | Daha önce başarıyla tamamlanan dersin tekrar seçimi | `UYARI` | Önerilen | FR-05, FR-03 |
| **KR-06** | Haftalık ders zaman çakışması | `HATA` | Genişletilmiş | FR-05 |
| **KR-07** | Dersin hedef dönemde açılması | `HATA` | Genişletilmiş | FR-02, FR-05 |
| **KR-08** | Düşük dönem yükü bilgilendirmesi (15 AKTS altı) | `UYARI` | Genişletilmiş | FR-05 |

### Kural ayrıntıları (olumlu ve olumsuz örneklerle)

#### KR-01 · Ders katalogda bulunmalı (`HATA`)
- **Açıklama (örnek/varsayımsal):** Planda veya AI önerisinde yer alan her ders kodu aktif ders kataloğunda (`ders.kod`) tanımlı olmalıdır. Özellikle AI'nin uydurma (halüsinasyon) ders kodu önermesini yakalar.
- **Deterministik kontrol:** `secilen_ders_kodu ∈ katalog_ders_kodlari`.
- **Olumlu örnek:** `Ada` öğrencisi `YAZ201` (katalogda mevcut) dersini seçer → ihlal yok.
- **Olumsuz örnek:** AI önerisi veya istek `YAZ999` (katalogda yok) kodunu içerir → `HATA` (`"YAZ999 kodlu ders örnek ders kataloğunda bulunamadı."`).

#### KR-02 · Ön koşul dersleri tamamlanmış olmalı (`HATA`)
- **Açıklama (örnek/varsayımsal):** Bir dersin `ders_onkosul` tablosunda tanımlı tüm ön koşul dersleri, öğrenci tarafından daha önce `"tamamlandi"` durumunda ve geçer notla (`gecer_not_kumesi`) bitirilmiş olmalıdır. Aynı dönemde alınacak ya da hâlâ `"devam_ediyor"` durumundaki bir ders, başka bir dersin ön koşulunu sağlamaz. Başarısız olunup sonra geçer notla tekrar alınan ders tamamlanmış sayılır.
- **Deterministik kontrol:** Her `ders` için `onkosul_kodlari(ders) ⊆ ogrenci_tamamlanan_ders_kodlari`.
- **Olumlu örnek:** `Ada`, `YAZ101` (`BB`) ve `YAZ102` (`CB`) derslerini tamamladığı için `YAZ201` (ön koşulu: `YAZ102`) dersini seçer → ihlal yok.
- **Olumsuz örnek:** `Irmak`, `YAZ102` dersinden `FF` (`basarisiz`) almıştır ve `YAZ201` dersini seçer → `HATA` (`"YAZ201 için ön koşul olan YAZ102 tamamlanmamış."`).

#### KR-03 · Dönem AKTS üst sınırı (`HATA`)
- **Açıklama (örnek/varsayımsal):** Bir dönem planında seçilen katalog içi geçerli derslerin AKTS toplamı `30` AKTS'yi aşamaz. *(Tekrarlı satırlar `KR-04` ile ayrıca yakalanır; toplam hesabı benzersiz katalog dersleri üzerinden yapılır.)*
- **Deterministik kontrol:** `toplam_akts <= 30`.
- **Olumlu örnek:** `Ege` toplam `26 AKTS` (`YAZ301:6 + YAZ302:5 + YAZ303:5 + SEC301:5 + SEC302:5`) seçer → ihlal yok.
- **Olumlu sınır örneği:** Toplam tam `30 AKTS` → ihlal yok.
- **Olumsuz örnek:** `Ege` toplam `32 AKTS` (`YAZ301:6 + YAZ302:5 + YAZ303:5 + SEC301:5 + SEC302:5 + YAZ101:6`) seçer → `HATA` (`"Dönem toplamı 32 AKTS; örnek maksimum sınır olan 30 AKTS 2 AKTS aşıldı."`).

#### KR-04 · Aynı plan içinde ders tekrarı yasaktır (`HATA`)
- **Açıklama (örnek/varsayımsal):** Aynı dönem planı içinde aynı ders kodu birden fazla kez bulunamaz.
- **Deterministik kontrol:** Her `ders_kodu` için `secim_sayisi(ders_kodu) == 1`.
- **Olumlu örnek:** Planda `[YAZ201, VER201, YAZ202]` her biri bir kez yer alır → ihlal yok.
- **Olumsuz örnek:** Planda `[YAZ201, VER201, YAZ201]` bulunur → `HATA` (`"YAZ201 dersi aynı dönem planında 2 kez seçilmiş."`).

#### KR-05 · Daha önce başarıyla tamamlanan dersin tekrar seçimi (`UYARI`)
- **Açıklama (örnek/varsayımsal):** Öğrencinin geçmişte geçer notla tamamladığı bir ders tekrar seçilirse not yükseltme niyeti olabileceği için `HATA` yerine `UYARI` üretilir; kullanıcı ve danışman bilgilendirilir.
- **Deterministik kontrol:** `ders_kodu ∈ ogrenci_tamamlanan_ders_kodlari`.
- **Olumlu örnek:** `Ada` henüz almadığı `VER201` dersini seçer → uyarı yok.
- **Olumsuz örnek (uyarı üreten):** `Ada` daha önce `AA` ile geçtiği `YAZ101` dersini seçer → `UYARI` (`"YAZ101 dersi daha önce başarıyla tamamlanmış; not yükseltme amacıyla mı seçildi?"`).

#### KR-06 · Haftalık ders zaman çakışması (`HATA`)
- **Açıklama (örnek/varsayımsal):** Aynı gün içinde iki dersin örnek saat aralıkları kesişiyorsa çakışma hatası üretilir. Saat aralığı `[baslangic, bitis)` yarı açık olarak karşılaştırılır; yani `10:00–12:00` ve `12:00–14:00` çakışmaz. Zaman slotu bilgisi boş olan derslerde bu kontrol atlanır (**V-09**). Slotlar planlanan dönemin programıdır; geçmiş dönemlerin programı farklı olabileceği için kural geçmiş ders kayıtlarına uygulanmaz.
- **Deterministik kontrol:** `A.gun == B.gun` ve `A.baslangic < B.bitis` ve `B.baslangic < A.bitis`.
- **Olumlu örnek:** `YAZ201` (`SAL 09:00–12:00`) ve `VER201` (`CAR 09:00–12:00`) birlikte seçilir → ihlal yok.
- **Olumsuz örnek:** `YAZ201` (`SAL 09:00–12:00`) ve `YAZ202` (`SAL 10:00–12:00`) aynı anda seçilir → `HATA` (`"YAZ201 ve YAZ202 dersleri SAL 10:00–12:00 aralığında çakışıyor."`).

#### KR-07 · Dersin hedef dönemde açılması (`HATA`)
- **Açıklama (örnek/varsayımsal):** Seçilen dersin `donem_tipi` alanı, planlanan hedefin dönem tipiyle (`GUZ` veya `BAHAR`) uyumlu ya da `"IKISI"` olmalıdır.
- **Deterministik kontrol:** `ders.donem_tipi == "IKISI" OR ders.donem_tipi == hedef_donem.tip`.
- **Olumlu örnek:** `2026-GUZ` planında `YAZ201` (`donem_tipi: GUZ`) veya `SEC301` (`donem_tipi: IKISI`) seçilir → ihlal yok.
- **Olumsuz örnek:** `2026-GUZ` planında `YAZ102` (`donem_tipi: BAHAR`) seçilir → `HATA` (`"YAZ102 dersi yalnızca BAHAR döneminde açılır; 2026-GUZ planına eklenemez."`).

#### KR-08 · Düşük dönem yükü bilgilendirmesi (`UYARI`)
- **Açıklama (örnek/varsayımsal):** Planın geçerli katalog derslerinden hesaplanan AKTS toplamı `15`'in altındaysa (`toplam_akts > 0 && toplam_akts < 15`) engelleyici olmayan bir uyarı üretilir. (Örneğin son sınıf öğrencisinin az sayıda kalan dersi varsa plan hâlâ geçerlidir.)
- **Deterministik kontrol:** `0 < toplam_akts < 15`.
- **Olumlu örnek:** `Ada` `21 AKTS` seçer → uyarı yok.
- **Olumsuz örnek (uyarı üreten):** `Kuzey` yalnızca `BIT401` (`10 AKTS`) seçer → `UYARI` (`"Dönem yükü 10 AKTS; önerilen alt sınır olan 15 AKTS'nin altındadır."`).

## 3. Sentetik test veri seti

Veri tabanı adlandırması **KK-06** uyarınca Türkçe ASCII `snake_case` ile uyumludur (`ders`, `ders_onkosul`, `donem`, `ogrenci`, `ders_kaydi`).

### 3.1. Örnek dönemler (`donem`)

| `kod` | `yil` | `ad` | `tip` | Durum |
| --- | --- | --- | --- | --- |
| `2023-GUZ` | 2023 | 2023-2024 Güz | `GUZ` | Geçmiş |
| `2024-BAHAR` | 2024 | 2023-2024 Bahar | `BAHAR` | Geçmiş |
| `2024-GUZ` | 2024 | 2024-2025 Güz | `GUZ` | Geçmiş |
| `2025-BAHAR` | 2025 | 2024-2025 Bahar | `BAHAR` | Geçmiş |
| `2025-GUZ` | 2025 | 2025-2026 Güz | `GUZ` | Geçmiş |
| `2026-BAHAR` | 2026 | 2025-2026 Bahar | `BAHAR` | Geçmiş |
| `2026-GUZ` | 2026 | 2026-2027 Güz | `GUZ` | **Aktif planlama dönemi** |
| `2027-BAHAR` | 2027 | 2026-2027 Bahar | `BAHAR` | Gelecek |

### 3.2. Örnek ders kataloğu (`ders` ve `ders_onkosul`)

Toplam **18** sentetik ders tanımlanmıştır. Çok adımlı ön koşul zincirleri içerir:
- `YAZ101 → YAZ102 → YAZ201 → YAZ301 → BIT401`
- `(YAZ102, MAT101) → VER201 → YAZ302 → BIT401`
- `(VER201, IST201) → SEC302`
- `YAZ201 → YAZ303`

| `kod` | `ad` | `akts` | `donem_tipi` | Ön koşul kodları | Örnek zaman slotu | Kategori / Alan etiketi |
| --- | --- | --- | --- | --- | --- | --- |
| `YAZ101` | Programlamaya Giriş | 6 | `GUZ` | — | `PZT 09:00-12:00` | Cekirdek, yazilim |
| `MAT101` | Matematik I | 6 | `GUZ` | — | `SAL 09:00-12:00` | Cekirdek, matematik |
| `TEM101` | Bilgisayar Bilimlerine Giriş | 4 | `GUZ` | — | `CAR 13:00-15:00` | Cekirdek, temel |
| `YAZ102` | Nesne Yönelimli Programlama | 6 | `BAHAR` | `YAZ101` | `PZT 09:00-12:00` | Cekirdek, yazilim |
| `MAT102` | Ayrık Matematik | 5 | `BAHAR` | `MAT101` | `CAR 09:00-11:00` | Cekirdek, matematik |
| `YAZ201` | Veri Yapıları | 6 | `GUZ` | `YAZ102` | `SAL 09:00-12:00` | Cekirdek, algoritma |
| `YAZ202` | Web Programlama | 5 | `GUZ` | `YAZ102` | `SAL 10:00-12:00` *(kasıtlı çakışma testi: `YAZ201` ile)* | Cekirdek, web |
| `VER201` | Veri Tabanı Sistemleri | 6 | `GUZ` | `YAZ102`, `MAT101` | `CAR 09:00-12:00` | Cekirdek, veri |
| `YAZ203` | Bilgisayar Mimarisi | 5 | `GUZ` | `TEM101` | `PER 09:00-11:00` | Cekirdek, sistem |
| `IST201` | Olasılık ve İstatistik | 5 | `GUZ` | `MAT101` | `CUM 09:00-11:00` | Cekirdek, veri, ai |
| `YAZ204` | İşletim Sistemleri | 6 | `BAHAR` | `YAZ201`, `YAZ203` | `PER 13:00-16:00` | Cekirdek, sistem |
| `YAZ301` | Algoritma Tasarımı ve Analizi | 6 | `GUZ` | `YAZ201`, `MAT102` | `PZT 13:00-16:00` | Cekirdek, algoritma |
| `YAZ302` | Yazılım Mimarisi | 5 | `GUZ` | `VER201`, `YAZ201` | `CAR 13:00-15:00` | Cekirdek, yazilim |
| `YAZ303` | Yapay Zekâya Giriş | 5 | `GUZ` | `YAZ201`, `IST201` | `PER 13:00-15:00` | Alan, ai |
| `SEC301` | Bulut Bilişim | 5 | `IKISI` | `YAZ202` | `CUM 13:00-15:00` | Secmeli, web, sistem |
| `SEC302` | Veri Madenciliği | 5 | `GUZ` | `VER201`, `IST201` | `SAL 13:00-15:00` | Secmeli, veri, ai |
| `SEC303` | Doğal Dil İşlemeye Giriş | 5 | `BAHAR` | `YAZ303` | `SAL 13:00-15:00` | Secmeli, ai |
| `BIT401` | Bitirme Projesi | 10 | `IKISI` | `YAZ301`, `YAZ302` | — *(saat bilgisi yok)* | Cekirdek, bitirme |

> **Tasarım notu:** `YAZ201` ve `YAZ202` arasındaki `SAL 10:00–12:00` örtüşmesi, `KR-06` zaman çakışması testini kolayca çalıştırmak için bilerek eklenmiştir. `BIT401`'in saat bilgisi yoktur; bu durum **V-09** kapsamındaki "saat bilgisi olmayan derste çakışma kontrolü atlanır" davranışını sınar.

### 3.3. Örnek sentetik öğrenciler (`ogrenci`)

Gerçek isim/numara/e-posta yoktur; tümü takma adlıdır (**NFR-03**).

| `ogrenci_kodu` | `takma_ad` | `seviye` | `hedef` | Test amacı |
| --- | --- | --- | --- | --- |
| `STD-01` | `Ada` | 2. sınıf | Yapay zekâ ve veri bilimi alanında uzmanlaşmak | Standart 2. sınıf planlama, çakışma (`YAZ201`+`YAZ202`) ve AKTS sınırı testi |
| `STD-02` | `Deniz` | 1. sınıf | Temel yazılım geliştirme becerilerini güçlendirmek | Hiç dersi olmayan yeni öğrenci; ön koşulu olmayan dersler ve ön koşul ihlali |
| `STD-03` | `Ege` | 3. sınıf | Web ve dağıtık sistemler alanında derinleşmek | Çok adımlı ön koşulu tamamlamış öğrenci; `YAZ301`–`YAZ303`, `SEC301`–`SEC302` seçimi |
| `STD-04` | `Irmak` | 2. sınıf | Veri tabanı ve arka uç geliştirme odağı | Ön koşul dersinden başarısız (`FF`) olan öğrenci; `KR-02` olumsuz vaka |
| `STD-05` | `Kuzey` | 4. sınıf | Mezuniyet öncesi kalan çekirdek ve seçmeli dersleri tamamlamak | Az dersi kalan öğrenci; `KR-08` düşük yük uyarısı ve `BIT401` (saatsiz ders) testi |

### 3.4. Örnek ders geçmişleri (`ders_kaydi`)

Geçmiş kayıtlar da örnek kurallarla tutarlıdır: ön koşul daha önceki bir dönemde tamamlanmıştır (`KR-02`), dönem toplamı 30 AKTS'yi aşmaz (`KR-03`) ve ders açıldığı dönem tipinde alınmıştır (`KR-07`).

| `ogrenci_kodu` | `ders_kodu` | `donem_kodu` | `durum` | `sonuc` |
| --- | --- | --- | --- | --- |
| `STD-01` | `YAZ101` | `2025-GUZ` | `tamamlandi` | `AA` |
| `STD-01` | `MAT101` | `2025-GUZ` | `tamamlandi` | `BB` |
| `STD-01` | `TEM101` | `2025-GUZ` | `tamamlandi` | `BA` |
| `STD-01` | `YAZ102` | `2026-BAHAR` | `tamamlandi` | `CB` |
| `STD-01` | `MAT102` | `2026-BAHAR` | `tamamlandi` | `CC` |
| `STD-02` | *(kayıt yok)* | — | — | — |
| `STD-03` | `YAZ101` | `2024-GUZ` | `tamamlandi` | `BA` |
| `STD-03` | `MAT101` | `2024-GUZ` | `tamamlandi` | `BB` |
| `STD-03` | `TEM101` | `2024-GUZ` | `tamamlandi` | `AA` |
| `STD-03` | `YAZ102` | `2025-BAHAR` | `tamamlandi` | `AA` |
| `STD-03` | `MAT102` | `2025-BAHAR` | `tamamlandi` | `BB` |
| `STD-03` | `YAZ201` | `2025-GUZ` | `tamamlandi` | `BA` |
| `STD-03` | `YAZ202` | `2025-GUZ` | `tamamlandi` | `AA` |
| `STD-03` | `VER201` | `2025-GUZ` | `tamamlandi` | `CB` |
| `STD-03` | `YAZ203` | `2025-GUZ` | `tamamlandi` | `BB` |
| `STD-03` | `IST201` | `2025-GUZ` | `tamamlandi` | `DC` |
| `STD-04` | `YAZ101` | `2025-GUZ` | `tamamlandi` | `CC` |
| `STD-04` | `MAT101` | `2025-GUZ` | `tamamlandi` | `DD` |
| `STD-04` | `TEM101` | `2025-GUZ` | `tamamlandi` | `CB` |
| `STD-04` | `YAZ102` | `2026-BAHAR` | `basarisiz` | `FF` |
| `STD-05` | `YAZ101` | `2023-GUZ` | `tamamlandi` | `BB` |
| `STD-05` | `MAT101` | `2023-GUZ` | `tamamlandi` | `CB` |
| `STD-05` | `TEM101` | `2023-GUZ` | `tamamlandi` | `AA` |
| `STD-05` | `YAZ102` | `2024-BAHAR` | `tamamlandi` | `BA` |
| `STD-05` | `MAT102` | `2024-BAHAR` | `tamamlandi` | `BB` |
| `STD-05` | `YAZ201` | `2024-GUZ` | `tamamlandi` | `BB` |
| `STD-05` | `YAZ202` | `2024-GUZ` | `tamamlandi` | `BA` |
| `STD-05` | `VER201` | `2024-GUZ` | `tamamlandi` | `BB` |
| `STD-05` | `YAZ203` | `2024-GUZ` | `tamamlandi` | `CB` |
| `STD-05` | `IST201` | `2024-GUZ` | `tamamlandi` | `BB` |
| `STD-05` | `YAZ301` | `2025-GUZ` | `tamamlandi` | `CB` |
| `STD-05` | `YAZ302` | `2025-GUZ` | `tamamlandi` | `BB` |

## 4. Doğrulama test vakaları (`TV-01` – `TV-14`)

Bu tablo, #11 birim testleri ve #17 AI çelişki testleri için beklenen deterministik çıktıları tanımlar.

| Test ID | Öğrenci | Dönem | Seçilen dersler | Toplam AKTS | Beklenen `gecerli` | Beklenen bulgular (`kural_id` · önem) |
| --- | --- | --- | --- | --- | --- | --- |
| **TV-01** | `STD-01` (`Ada`) | `2026-GUZ` | `YAZ201`, `VER201`, `YAZ203`, `IST201` | 22 | `true` | İhlal ve uyarı yok |
| **TV-02** | `STD-01` (`Ada`) | `2026-GUZ` | `YAZ201`, `YAZ999` | 6 *(geçerli)* | `false` | `KR-01` (`HATA`: `YAZ999`), `KR-08` (`UYARI`: 6 < 15 AKTS) |
| **TV-03** | `STD-04` (`Irmak`) | `2026-GUZ` | `YAZ201`, `YAZ203` | 11 | `false` | `KR-02` (`HATA`: `YAZ201` için `YAZ102` eksik), `KR-08` (`UYARI`: 11 < 15 AKTS) |
| **TV-04** | `STD-02` (`Deniz`) | `2026-GUZ` | `YAZ101`, `MAT101`, `TEM101` | 16 | `true` | İhlal ve uyarı yok |
| **TV-05** | `STD-02` (`Deniz`) | `2026-GUZ` | `VER201` | 6 | `false` | `KR-02` (`HATA`: `YAZ102` ve `MAT101` eksik), `KR-08` (`UYARI`: 6 < 15 AKTS) |
| **TV-06** | `STD-03` (`Ege`) | `2026-GUZ` | `YAZ301`, `YAZ302`, `YAZ303`, `SEC301`, `SEC302`, `YAZ204` | 32 | `false` | `KR-03` (`HATA`: 32 > 30 AKTS), `KR-06` (`HATA`: `YAZ204` ve `YAZ303` `PER 13:00-15:00` çakışması), `KR-07` (`HATA`: `YAZ204` yalnızca `BAHAR`) |
| **TV-07** | `STD-03` (`Ege`) | `2026-GUZ` | `YAZ301`, `YAZ302`, `YAZ303`, `SEC301`, `SEC302` | 26 | `true` | İhlal ve uyarı yok |
| **TV-08** | `STD-01` (`Ada`) | `2026-GUZ` | `YAZ201`, `VER201`, `YAZ201` | 12 *(benzersiz)* | `false` | `KR-04` (`HATA`: `YAZ201` tekrarlı), `KR-08` (`UYARI`: 12 < 15 AKTS) |
| **TV-09** | `STD-01` (`Ada`) | `2026-GUZ` | `YAZ101`, `VER201`, `IST201` | 17 | `true` | `KR-05` (`UYARI`: `YAZ101` daha önce tamamlanmış) |
| **TV-10** | `STD-01` (`Ada`) | `2026-GUZ` | `YAZ201`, `YAZ202`, `VER201` | 17 | `false` | `KR-06` (`HATA`: `YAZ201` ve `YAZ202` `SAL 10:00-12:00` çakışması) |
| **TV-11** | `STD-01` (`Ada`) | `2026-GUZ` | `YAZ201`, `YAZ102`, `VER201` | 18 | `false` | `KR-07` (`HATA`: `YAZ102` yalnızca `BAHAR`), `KR-05` (`UYARI`: `YAZ102` daha önce tamamlanmış) |
| **TV-12** | `STD-05` (`Kuzey`) | `2026-GUZ` | `BIT401` | 10 | `true` | `KR-08` (`UYARI`: 10 < 15 AKTS; `BIT401` saat bilgisi yok, çakışma atlanır) |
| **TV-13** | `STD-03` (`Ege`) | `2026-GUZ` | `YAZ301`, `YAZ302`, `YAZ303`, `SEC301`, `SEC302`, `YAZ101` | 32 | `false` | `KR-03` (`HATA`: 32 > 30 AKTS), `KR-05` (`UYARI`: `YAZ101` daha önce tamamlanmış) |
| **TV-14** | `STD-05` (`Kuzey`) | `2026-GUZ` | `BIT401`, `YAZ303`, `SEC301`, `SEC302`, `IST201` | 30 | `true` | `KR-05` (`UYARI`: `IST201` daha önce tamamlanmış); sınır değeri 30 AKTS ihlal değildir |

> **Sınır değeri notu:** Tam `30 AKTS` üreten **TV-14** (`BIT401:10 + YAZ303:5 + SEC301:5 + SEC302:5 + IST201:5 = 30 AKTS`) `KR-03` ve `KR-06` açısından **geçerli** olmalı (`30 <= 30`, saat çakışması yok), yalnızca daha önce tamamlanan `IST201` nedeniyle `KR-05` uyarısı üretmelidir.

## 5. Kural doğrulayıcısı (#11) çıktı yapısı

```json
{
  "gecerli": false,
  "toplam_akts": 17,
  "maksimum_akts": 30,
  "hatalar": [
    {
      "kural_id": "KR-06",
      "onem": "HATA",
      "ders_kodlari": ["YAZ201", "YAZ202"],
      "mesaj": "YAZ201 ve YAZ202 dersleri SAL 10:00-12:00 aralığında çakışıyor."
    }
  ],
  "uyarilar": [],
  "kontrol_edilen_kurallar": ["KR-01", "KR-02", "KR-03", "KR-04", "KR-05", "KR-06", "KR-07", "KR-08"]
}
```

- Bulgular önce kural numarasına, sonra planda seçilme sırasına göre dizilir; aynı girdi her zaman aynı listeyi verir (**AC-05.2**).
- Her ders için bir kuraldan en fazla bir bulgu üretilir. `KR-06` her çakışan ders çifti için bir bulgu üretir.
- `KR-02` bulgusunda ayrıca `eksik_onkosul_kodlari` alanı bulunur (ör. `["YAZ102", "MAT101"]`); eksik dersler mesajda da yazılır (**AC-02**).
- `ders_kodlari` bulgunun ilgili olduğu seçili derslerdir. Bütün planı ilgilendiren `KR-03` ve `KR-08` bulgularında hesaba katılan dersleri içerir.

## 6. Bağlı görevler ve izlenebilirlik

- **Önceki girdi:** [P3-01](p3-01-paydaslar-ve-senaryolar.md) (#1)
- **Bu belgeyi kullananlar:**
  - **#8 (P3-07):** İlişkisel şema ve sentetik seed verisi
  - **#11 (P3-10):** Deterministik kural doğrulayıcısı ve birim testleri
  - **#12 (P3-11):** [AI girdi/çıktı şeması, hata ve mahremiyet önlemleri](p3-11-ai-tasarimi.md)
  - **#13 (P3-12):** Veri tabanı, ekranlar ve kuralların erken testi
  - **#17 (P3-16):** Kural çelişkisi ve geçersiz öneriye karşı güvenlik kontrolleri
