# Kural Çelişkisi ve Geçersiz Öneri Testleri

**Görev:** P3-16 · [#17](https://github.com/C1H4N/YG-Proje3-Grup1/issues/17)
**Hazırlayan:** Sena Çakmak (Test/Kalite)
**Sürüm:** v1 taslak · 3. hafta

Bu rapor, AI yanlış ya da bozuk yanıt verdiğinde veya hiç yanıt vermediğinde sistemin ne yaptığını gösterir.

## 1. Özet

| Bölüm | Deneme | Beklenen gibi | Kusur |
| --- | --- | --- | --- |
| Kural dışı öneri (Ç-01–Ç-12) | 12 | 10 | 2 (HATA-02) |
| AI yanıt veremiyor (B-01–B-06) | 6 | 6 | 0 |
| Bozuk ya da şemaya uymayan çıktı (S-01–S-17) | 17 | 14 | 3 (HATA-03) |
| Ekran, AI kapalı | 5 | 5 | 0 |

- **AC-05:** Kendi içinde kural dışı olan öneri yakalanıyor. Plandaki dersle çelişen öneri ise işaretlenmiyor (HATA-02).
- **AC-06:** AI kapalıyken elle planlama çalışıyor.
- **FR-09:** Hiçbir bozuk çıktıda uygulama çökmedi. Üç durumda AI mesajı yerine genel hata mesajı dönüyor (HATA-03).

## 2. Nasıl denendi

- **Kod:** `p3-13-ai-oneri-servisi` dalı, `54acbdb` (PR #47)
- **Ortam:** Windows 11, Node.js 26; veri `server/db/seed.sql`
- **Otomatik testler:** `tests/ai-celiski.test.ts`. Yanıtlar sahtedir, gerçek AI servisine istek gönderilmez. Sahte AI her öneride "kurallara uygun" der; sistemin bu söze güvenmediği de böylece denenir.
- **Ekran:** Uygulama anahtarsız ve geçici bir veri tabanıyla açıldı. Testleri ve ekran denemelerini Claude (yapay zekâ) yazdı ve çalıştırdı.
- `tests/ai-servisi.test.ts` içindeki testler (#14) burada tekrar sayılmadı.

Gerçek AI'nın ne sıklıkla kural dışı öneri verdiği burada değil, [P3-17'de](p3-17-ai-vaka-seti.md) ölçülür.

## 3. Kural dışı öneri (AC-05, NFR-04)

Ç-01–Ç-07'de dört şeye bakılır: öneri `kural_ihlali` olur, doğru kural yazar, "Kabul et" isteği `409` ile reddedilir ve plan değişmez.

| No | AI'nın önerisi | Beklenen | Sonuç |
| --- | --- | --- | --- |
| Ç-01 | Ada'ya katalogda olmayan `YAZ999` | `KR-01` | Geçti |
| Ç-02 | Irmak'a `YAZ201`; ön koşulu `YAZ102`'den kalmış | `KR-02` | Geçti |
| Ç-03 | Ada'ya `YAZ301` ve aynı dönemde onun ön koşulu `YAZ201` | `KR-02` | Geçti |
| Ç-04 | Ege'ye 32 AKTS | `KR-03` | Geçti |
| Ç-05 | Aynı ders iki kez | `KR-04` | Geçti |
| Ç-06 | Saatleri çakışan `YAZ201` ve `YAZ202` | `KR-06` | Geçti |
| Ç-07 | Güzde açılmayan `YAZ204` | `KR-07` | Geçti |
| Ç-08 | Ada'nın geçtiği `YAZ101` | Engellenmez, `KR-05` uyarısı | Geçti |
| Ç-09 | Kuzey'e tam 30 AKTS | Kurala uygun | Geçti |
| Ç-10 | Planında `YAZ202` olan Ada, `YAZ201` önerisini kabul edip planına ekliyor | Plan denetimi `KR-06` verir | Geçti |
| Ç-11 | Planında `YAZ202` olan Ada'ya `YAZ201` | Öneri `KR-06` ile işaretlenir | **Kaldı** (HATA-02) |
| Ç-12 | Planında 26 AKTS olan Ege'ye 6 AKTS'lik `YAZ101` | Öneri `KR-03` ile işaretlenir | **Kaldı** (HATA-02) |

## 4. AI yanıt veremiyor (AC-06, NFR-05)

B-01–B-04'te hatadan sonra plan denetlendi, kaydedildi, okundu ve silindi.

| No | Durum | Beklenen | Sonuç |
| --- | --- | --- | --- |
| B-01 | API anahtarı yok | `AI_CONFIG_MISSING` | Geçti |
| B-02 | Bağlantı yok | `AI_UNAVAILABLE` | Geçti |
| B-03 | Kota dolu | `AI_QUOTA_EXCEEDED` | Geçti |
| B-04 | Süre doldu | `AI_TIMEOUT` | Geçti |
| B-05 | İlk istek hata verdi, öğrenci yeniden istedi | İkinci istek çalışır | Geçti |
| B-06 | Yanıtın yarısı geldi, gerisi gelmedi | Beklemez, `AI_TIMEOUT` | Geçti |

### Ekranda (AI kapalı)

| Deneme | Sonuç |
| --- | --- |
| Öneri isteği `503` ve Türkçe mesaj döndürür (istek API'ye gönderildi) | Geçti |
| Ada `VER201`, `YAZ201` ve `YAZ202` ekler: "Kurala uymuyor", `KR-06` görünür | Geçti |
| `YAZ202` çıkar, `IST201` eklenir: "Kurala uygun", plan kaydedilir | Geçti |
| Sayfa yenilenir: üç ders durur | Geçti |
| Veri tabanına sahte bir kural dışı öneri eklenir: Öneriler sayfası "ihlal var" yazar, `KR-01` ve `KR-02` nedenini gösterir | Geçti |

## 5. Bozuk çıktı (FR-09)

S-01–S-14'te yanıt `AI_INVALID_SCHEMA` (`502`) olur, öneri kaydedilmez ve plan elle kaydedilebilir.

| No | AI'nın çıktısı | Sonuç |
| --- | --- | --- |
| S-01–S-05 | Düz metin, kod bloğu içinde JSON, yarım JSON, `null`, liste | Geçti |
| S-06, S-07 | Ders listesi yerine metin, ders nesnesi yerine yalnızca kod | Geçti |
| S-08 | 11 ders (sınır 10) | Geçti |
| S-09–S-11 | Sayı olan ders kodu, boş gerekçe, tanımsız öncelik | Geçti |
| S-12–S-14 | 1000 karakteri aşan metin, metin olan `resmi_karar_mi`, eksik uyarı alanı | Geçti |
| S-15–S-17 | Servis yanıtının kendisi bozuk: `null` gövde, `null` hata gövdesi, liste olmayan `parts` | Çökmedi ama AI hata kodu dönmedi: **Kaldı** (HATA-03) |

## 6. Bulunan kusurlar

| No | Kusur | Önem | Issue |
| --- | --- | --- | --- |
| HATA-02 | Öneri, plandaki derslerle birlikte denetlenmiyor. Plandaki dersle çakışan ya da birlikte 30 AKTS'yi aşan öneri "kurallara uygun" görünüyor ve kabul edilebiliyor. Ders plana eklenince plan denetimi hatayı yakalıyor (Ç-10) | Orta | [#48](https://github.com/C1H4N/YG-Proje3-Grup1/issues/48) |
| HATA-03 | AI servisinin yanıt gövdesi beklenmedik biçimdeyse `AI_INVALID_SCHEMA` yerine `500` ve "Beklenmeyen bir hata oluştu." dönüyor. Öğrenci elle devam edebileceğini öğrenmiyor. Bilgi sızmıyor, uygulama çalışıyor | Düşük | [#49](https://github.com/C1H4N/YG-Proje3-Grup1/issues/49) |

Bu beş durum testlerde `test.fails` ile işaretlidir. Kusur düzelince test kırılır ve işaretin kaldırılması gerektiği anlaşılır.

## 7. Denenmeyenler

- "Yeni öneri iste" ve "Kabul et" düğmeleri henüz ekranda yok (#15). AI hata mesajının ekranda görünüşü o zaman denenecek.
