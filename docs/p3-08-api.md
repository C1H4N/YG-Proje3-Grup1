# API

**Görev:** P3-08 · [#9](https://github.com/C1H4N/YG-Proje3-Grup1/issues/9)
**Hazırlayan:** Muhammet Cihan Bayram (Lider, geliştirici görevi)
**Sürüm:** v3.1 · 3. hafta (AI önerisi isteme ucu eklendi)

Bu belge ekranların sunucudan ne istediğini ve sunucunun ne döndürdüğünü tanımlar. Kod `server/api/` klasöründe, testleri `tests/api.test.ts` dosyasındadır. Alan adları [ER belgesindeki](p3-04-er-ve-veri-sozlugu.md) sütun adlarıyla aynıdır (KK-07).

## 1. Ortak kurallar

- Bütün adresler `/api` ile başlar. İstek ve yanıtlar JSON'dur.
- Dersler istek ve yanıtlarda `kod` ile gösterilir (`YAZ201`). Kural doğrulayıcı (#11) ve AI (#12) da aynı kodu kullanır.
- `PUT` kaydın tamamını değiştirir; eksik alan hatadır.
- `POST` ile eklenen kayıt `201` ile, silme `204` ve boş gövdeyle döner. `dogrula` kayıt eklemediği için `200` döner.
- Bütün sorgular parametrelidir. Birden çok tabloya yazan işlem tek transaction'dır.

### Demo kullanıcı

Giriş yoktur (KK-03). Ekran, seçilen kullanıcıyı her istekte `X-Demo-Kullanici` başlığıyla gönderir: `ogrenci:1` ya da `danisman`.

| Kim | Okuyabilir | Değiştirebilir |
| --- | --- | --- |
| `ogrenci:1` | Kendi verisi | Kendi verisi |
| `danisman` | Bütün öğrenciler | Hiçbir öğrencinin verisi |

Bu, gerçek bir güvenlik önlemi değildir; başlığı isteyen değiştirebilir. Amacı, bir öğrencinin planının yanlışlıkla başka öğrenci adına değişmesini önlemek ve danışman görünümünü salt okunur tutmaktır (#21'de sınanır). Demo kullanıcı listesi, yeni demo öğrenci ekleme, ders ve dönem uçları başlık istemez.

### Hatalar

```json
{ "hata": "Bilgiler kaydedilemedi.", "alanlar": { "hedef": "Hedef boş bırakılamaz." } }
```

`alanlar` yalnızca form hatalarında bulunur.

| Kod | Ne zaman |
| --- | --- |
| `400` | Eksik, hatalı ya da tanınmayan alan |
| `401` | `X-Demo-Kullanici` yok ya da geçersiz |
| `403` | Başka öğrencinin verisi ya da danışmanın değişiklik isteği |
| `404` | Kayıt ya da uç yok |
| `409` | Aynı kayıt zaten var ya da kayıt başka yerde kullanıldığı için silinemiyor |
| `500` | Beklenmeyen hata. Ayrıntı yalnızca sunucu günlüğüne yazılır |

## 2. Uçlar

### Öğrenci (FR-01)

| Yöntem | Adres | Ne yapar |
| --- | --- | --- |
| `GET` | `/api/ogrenciler` | Demo öğrencileri listeler |
| `POST` | `/api/ogrenciler` | Yeni demo öğrenci ekler; `ogrenci_kodu` sunucuda üretilir |
| `GET` | `/api/ogrenciler/:id` | Profili getirir |
| `PUT` | `/api/ogrenciler/:id` | Profili günceller |
| `DELETE` | `/api/ogrenciler/:id` | Öğrenciyi, ders kayıtlarını, planlarını ve önerilerini siler |

```json
{ "id": 1, "ogrenci_kodu": "STD-01", "takma_ad": "Ada", "seviye": 2, "hedef": "Yapay zekâ ve veri bilimi alanında uzmanlaşmak" }
```

İstekte `takma_ad` (1–40 karakter), `seviye` (1–4) ve `hedef` (1–300 karakter) gönderilir.

### Ders (FR-02)

| Yöntem | Adres | Ne yapar |
| --- | --- | --- |
| `GET` | `/api/dersler` | Kataloğu listeler |
| `POST` | `/api/dersler` | Ders ekler |
| `GET` | `/api/dersler/:id` | Dersi getirir |
| `PUT` | `/api/dersler/:id` | Dersi, ön koşullarını ve etiketlerini günceller |
| `DELETE` | `/api/dersler/:id` | Dersi siler; kayıtta, planda, öneride ya da başka bir dersin ön koşulunda kullanılıyorsa `409` |

```json
{
  "id": 6, "kod": "YAZ201", "ad": "Veri Yapıları", "akts": 6,
  "donem_tipi": "GUZ", "kategori": "cekirdek",
  "gun": "SAL", "baslangic": "09:00", "bitis": "12:00",
  "onkosul_kodlari": ["YAZ102"], "etiketler": ["algoritma"]
}
```

- `kod`, 2–5 büyük harf ve üç rakamdır. `akts` 1–30 arasındadır.
- Saati olmayan derste `gun`, `baslangic` ve `bitis` birlikte `null` olur.
- Ön koşullar döngü oluşturamaz. Kısa (A → B → A) ve uzun (A → B → C → A) döngülerin ikisi de `400` döndürür.
- Katalog küçük olduğu için arama ve süzme ekranda yapılır.

### Dönem (FR-02)

| Yöntem | Adres | Ne yapar |
| --- | --- | --- |
| `GET` | `/api/donemler` | Dönemleri eskiden yeniye listeler |
| `POST` | `/api/donemler` | Dönem ekler; `kod`, `yil` ve `tip`'ten üretilir |
| `GET` | `/api/donemler/:id` | Dönemi getirir |
| `PUT` | `/api/donemler/:id` | Dönemi günceller |
| `DELETE` | `/api/donemler/:id` | Dönemi siler; kullanılıyorsa `409` |

```json
{ "id": 7, "kod": "2026-GUZ", "yil": 2026, "tip": "GUZ", "ad": "2026-2027 Güz", "durum": "aktif" }
```

Aynı anda tek dönem `aktif` olabilir; ikincisi `409` döndürür.

### Ders kaydı (FR-03)

| Yöntem | Adres | Ne yapar |
| --- | --- | --- |
| `GET` | `/api/ogrenciler/:id/ders-kayitlari` | Ders geçmişini getirir |
| `POST` | `/api/ogrenciler/:id/ders-kayitlari` | Kayıt ekler |
| `PUT` | `/api/ogrenciler/:id/ders-kayitlari/:kayit_id` | `durum` ve `sonuc` alanlarını günceller |
| `DELETE` | `/api/ogrenciler/:id/ders-kayitlari/:kayit_id` | Kaydı siler |

```json
{ "id": 4, "ders_kodu": "YAZ102", "ders_adi": "Nesne Yönelimli Programlama", "akts": 6, "donem_id": 6, "donem_kodu": "2026-BAHAR", "durum": "tamamlandi", "sonuc": "CB" }
```

Eklerken `ders_kodu`, `donem_id`, `durum` ve `sonuc` gönderilir. `durum`: `tamamlandi`, `basarisiz` ya da `devam_ediyor`. `sonuc`, duruma uygun harf notudur; devam eden derste `null` olur. Planlanan dersler buradan değil plandan okunur.

### Dönem planı (FR-04, FR-05)

| Yöntem | Adres | Ne yapar |
| --- | --- | --- |
| `GET` | `/api/ogrenciler/:id/planlar/:donem_id` | Planı ve kural denetimini getirir |
| `PUT` | `/api/ogrenciler/:id/planlar/:donem_id` | Planı verilen ders listesiyle kaydeder; yoksa oluşturur |
| `DELETE` | `/api/ogrenciler/:id/planlar/:donem_id` | Planı siler |
| `POST` | `/api/ogrenciler/:id/planlar/:donem_id/dogrula` | Kaydetmeden denetler; ders ekleyip çıkarırken kullanılır |

`PUT` ve `dogrula` isteği:

```json
{ "ders_kodlari": ["YAZ201", "YAZ202", "VER201"] }
```

`GET` ve `PUT` yanıtı:

```json
{
  "id": 1, "ogrenci_id": 1, "donem_id": 7,
  "guncellenme_zamani": "2026-12-22 11:05:00",
  "dersler": [
    { "kod": "VER201", "ad": "Veri Tabanı Sistemleri", "akts": 6 },
    { "kod": "YAZ201", "ad": "Veri Yapıları", "akts": 6 },
    { "kod": "YAZ202", "ad": "Web Programlama", "akts": 5 }
  ],
  "dogrulama": {
    "gecerli": false, "toplam_akts": 17, "maksimum_akts": 30,
    "hatalar": [
      { "kural_id": "KR-06", "onem": "HATA", "ders_kodlari": ["YAZ201", "YAZ202"], "mesaj": "YAZ201 ve YAZ202 dersleri SAL 10:00-12:00 aralığında çakışıyor." }
    ],
    "uyarilar": [],
    "kontrol_edilen_kurallar": ["KR-01", "KR-02", "KR-03", "KR-04", "KR-05", "KR-06", "KR-07", "KR-08"]
  }
}
```

- Henüz plan yoksa `GET` yine `200` döner: `id` ve `guncellenme_zamani` `null`, `dersler` boştur.
- `dersler` ders koduna göre sıralanır. Bütün dersler çıkarılıp boş plan kaydedilebilir.
- `dogrula` yalnızca `dogrulama` nesnesini döndürür.
- `dogrulama`, kural doğrulayıcının (#11) çıktısıdır ve saklanmaz, her okumada hesaplanır. KR-02 bulgusunda ayrıca `eksik_onkosul_kodlari` listesi bulunur.
- Kural hatası olan plan da kaydedilir; `gecerli: false` döner.
- Katalogda olmayan ya da tekrarlanan ders kodu `PUT`'ta `400` döndürür, çünkü kaydedilemez. `dogrula` aynı durumda KR-01 ya da KR-04 bildirir.

### AI önerisi isteme (FR-06, FR-09 · #14)

| Yöntem | Adres | Ne yapar |
| --- | --- | --- |
| `POST` | `/api/ogrenciler/:id/oneriler` | Seçilen dönem için AI önerisi üretir, kurallara göre denetler ve geçmişe kaydeder. Planı değiştirmez |

İstek: `{ "donem_id": 7 }`. Yanıt, [P3-11'deki](p3-11-ai-tasarimi.md) sarmalayıcıdır:

- `durum`, kurala uygun öneride `dogrulandi`, aykırı öneride `kural_ihlali` olur. İkisi de `200` döner; ihlalde `kullanici_mesaji` doludur.
- Öneri, dönemin kayıtlı planındaki derslerle birlikte denetlenir. `toplam_akts` de bu toplamdır.
- AI yanıt veremezse `hata_kodu` ve `kullanici_mesaji` döner: `AI_TIMEOUT` (`504`), `AI_UNAVAILABLE` ve `AI_CONFIG_MISSING` (`503`), `AI_QUOTA_EXCEEDED` (`429`), `AI_INVALID_SCHEMA` (`502`). Ortak `hata` alanı da aynı mesajı taşır.
- Öğrenci dakikada en fazla 3 öneri isteyebilir ve ilk istek bitmeden ikincisini gönderemez. Aşılınca `AI_QUOTA_EXCEEDED` döner.
- Süre sınırı 15 saniyedir. Otomatik yeniden deneme yoktur; böylece bir tıklama en fazla bir AI isteği harcar.

### Bu görevin dışındaki uçlar

İçeriklerini ilgili görev tanımlar.

| Adres | Görev |
| --- | --- |
| `GET /api/ogrenciler/:id/oneriler` | Öneri geçmişi (#16) |
| `PUT /api/ogrenciler/:id/oneriler/:oneri_id/karar` | Kabul, ret ya da düzenleme kararı (#16) |

## 3. Hangi ekran hangi ucu kullanır

Ekran kodları [wireframe belgesindendir](p3-06-wireframe.md).

| Ekran | Uçlar |
| --- | --- |
| E1 Kullanıcı seçimi | `GET` ve `POST /ogrenciler` |
| E2 Pano | Profil, ders kayıtları, dönemler, plan, öneri geçmişi |
| E3 Profil | `GET` ve `PUT /ogrenciler/:id` |
| E4 Geçmiş | Ders kayıtları, plan |
| E5 Plan | `GET /dersler`, planın dört ucu |
| E6, E7 Öneri | #14 ve #16'nın uçları |
| E8 Danışman | E2–E7'nin yalnızca `GET` uçları |
| Ders ve dönem yönetimi (`/yonetim`, #9) | `/dersler` ve `/donemler` uçlarının tamamı |

## 4. Alınan kararlar

| No | Soru | Karar | Nerede |
| --- | --- | --- | --- |
| 1 | Kural hatası olan plan kaydedilebilir mi? | Evet, `gecerli: false` ile döner ve ekranda "Kurala uymuyor" yazar | P3-02, FR-04.1 (PR #28) |
| 2 | Önerilen dersler, önerinin dönemi ve `planlandi` durumu nerede tutulur? | `ai_oneri_ders` tablosunda; `ai_oneri.donem_id` alanında; ayrıca tutulmaz, plandan okunur | ER belgesi, 5. bölüm (PR #32) |
| 3 | Öğrenci silinince kayıtları ne olur? | Ders kayıtları, planları ve önerileri de silinir (`ON DELETE CASCADE`) | ER belgesi, 5. bölüm (PR #32) |
| 4 | Kabul edilen öneri planı değiştirir mi? | Karar ucu planı değiştirmez. Dersler ekranda plana eklenir, öğrenci kaydedince `PUT` ile yazılır | P3-02, FR-07.5 (PR #28) |

## 5. Bağlı görevler

- **#8 (P3-07):** Uçların okuyup yazdığı şema
- **#10 (P3-09):** Planlama ekranları bu uçları çağırır
- **#11 (P3-10):** `dogrulama` nesnesini üreten kural doğrulayıcı
- **#13 (P3-12), #21 (P3-20):** Uçların ve demo kullanıcı kuralının testleri
