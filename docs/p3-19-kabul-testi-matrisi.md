# Kabul Testi Matrisi

**Görev:** P3-19 · [#20](https://github.com/C1H4N/YG-Proje3-Grup1/issues/20)
**Hazırlayan:** Sena Çakmak (Test/Kalite)
**Sürüm:** v1 · 4. hafta

Bu belge her gereksinimi (FR-01–FR-10) ve kabul kriterini (AC-01–AC-08) en az bir teste bağlar ve sonuçları gösterir.

## 1. Özet

| Deneme | Geçen | Kalan |
| --- | --- | --- |
| Otomatik testler (`npm run kontrol`) | 246 | 0 |
| Ekranda uçtan uca akış (U-01–U-16) | 16 | 0 |

- FR-01–FR-10 ve AC-01–AC-08'in hepsi geçti. AC-04'ün gerçek AI kanıtı 29.12.2026 tarihli çalıştırmadan gelir; bu denemede gerçek AI çağrılmadı.
- **Açık kritik kusur yok.** Açık kalan üç konu 5. bölümdedir.

## 2. Nasıl denendi

- **Tarih ve sürüm:** 02.01.2027 · `main`, `ec4d480`. 246. test bu görevle eklenen `tests/kabul.test.ts` dosyasıdır.
- **Ortam:** Linux, Node.js 26.15.1, Chrome 159; 1280×720 ve 390×844
- **Kurulum:** Repo boş bir klasöre yeniden indirildi. `npm ci`, `npm run db:sifirla` ve `npm run kontrol` `.env` dosyası olmadan çalıştırıldı.
- **AI:** Ekran denemelerinde AI servisinin yerine sahte yanıt veren bir ara katman kondu. Kural dışı öneri ve servis kesintisi ancak böyle istenerek üretilebilir.
- Testleri Claude (yapay zekâ) yazdı ve çalıştırdı.

## 3. Gereksinim–test eşleştirmesi

"U" ile başlayanlar 4. bölümdeki ekran denemeleridir. Sonuçların hepsi 02.01.2027 ve `ec4d480` içindir.

### İşlevsel gereksinimler

| Kimlik | Gereksinim | Otomatik test | Ekran | Sonuç |
| --- | --- | --- | --- | --- |
| FR-01 | Akademik profil | `api.test.ts` öğrenci | U-01, U-02 | Geçti |
| FR-02 | Ders, dönem, AKTS ve ön koşul yönetimi | `api.test.ts` ders ve dönem, `sema.test.ts`, `seed.test.ts` | – | Geçti |
| FR-03 | Tamamlanan, kalınan ve planlanan dersler | `api.test.ts` ders kaydı, `web.test.ts` | U-03 | Geçti |
| FR-04 | Dönem planı | `api.test.ts` dönem planı | U-04, U-05 | Geçti |
| FR-05 | Kural denetimi | `kurallar.test.ts`, `plan-denetimi.test.ts` | U-04, U-12, U-13 | Geçti |
| FR-06 | AI önerisi | `ai-servisi.test.ts` öneri isteme | U-06 | Geçti |
| FR-07 | Tavsiye, kabul, ret ve düzenleme | `oneri-gecmisi.test.ts`, `web.test.ts` | U-06, U-07, U-09–U-11 | Geçti |
| FR-08 | Öneri ve kararın saklanması | `oneri-gecmisi.test.ts` | U-08 | Geçti |
| FR-09 | Güvenli hata akışı | `ai-servisi.test.ts`, `ai-celiski.test.ts` | U-14 | Geçti |
| FR-10 | Öğrenci ve danışman görünümü | `api.test.ts` demo kullanıcı, `oneri-gecmisi.test.ts` | U-15 | Geçti |

### Kabul kriterleri

`kabul.test.ts`, AC-01–AC-07'yi tek akışta ayrıca dener.

| Kimlik | Beklenen | Kanıt | Sonuç |
| --- | --- | --- | --- |
| AC-01 | Plan, sayfa yenilenince kalır | `api.test.ts` (AC-01), U-05 | Geçti |
| AC-02 | Eksik ön koşul uyarı verir | `kurallar.test.ts` (AC-02), U-12 | Geçti |
| AC-03 | 30 AKTS'yi aşan plan işaretlenir | `kurallar.test.ts` (AC-03), U-13 | Geçti |
| AC-04 | AI gerekçeli ve hedefle ilgili öneri verir | `ai-servisi.test.ts` (AC-04), U-06; gerçek AI: [P3-13](p3-13-gercek-ai-denemesi.md), [P3-17](p3-17-ai-vaka-seti.md) | Geçti |
| AC-05 | Yanlış öneriyi kural denetimi yakalar | `ai-celiski.test.ts` Ç-01–Ç-12, U-09 | Geçti |
| AC-06 | AI kapalıyken elle planlama sürer | `ai-celiski.test.ts` B-01–B-06, U-14 | Geçti |
| AC-07 | Öneri ve karar geri okunur | `oneri-gecmisi.test.ts` (AC-07), U-08 | Geçti |
| AC-08 | Temiz kurulum çalışır, repoda anahtar yoktur | 2. bölümdeki kurulum; anahtar taraması #21'de | Geçti |

### İşlevsel olmayan gereksinimler

| Kimlik | Kanıt | Sonuç |
| --- | --- | --- |
| NFR-01 | U-16. Uyarılar renkten başka "Hata", "Uyarı" ve "Tavsiye" yazılarıyla da ayrılıyor | Geçti |
| NFR-02, NFR-03 | #21 (P3-20) | #21'de |
| NFR-04 | `ai-celiski.test.ts`, U-09 | Geçti |
| NFR-05 | `ai-celiski.test.ts` B-01–B-06, U-14 | Geçti |
| NFR-06 | `ai-servisi.test.ts` (AC-04), U-06 | Geçti |

## 4. Ekranda uçtan uca akış

| No | Yapılan | Görülen | Sonuç |
| --- | --- | --- | --- |
| U-01 | Deniz'in hedefi değiştirildi, sayfa yenilendi | Yeni hedef duruyor | Geçti |
| U-02 | Hedef boş bırakılıp kaydedildi | "Hedef boş bırakılamaz"; eski hedef duruyor | Geçti |
| U-03 | Ada'nın geçmişi açıldı | 5 tamamlanan ders, 27 AKTS; dört durum ayrı sekmede | Geçti |
| U-04 | `YAZ201` ve `YAZ202` eklendi | Çakışma hatası, "Kurala uymuyor" | Geçti |
| U-05 | `YAZ202` çıkarıldı, plan kaydedildi, sayfa yenilendi | `YAZ201` planda duruyor | Geçti |
| U-06 | AI önerisi istendi | "Tavsiye" uyarısı, ders başına neden ve hedefe katkı, dayanak, belirsizlik | Geçti |
| U-07 | Öneri kabul edildi, plan kaydedildi | `VER201` ve `IST201` plana eklendi, `YAZ201` durdu | Geçti |
| U-08 | Öneri sayfası yeniden açıldı | "Kabul edildi" yazıyor, karar düğmeleri yok; geçmişte de görünüyor | Geçti |
| U-09 | AI, ön koşulu eksik `YAZ301`'i önerdi | "İhlal var", `KR-02`; **Kabul et** düğmesi yok | Geçti |
| U-10 | Bu öneride **Düzenle** seçildi | Ders plan ekranında açıldı ve "Kurala uymuyor" yazdı | Geçti |
| U-11 | Irmak bir öneriyi reddetti | Karar kayıtlı, plan boş kaldı | Geçti |
| U-12 | Irmak'ın planına `YAZ201` eklendi | `YAZ102` eksik uyarısı | Geçti |
| U-13 | Ege'nin planına katalogdaki bütün dersler eklendi | AKTS sınırı aşıldı, "Kurala uymuyor" | Geçti |
| U-14 | AI servisi kapatıldı, öneri istendi, plan elle yapıldı | Anlaşılır hata mesajı; plan kaydedildi ve yenilemeden sonra durdu | Geçti |
| U-15 | Danışman olarak Ada açıldı | Plan ve iki öneri görünüyor; değiştirme düğmesi yok | Geçti |
| U-16 | Sayfalar 1280 ve 390 piksel genişlikte açıldı | Yatay taşma yok | Geçti |

**Uygun öneri (U-06)**

![Kurala uygun AI önerisi](gorseller/p3-19/oneri-uygun.jpg)

**Kural dışı öneri (U-09)**

![Kural ihlali olan AI önerisi, Kabul et düğmesi yok](gorseller/p3-19/oneri-ihlal.jpg)

**AI kapalı (U-14)**

![AI önerisi alınamadı mesajı](gorseller/p3-19/ai-hata.jpg)

**Danışman görünümü (U-15)**

![Danışman görünümünde plan ve öneri geçmişi](gorseller/p3-19/danisman.jpg)

## 5. Kusurlar

**Açık kritik kusur yok.** Testlerde daha önce bulunan üç kusur düzeltildi: #44 (PR #51), #48 (PR #55), #49 (PR #54).

| Açık konu | Önem | Ne yapılıyor |
| --- | --- | --- |
| AI'nın açıklama metni yanlış bilgi içerebilir. Kural denetimi derslere bakar, metne bakmaz. İyileştirmeden (PR #61) sonra açıklamalar yeniden puanlanmadı | Orta | Ekranda "Tavsiye" uyarısı var; [P3-17](p3-17-ai-vaka-seti.md) |
| Ücretsiz AI servisi yoğunken yanıt vermeyebiliyor (29.12.2026'da 43 isteğin 19'u) | Orta | Elle planlama çalışıyor; demoda [yedek akış](demo-senaryosu.md) var |
| Geliştirme paketi `minimatch`'te güvenlik uyarısı. Çalışan uygulamada kullanılmıyor | Düşük | [#66](https://github.com/C1H4N/YG-Proje3-Grup1/issues/66) |

## 6. Denenmeyenler

- Gerçek AI servisi bu denemede çağrılmadı.
- Firefox, Safari ve gerçek telefon denenmedi; mobil görünüm Chrome'da 390 piksel genişlikle denendi.
