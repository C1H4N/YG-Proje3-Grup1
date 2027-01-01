# Demo Senaryosu

**Görev:** P3-22 · [#23](https://github.com/C1H4N/YG-Proje3-Grup1/issues/23)
**Hazırlayan:** Selin Özbay (Dokümantasyon / Sunum)
**Sürüm:** v1 · 4. hafta (prova öncesi; konuşmacı dağılımı ekip onayına açık)

Bu senaryo web, veri tabanı ve yapay zekâ zincirini yaklaşık 10 dakikada gösterir. AI servisi yanıt vermezse kullanılacak yedek akış 4. bölümdedir.

## 1. Sunum planı

| Sıra | Konuşan | Konu | Süre |
| --- | --- | --- | --- |
| 1 | Selin | Problem, kullanıcılar ve uygulamanın amacı | 1 dk |
| 2 | Elanur | Gereksinimler ve kurallar · demo adım 1–3 | 2,5 dk |
| 3 | Cihan | Mimari ve AI akışı · demo adım 4–5 | 2,5 dk |
| 4 | Sena | Veri tabanı, testler ve AI değerlendirmesi · demo adım 6 | 2,5 dk |
| 5 | Selin | Danışman görünümü, sınırlar ve kapanış · demo adım 7 | 1,5 dk |

Herkes kendi yaptığı işi kendi cümleleriyle anlatır ve ilgili PR'ını gösterebilir.

## 2. Hazırlık

Demodan en geç 30 dakika önce, sunumda kullanılacak bilgisayarda:

- [ ] `main` güncel ve `npm run kontrol` geçiyor
- [ ] `npm run db:sifirla` çalıştırıldı (**yerel planları ve önerileri siler**)
- [ ] `.env` içinde çalışan bir `AI_API_KEY` var; dosya ekranda **açık değil**
- [ ] `npm run dev` çalışıyor, http://localhost:5173 açılıyor
- [ ] **Yedek öneri alındı:** Ada için bir öneri istendi, **karar verilmedi**; Öneriler sayfasında "Karar bekliyor" yazıyor. İçinde `YAZ202` varsa yeniden istenir, çünkü demoda plana eklenen `YAZ201` ile çakışır
- [ ] `data/app.db`, DB Browser for SQLite'ta salt okunur açık
- [ ] Ekran görüntüleri ve slaytlar çevrimdışı açılabiliyor
- [ ] Bildirimler kapalı, tarayıcı yakınlaştırması arkadan okunacak kadar büyük

## 3. Demo adımları

| No | Yapılan | Beklenen | Gösterdiği |
| --- | --- | --- | --- |
| 1 | Açılışta **Ada**'yı seç, **Plan**'ı aç | 2. sınıf öğrencisinin boş planı ve ders kataloğu | FR-01, FR-03 |
| 2 | **YAZ201** ve **YAZ202** ekle | "Ders saatleri çakışıyor", plan **Kurala uymuyor** olur | FR-05, KR-06 |
| 3 | **YAZ202**'yi çıkar, **Planı kaydet**, sayfayı yenile | Plan geçerli, "Dönem yükü düşük" uyarısı kalır; `YAZ201` yenilemeden sonra da durur | FR-04, AC-01 |
| 4 | **AI önerisi al** → **Öneri iste** | En fazla 15 saniyede gerekçeli dersler ve kural denetimi sonucu | FR-06, FR-07, AC-04 |
| 5 | Bir dersin nedenini oku, **Kabul et**, **Planı kaydet** | Dersler önce plana eklenir, kaydedince kalıcı olur | FR-07, FR-08 |
| 6 | DB Browser'da `ai_oneri` ve `donem_plani_detay` tablolarını yenile | Öneri, kural sonucu, karar ve plandaki dersler görünür | FR-08, AC-07 |
| 7 | **Değiştir** → **Danışman olarak devam et** → Ada | Plan ve öneri geçmişi salt okunur | FR-10 |

**Vakit kalırsa:** Irmak'ı seç ve **YAZ201** ekle. Ön koşulu `YAZ102` tamamlanmadığı için `KR-02` hatası çıkar (AC-02).

**Söylenmesi gerekenler:**

- Uygulamadaki öğrenciler, dersler ve kurallar örnektir.
- AI ders önerir, kural doğrulayıcı denetler, kararı öğrenci verir.
- AI'nın önerdiği dersler her seferinde değişebilir; slayttaki ekrandan farklı olması hata değildir.
- AI'nın açıklamaları yanlış olabilir. Kural doğrulayıcı derslere bakar, açıklama metinlerine bakmaz.

**Kurala aykırı AI önerisi** canlı olarak istenerek üretilemez. Sorulursa [ekran görüntüsü](gorseller/p3-18/oneri-ihlal.jpg) gösterilir ve bunun sahte bir AI yanıtıyla alındığı söylenir.

## 4. Yedek akış

Ücretsiz AI servisi yoğun saatlerde geçici hata verebiliyor (R-01). Değerlendirme sırasında 43 isteğin 19'u böyle döndü.

| Durum | Ne yapılır |
| --- | --- |
| İlk istek hata verdi | Mesaj gösterilir: "AI'ya ulaşılamadığında uygulama durmaz." Birkaç saniye sonra **Tekrar dene** |
| İkinci istek de hata verdi | **Öneriler** sayfasından hazırlıkta alınan öneri açılır ve 5. adım onunla yapılır. Önerinin önceden alındığı söylenir |
| Yedek öneri de yok | **Planı elle hazırla** ile `VER201` ve `IST201` eklenip kaydedilir (AC-06). Öneri ekranı [görüntüden](gorseller/p3-18/oneri-uygun.jpg) anlatılır |
| Dakikalık sınır doldu | Öğrenci başına dakikada 3 istek sınırı anlatılır, bir dakika beklenir |
| Uygulama açılmıyor | İkinci bir üyenin hazır bilgisayarına geçilir |

## 5. Prova kaydı

En az bir prova yapılır ve sonucu buraya yazılır. Hedef: 05.01.2027.

| Tarih | Katılanlar | Süre | AI yanıtı | Düzeltilecekler |
| --- | --- | --- | --- | --- |
| | | | | |
