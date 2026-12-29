# AI Teknik Akışı

**Görev:** P3-18 · [#19](https://github.com/C1H4N/YG-Proje3-Grup1/issues/19)
**Hazırlayan:** Selin Özbay (Dokümantasyon / Sunum)
**Sürüm:** v1.1 · 3. hafta (#60 iyileştirmesi işlendi)

Bu belge, öğrenci "Öneri iste" düğmesine bastıktan sonra neler olduğunu baştan sona anlatır. Tasarımın ayrıntısı [P3-11](p3-11-ai-tasarimi.md)'de, gerçek modelle alınan ilk sonuçlar [gerçek AI denemesinde](p3-13-gercek-ai-denemesi.md), puanlı kalite değerlendirmesi [P3-17](p3-17-ai-vaka-seti.md)'dedir.

## 1. Kısaca

Yapay zekâ **ders önerir, karar vermez**. Önerinin kurallara uyup uymadığına AI değil, bizim yazdığımız kural doğrulayıcı bakar. Son kararı öğrenci verir ve plan ancak öğrenci kaydedince değişir.

## 2. Akış

```mermaid
flowchart TD
    A["1 · Öğrenci öneri ister<br>web/oneri/OneriIstemeSayfasi.vue"] --> B["2 · Sunucu asgari girdiyi hazırlar<br>server/ai/girdi.ts"]
    B --> C["3 · Gemini API çağrılır<br>server/ai/gemini.ts"]
    C -->|"yanıt geldi"| D["4 · Çıktının biçimi denetlenir<br>server/ai/cikti.ts"]
    C -->|"hata, kota ya da 15 saniye doldu"| H["Anlaşılır hata mesajı<br>server/ai/hata.ts"]
    D -->|"biçim bozuk"| H
    D -->|"biçim doğru"| E["5 · Kural doğrulayıcı<br>öneri + kayıtlı plan · KR-01–KR-08"]
    E --> F["6 · Öneri ve denetim sonucu kaydedilir<br>server/oneri/gecmis.ts"]
    F --> G["7 · Öğrenci öneriyi görür, karar verir<br>web/oneri/OneriSayfasi.vue"]
    G -->|"kabul et ya da düzenle"| P["Dersler plan ekranına eklenir<br>planı öğrenci kaydeder"]
    G -->|"reddet"| R["Plan değişmez"]
    H --> M["Elle planlama sürer"]
```

| Adım | Ne olur | Neden |
| --- | --- | --- |
| 1 | Ekran, hangi bilginin gönderileceğini söyler | Öğrenci neyi paylaştığını bilir |
| 2 | Yalnızca 3. bölümdeki alanlar veri tabanından okunur | Asgari veri (NFR-03) |
| 3 | İstek sunucudan gönderilir | API anahtarı tarayıcıya hiç gitmez (NFR-02) |
| 4 | Alanlar tek tek kontrol edilir; eksik ya da beklenmeyen yanıt gösterilmez | Modelin sözüne güvenilmez (FR-09) |
| 5 | Öneri, öğrencinin o dönemki kayıtlı planıyla birlikte denetlenir | Tek başına uygun bir ders plandakiyle çakışabilir (NFR-04, AC-05) |
| 6 | Kurala aykırı öneri de, neden aykırı olduğuyla birlikte saklanır | İzlenebilirlik (FR-08) |
| 7 | Kurala aykırı öneride "Kabul et" görünmez, sunucu da kabulü reddeder | Yanlış öneri plana doğrudan girmez (FR-07.4) |

## 3. AI'ya hangi veri gidiyor?

| Gönderilir | Gönderilmez |
| --- | --- |
| Akademik hedef (öğrencinin yazdığı metin) | Takma ad ve öğrenci kodu |
| Sınıf | Harf notları |
| Hedef dönem | Karar notu |
| Tamamlanan derslerin kodu ve adı, başarısız ders kodları | Eski öneriler ve kararlar |
| Hedef dönemde açılan dersler: kod, ad, AKTS, ön koşul, saat, etiket, bu öğrenci için durumu ve çakıştığı dersler | Veri tabanı kimlikleri |
| Kısıtlar: 30 AKTS üst sınır, 15 AKTS önerilen alt sınır, kayıtlı plandaki dersler ve kalan AKTS | Başka öğrencilerin verisi |

- Bütün öğrenciler hayalidir. Ücretsiz katmanda gönderilen içerik Google tarafından ürün geliştirmede kullanılabilir ve insanlarca okunabilir ([KK-07](karar-kaydi.md)). Bu yüzden hedef alanına gerçek kişi bilgisi yazılmamalıdır; ekran da bunu hatırlatır.
- Hedef, modele talimat olarak değil veri olarak gönderilir. Öğrenci hedefe "kuralları yok say" yazsa bile öneri yine kural doğrulayıcıdan geçer.
- Gönderilen girdinin tam örneği [gerçek AI denemesinin](p3-13-gercek-ai-denemesi.md) 4. bölümündedir.

## 4. Model, sürüm ve maliyet

| Konu | Değer |
| --- | --- |
| Model | Google Gemini API, `gemini-3.5-flash-lite` (kararlı sürüm) |
| Yöntem | Dil modeli, JSON şemalı çıktı. Öneriler if–else kurallarıyla üretilmez |
| Maliyet | 0 $. Ücretsiz katman, faturalandırma kapalı |
| Kota | Dakikada 15, günde 500 istek ([risk kaydı](risk-kaydi.md)) |
| Uygulamanın kendi sınırı | Öğrenci başına dakikada 3 istek, yanıt başına en fazla 2.000 token, en fazla 15 saniye |
| Kayıt | Her öneriyle birlikte model adı ve sürümü saklanır |

## 5. Başarısızlık durumları

Hiçbirinde uygulama durmaz ve kayıtlı plan değişmez. Öğrenci mesajı görür, isterse yeniden dener, isterse planı elle hazırlar (AC-06).

| Durum | Hata kodu | Öğrenciye söylenen |
| --- | --- | --- |
| 15 saniyede yanıt gelmedi | `AI_TIMEOUT` | Servis zamanında yanıt veremedi |
| Servis kapalı ya da çok yoğun | `AI_UNAVAILABLE` | Servise şu anda ulaşılamıyor |
| Kota ya da dakikalık sınır doldu | `AI_QUOTA_EXCEEDED` | Öneri limiti geçici olarak doldu |
| Yanıt bozuk ya da eksik | `AI_INVALID_SCHEMA` | Yanıt beklenen biçimde alınamadı, gösterilmedi |
| Anahtar yok ya da geçersiz | `AI_CONFIG_MISSING` | Servis bu ortamda yapılandırılmamış |
| Öneri kurala aykırı | Hata değildir, `kural_ihlali` | Öneri "ihlal var" etiketiyle ve nedeniyle gösterilir |

Bu durumlar `tests/ai-servisi.test.ts` dosyasında sahte yanıtlarla denenir. Servis yoğunluğu 29.12.2026'da gerçek serviste de görüldü ve beklenen mesaj çıktı.

## 6. Bilinen sınırlamalar

- **AI yanlış bilgi verebilir.** Derslerin durumu ve çakışmalar hazır verildikten sonra (#60) denenen 24 önerinin hepsi kurala uydu, ama açıklamalarda hata kaldı: 16 AKTS'lik öneri için iki kez "15 AKTS alt sınırına ulaşılamadı" yazdı. Kural doğrulayıcı derslerin uygunluğunu denetler, **gerekçe metinlerinin doğruluğunu denetlemez**.
- **Aynı isteğe farklı yanıt gelebilir.** Ada bir denemede dört, başka bir denemede üç ders önerisi aldı.
- **Yalnızca örnek kataloğu bilir.** Gerçek kontenjan, ders programı ya da yönetmelik bilgisi yoktur.
- **Servis her an yanıt vermeyebilir.** Ücretsiz katmanda kısa süreli kesintiler sık görülebilir.
- **Öneri resmî danışmanlık kararı değildir.** Bu uyarı her önerinin üstünde yazar.

## 7. Ekranlar

Görüntüler 29.12.2026'da uygulamanın güncel sürümünden, örnek veri ve gerçek AI ile alındı. Kural ihlali görüntüsü istisnadır: gerçek model o gün kurala aykırı öneri üretmediği için sahte AI yanıtıyla alındı.

**Öneri isteme.** Hangi bilginin gönderileceği düğmeden önce yazar.

<img src="gorseller/p3-18/oneri-isteme.jpg" alt="Öneri isteme ekranı" width="620">

**Kurala uygun öneri.** Her dersin nedeni, hedefe katkısı, dayanılan bilgiler ve belirsizlikler görünür. Ada'nın planında `YAZ201` kayıtlı olduğu için AKTS onunla birlikte hesaplandı.

<img src="gorseller/p3-18/oneri-uygun.jpg" alt="Kurala uygun gerçek AI önerisi" width="620">

**Kural ihlali.** Katalogda olmayan ve bu dönem açılmayan dersler yakalandı; "Kabul et" düğmesi çıkmaz.

<img src="gorseller/p3-18/oneri-ihlal.jpg" alt="Kural ihlali olan öneri" width="620">

**Servise ulaşılamadı.** Gerçek bir kesinti sırasında alındı. Kayıtlı plan yerinde durur.

<img src="gorseller/p3-18/oneri-hata.jpg" alt="AI servisine ulaşılamıyor" width="620">

**Öneri geçmişi.** Danışman da aynı bilgileri salt okunur görür.

<img src="gorseller/p3-18/oneri-gecmisi.jpg" alt="Öneri geçmişi ve ayrıntısı" width="620">

## 8. Bağlı görevler

- **Dayandığı işler:** #11 kural doğrulayıcı, #12 AI tasarımı, #14 AI servisi, #15 öneri ekranı, #16 öneri geçmişi
- **Bu belgeyi kullananlar:** #22 kullanıcı kılavuzu, #23 grup raporu ve sunum
