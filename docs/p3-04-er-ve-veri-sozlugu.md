# ER Diyagramı ve Veri Sözlüğü

**Görev:** P3-04 · [#4](https://github.com/C1H4N/YG-Proje3-Grup1/issues/4)
**Hazırlayan:** Sena Çakmak (Test / Kalite, geliştirici görevi)
**Sürüm:** v1 · 1. hafta

Bu belge veri tabanındaki tabloları, aralarındaki ilişkileri ve her sütunun anlamını tanımlar. P3-07'deki SQL şeması (#8) buna göre yazılır. Kaynakları: [P3-01](p3-01-paydaslar-ve-senaryolar.md), [P3-02](p3-02-gereksinimler.md), [P3-03](p3-03-akademik-kurallar.md), [P3-11](p3-11-ai-tasarimi.md) ve [karar kaydı](karar-kaydi.md) (KK-06, KK-07).

## 1. ER diyagramı

Diyagram Chen gösterimiyle çizildi, katılım sınırları (min,max) ile yazıldı.

![ER diyagramı](gorseller/er-diyagrami.png)

Kaynak dosya: [er-diyagrami.drawio](gorseller/er-diyagrami.drawio)

| Şekil | Anlamı |
| --- | --- |
| Dikdörtgen | Varlık |
| Çift çizgili dikdörtgen | Zayıf varlık: tek başına var olamaz (`ai_oneri_ders`) |
| Baklava | İlişki |
| Çift çizgili baklava | Zayıf varlığı sahibine bağlayan ilişki |
| Elips | Nitelik; altı düz çizgili olan anahtar, kesik çizgili olan kısmi anahtardır |
| Çift çizgili elips | Çok değerli nitelik (`etiket`) |
| Kesik kenarlı elips | Hesaplanan nitelik, saklanmaz (`toplam_akts`) |
| (min,max) | Yanında durduğu varlığın bir kaydı, o ilişkiye en az ve en çok kaç kez katılır |

Yabancı anahtarlar Chen gösteriminde nitelik olarak çizilmez; ilişkilerden doğar ve 3. bölümde yazılıdır.

## 2. İlişkiler ve tabloya dönüşümü

| İlişki | (min,max) | Tablodaki karşılığı |
| --- | --- | --- |
| `ders_kaydi` (üçlü) | öğrenci (0,N), ders (0,N), dönem (0,N) | Ayrı tablo; `durum` ve `sonuc` ilişkinin nitelikleridir |
| `ders_onkosul` (dersin kendisiyle) | ders (0,N), ön koşul (0,N) | Ayrı tablo |
| yapar: öğrenci – plan | öğrenci (0,N), plan (1,1) | `donem_plani.ogrenci_id` |
| ait olur: plan – dönem | plan (1,1), dönem (0,N) | `donem_plani.donem_id` |
| planlanır: plan – ders | plan (0,N), ders (0,N) | Ayrı tablo: `donem_plani_detay` |
| alır: öğrenci – AI önerisi | öğrenci (0,N), öneri (1,1) | `ai_oneri.ogrenci_id` |
| hedefler: AI önerisi – dönem | öneri (1,1), dönem (0,N) | `ai_oneri.donem_id` |
| içerir: AI önerisi – önerilen ders | öneri (1,N), önerilen ders (1,1) | `ai_oneri_ders.oneri_id` |
| karşılığıdır: önerilen ders – ders | önerilen ders (0,1), ders (0,N) | `ai_oneri_ders.ders_id`; ders katalogda yoksa boş |
| `etiket` (çok değerli nitelik) | | Ayrı tablo: `ders_etiket` |

Diyagramın tek başına göstermediği iki kural:

- Bir öğrencinin bir dönemde en fazla bir planı olur (V-05). UNIQUE (`ogrenci_id`, `donem_id`) ile sağlanır.
- Bir öneride en az bir ders bulunur (AC-04). SQL kısıtıyla değil, kayıt sırasında sunucuda denetlenir.

## 3. Veri sözlüğü

Bütün tablolar `STRICT` tanımlanır (KK-07). `id` sütunları `INTEGER PRIMARY KEY`'dir. Zamanlar UTC ve `YYYY-MM-DD HH:MM:SS` biçiminde metindir. "Boş" sütunu alanın NULL olup olamayacağını gösterir.

### `ogrenci`: sentetik öğrenci profili (FR-01)

| Sütun | Tip | Boş | Kural | Açıklama |
| --- | --- | --- | --- | --- |
| `id` | INTEGER | Hayır | PK | |
| `ogrenci_kodu` | TEXT | Hayır | UNIQUE | Örnek: `STD-01`. Gerçek öğrenci numarası değildir |
| `takma_ad` | TEXT | Hayır | Boş metin olamaz | Örnek: `Ada` (NFR-03) |
| `seviye` | INTEGER | Hayır | 1–4 | Sınıf. Ekranda ve AI girdisinde "2. sınıf" biçiminde yazılır |
| `hedef` | TEXT | Hayır | 1–300 karakter | Akademik hedef. Üst sınır P3-11'den gelir |

### `donem`: akademik dönem (FR-02)

| Sütun | Tip | Boş | Kural | Açıklama |
| --- | --- | --- | --- | --- |
| `id` | INTEGER | Hayır | PK | |
| `kod` | TEXT | Hayır | UNIQUE; `yil-tip` ile aynı olmalı | Örnek: `2026-GUZ` |
| `yil` | INTEGER | Hayır | UNIQUE (`yil`, `tip`) | Dönemin başladığı takvim yılı |
| `tip` | TEXT | Hayır | `GUZ`, `BAHAR` | |
| `ad` | TEXT | Hayır | | Örnek: `2026-2027 Güz` |
| `durum` | TEXT | Hayır | `gecmis`, `aktif`, `gelecek`; en fazla bir `aktif` | Planlama dönemi `aktif` olandır |

### `ders`: ders kataloğu (FR-02)

| Sütun | Tip | Boş | Kural | Açıklama |
| --- | --- | --- | --- | --- |
| `id` | INTEGER | Hayır | PK | |
| `kod` | TEXT | Hayır | UNIQUE | Örnek: `YAZ201` |
| `ad` | TEXT | Hayır | | |
| `akts` | INTEGER | Hayır | > 0 | |
| `donem_tipi` | TEXT | Hayır | `GUZ`, `BAHAR`, `IKISI` | Dersin açıldığı dönem (KR-07) |
| `kategori` | TEXT | Hayır | `cekirdek`, `alan`, `secmeli` | |
| `gun` | TEXT | Evet | `PZT`, `SAL`, `CAR`, `PER`, `CUM` | Saati olmayan derste boş (V-09) |
| `baslangic` | TEXT | Evet | `SS:DD` | Örnek: `09:00` |
| `bitis` | TEXT | Evet | `SS:DD`, `baslangic`'tan büyük | `gun`, `baslangic`, `bitis` ya hep dolu ya hep boştur |

### `ders_onkosul`: ön koşullar (KR-02)

| Sütun | Tip | Boş | Kural | Açıklama |
| --- | --- | --- | --- | --- |
| `ders_id` | INTEGER | Hayır | PK, FK → `ders` (ders silinince silinir) | Ön koşulu olan ders |
| `onkosul_ders_id` | INTEGER | Hayır | PK, FK → `ders`; `ders_id`'den farklı | Önce tamamlanması gereken ders |

### `ders_etiket`: alan etiketleri

| Sütun | Tip | Boş | Kural | Açıklama |
| --- | --- | --- | --- | --- |
| `ders_id` | INTEGER | Hayır | PK, FK → `ders` (ders silinince silinir) | |
| `etiket` | TEXT | Hayır | PK | Örnek: `veri`, `ai`, `web`. AI girdisindeki `etiketler` alanı buradan dolar |

### `ders_kaydi`: ders geçmişi (FR-03)

| Sütun | Tip | Boş | Kural | Açıklama |
| --- | --- | --- | --- | --- |
| `id` | INTEGER | Hayır | PK | |
| `ogrenci_id` | INTEGER | Hayır | FK → `ogrenci` (öğrenci silinince silinir) | |
| `ders_id` | INTEGER | Hayır | FK → `ders` | |
| `donem_id` | INTEGER | Hayır | FK → `donem` | Üç FK birlikte UNIQUE: ders başka dönemde tekrar alınabilir |
| `durum` | TEXT | Hayır | `tamamlandi`, `basarisiz`, `devam_ediyor` | |
| `sonuc` | TEXT | Evet | `durum` ile uyumlu harf notu | `tamamlandi`: `AA`–`DD`; `basarisiz`: `FD`, `FF`, `DZ`; `devam_ediyor`: boş |

### `donem_plani`: dönem planı (FR-04)

| Sütun | Tip | Boş | Kural | Açıklama |
| --- | --- | --- | --- | --- |
| `id` | INTEGER | Hayır | PK | |
| `ogrenci_id` | INTEGER | Hayır | FK → `ogrenci` (öğrenci silinince silinir) | |
| `donem_id` | INTEGER | Hayır | FK → `donem`; UNIQUE (`ogrenci_id`, `donem_id`) | |
| `olusturulma_zamani` | TEXT | Hayır | Varsayılan: şimdi | |
| `guncellenme_zamani` | TEXT | Hayır | Varsayılan: şimdi | Plan her kaydedildiğinde sunucu günceller |

### `donem_plani_detay`: plandaki dersler (FR-04)

| Sütun | Tip | Boş | Kural | Açıklama |
| --- | --- | --- | --- | --- |
| `plan_id` | INTEGER | Hayır | PK, FK → `donem_plani` (plan silinince silinir) | |
| `ders_id` | INTEGER | Hayır | PK, FK → `ders` | Bileşik PK aynı dersin iki kez kaydedilmesini engeller (KR-04) |

### `ai_oneri`: AI önerisi ve kullanıcı kararı (FR-08)

| Sütun | Tip | Boş | Kural | Açıklama |
| --- | --- | --- | --- | --- |
| `id` | INTEGER | Hayır | PK | |
| `ogrenci_id` | INTEGER | Hayır | FK → `ogrenci` (öğrenci silinince silinir) | |
| `donem_id` | INTEGER | Hayır | FK → `donem` | Önerinin hedef dönemi |
| `ozet` | TEXT | Hayır | | |
| `genel_gerekce` | TEXT | Hayır | Boş metin olamaz | |
| `dayandigi_bilgiler_json` | TEXT | Hayır | Geçerli JSON | Önerinin üretildiği andaki hedef, dersler ve kısıtlar (NFR-06) |
| `belirsizlik_uyari_json` | TEXT | Hayır | Geçerli JSON, varsayılan `[]` | AI'nın belirttiği belirsizlikler |
| `model_adi` | TEXT | Hayır | | |
| `model_surumu` | TEXT | Hayır | | |
| `dogrulama_gecerli` | INTEGER | Hayır | 0 ya da 1 | Kural doğrulayıcı sonucu (NFR-04) |
| `dogrulama_sonucu_json` | TEXT | Hayır | Geçerli JSON | Doğrulayıcının o anki hata ve uyarı listesi |
| `kullanici_karari` | TEXT | Hayır | `beklemede`, `kabul_edildi`, `reddedildi`, `duzenlendi` | Varsayılan `beklemede` |
| `kullanici_notu` | TEXT | Evet | | İsteğe bağlı karar notu |
| `olusturulma_zamani` | TEXT | Hayır | Varsayılan: şimdi | |
| `karar_zamani` | TEXT | Evet | Yalnızca `beklemede` iken boş | |

### `ai_oneri_ders`: önerilen dersler (FR-06)

| Sütun | Tip | Boş | Kural | Açıklama |
| --- | --- | --- | --- | --- |
| `oneri_id` | INTEGER | Hayır | PK, FK → `ai_oneri` (öneri silinince silinir) | |
| `sira` | INTEGER | Hayır | PK, ≥ 1 | AI'nın verdiği sıra |
| `ders_id` | INTEGER | Evet | FK → `ders` | Ders katalogdaysa dolu |
| `katalog_disi_kod` | TEXT | Evet | `ders_id` ile tam biri dolu | AI'nın uydurduğu kod, örnek: `YAZ999` (KR-01, AC-05) |
| `gerekce` | TEXT | Hayır | Boş metin olamaz | |
| `hedef_baglantisi` | TEXT | Hayır | | |
| `oncelik` | TEXT | Hayır | `yuksek`, `orta`, `dusuk` | |

## 4. Normalizasyon (3NF)

- **1NF:** Hücrelerde liste tutulmaz. Ön koşullar, etiketler, plandaki dersler ve önerilen dersler ayrı tablolardadır.
- **2NF:** Bileşik anahtarlı `ders_onkosul`, `ders_etiket` ve `donem_plani_detay` tablolarında anahtar dışı sütun yoktur. `ai_oneri_ders` sütunları anahtarın tamamına (`oneri_id` + `sira`) bağlıdır.
- **3NF:** Ders adı ve AKTS yalnızca `ders` tablosundadır. Plan ve öneri tabloları derse `ders_id` ile bağlanır.

**Saklanmayan, hesaplanan değerler:** toplam AKTS, planın kurala uygunluğu ve ön koşul durumu. Bunlar okunurken hesaplanır; saklansaydı kaynak veri değişince eskirdi.

**Bilinçli istisnalar:**

| Tekrar | Neden kabul edildi |
| --- | --- |
| `ders_kaydi.durum`, not varken nottan çıkarılabilir | P3-03 ve ekranlar durumu doğrudan kullanıyor. CHECK kısıtı ikisinin çelişmesini engeller |
| `donem.kod`, `yil` ve `tip`'ten oluşur | Üçü de aday anahtarın parçasıdır, 3NF bozulmaz. CHECK kısıtı uyumu korur |
| `ai_oneri` içindeki JSON alanları ve `dogrulama_gecerli` | O anın kaydıdır. Öğrencinin hedefi sonradan değişse de önerinin neye dayandığı değişmemelidir. `dogrulama_gecerli` süzme için ayrı tutulur |

## 5. Tasarım kararları

Diyagram ve tablolar bu kararlara göredir. İlk üçüne göre P3-02 ve P3-11 de güncellendi.

| No | Soru | Karar | Gerekçe |
| --- | --- | --- | --- |
| 1 | Önerilen dersler JSON'da mı, ayrı tabloda mı? | Ayrı tablo: `ai_oneri_ders` | Derslere FK ile bağlanır, sorgulanabilir ve 1NF'ye uyar. Katalog dışı ve tekrarlı öneriler de kaydedilebilir, böylece AC-05 kanıtı kaybolmaz |
| 2 | `ai_oneri` plana mı bağlansın? | `plan_id` yerine `donem_id` | Öğrenci henüz plan kaydetmeden öneri isteyebilir. Ayrıca `plan_id` zaten öğrenciyi belirler, ikisini birlikte tutmak 3NF'yi bozar. Plan, öğrenci ve dönemden bulunur |
| 3 | `planlandi` durumu `ders_kaydi`'nda mı? (P3-02, FR-03.1) | Hayır, `donem_plani_detay`'dan okunur | Aynı bilgi iki tabloda tutulursa çelişebilir. Ekran yine dört durumu da gösterir |
| 4 | Derste birden çok haftalık saat olacak mı? | Hayır, tek saat | P3-03'teki her dersin en fazla bir saati var. Gerekirse sonradan `ders_zamani` tablosuna ayrılır |

### Şartnameden farklar ve silme kuralları

| Konu | Karar | Gerekçe |
| --- | --- | --- |
| Şartnamedeki `DonemPlani.durum` alanı | Çıkarıldı | Planın kurala uygun olup olmadığı her okumada hesaplanır; saklansaydı ders ya da kural değişince eskirdi. Danışman onayı MVP dışında olduğu için "onaylandı" gibi bir durum da yoktur. Öğrencinin dönem başına tek planı olduğundan taslak ve kayıtlı plan ayrımı gerekmez (V-05) |
| Öğrenci silinince | Ders kayıtları, planları ve AI önerileri de silinir (`ON DELETE CASCADE`) | Bu kayıtlar öğrenci olmadan anlam taşımaz ve gereksiz veri kalmaz |
| Ders ya da dönem silinince | Ders kaydında, planda ya da öneride kullanılıyorsa silinemez. Başka bir dersin ön koşulu olan ders de silinemez | Öğrencinin geçmişi yanlışlıkla kaybolmaz. API bu durumda `409` döndürür (P3-08) |
| Silinen dersin kendi satırları | Etiketleri ve kendi ön koşul satırları da silinir (`ON DELETE CASCADE`) | Bu satırlar yalnızca o dersi tanımlar. Silinmeselerdi hiçbir yerde kullanılmayan ders bile silinemezdi |

30 ve 15 AKTS sınırları tabloda tutulmaz; P3-03'teki gibi kural doğrulayıcının sabitleridir.

## 6. Bağlı görevler

- **#8 (P3-07):** Şema, kısıtlar ve seed verisi bu belgeye göre yazılır.
- **#9 (P3-08):** API'nin JSON alanları buradaki sütun adlarını kullanır (KK-07).
- **#11 (P3-10):** Kural doğrulayıcı `ders`, `ders_onkosul` ve `ders_kaydi` tablolarını okur.
- **#16 (P3-15):** Öneri geçmişi `ai_oneri` ve `ai_oneri_ders` tablolarını kullanır.
