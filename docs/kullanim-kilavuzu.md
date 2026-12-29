# Kullanım Kılavuzu

**Görev:** P3-21 · [#22](https://github.com/C1H4N/YG-Proje3-Grup1/issues/22)
**Hazırlayan:** Selin Özbay (Dokümantasyon / Sunum)
**Sürüm:** v1 · 4. hafta

Bu kılavuz uygulamayı ilk kez kullanan biri içindir. Kurulum için [README](../README.md#kurulum)'ye bakın.

> **Önemli:** Uygulamadaki öğrenciler, dersler ve kurallar örnektir. Öneriler tavsiyedir, **resmi akademik danışmanlık kararı değildir.**

## 1. Uygulama ne işe yarar?

- **Öğrenci** ders geçmişini görür, dönem planını hazırlar ve isterse yapay zekâdan ders önerisi alır.
- **Akademik danışman** öğrencilerin planını ve öneri geçmişini görür, değiştiremez.
- **Kural denetimi** ön koşul, AKTS sınırı, saat çakışması gibi hataları anında söyler.

Giriş ve parola yoktur. Açılış sayfasında hayalî bir öğrenci ya da danışman seçersiniz.

## 2. Örnek senaryo: Ada dönemini planlıyor

Senaryo `npm run db:sifirla` ile yüklenen örnek veriyle başlar.

### Adım 1 · Öğrenciyi seç

Açılış sayfasında **Ada**'nın yanındaki **Seç** düğmesine basın.

<img src="gorseller/p3-21/kullanici-secimi.jpg" alt="Kullanıcı seçimi" width="620">

### Adım 2 · Plana ders ekle

Üstteki menüden **Plan**'ı açın. Ders kataloğunda **YAZ201** ve **YAZ202** için **Ekle**'ye basın. İkisi de Salı 10:00-12:00 arasında olduğu için uygulama "Ders saatleri çakışıyor" der ve planı **Kurala uymuyor** diye işaretler.

<img src="gorseller/p3-21/cakisma.jpg" alt="Saatleri çakışan iki ders" width="620">

**YAZ202** için **Çıkar**'a, sonra **Planı kaydet**'e basın. "Dönem yükü düşük" uyarısı kalır; bu bir hata değildir, plan geçerlidir.

> Kurala uymayan bir planı da kaydedebilirsiniz. İşareti üzerinde kalır, danışman da görür.

### Adım 3 · Yapay zekâdan öneri iste

**AI önerisi al**'a basın. Sayfa hangi bilgilerin gönderileceğini söyler. **Öneri iste** dedikten sonra yanıt genellikle 3-11 saniyede gelir, en fazla 15 saniye beklenir.

<img src="gorseller/p3-18/oneri-uygun.jpg" alt="Yapay zekânın önerdiği dersler" width="620">

Her dersin altında **neden önerildiği** ve **hedefinize katkısı** yazar. Yapay zekâ her seferinde farklı dersler önerebilir; sizdeki sonuç buradakinden farklı olabilir.

### Adım 4 · Kararını ver

| Düğme | Ne olur |
| --- | --- |
| **Kabul et** | Dersler plan ekranına eklenir |
| **Düzenle** | Dersler plan ekranında açılır, istediğinizi çıkarıp başka ders eklersiniz |
| **Reddet** | Planınız değişmez |

Karar bir kez verilir. Kurala uymayan öneride **Kabul et** görünmez.

**Kabul et**'e basın. Dersler plana eklenir ama **henüz kaydedilmez**. **Planı kaydet**'e basınca plan tamamlanır.

<img src="gorseller/p3-21/plan.jpg" alt="Kaydedilmiş dönem planı" width="620">

### Adım 5 · Sonucu gör

**Pano** planınızı, tamamladığınız dersleri ve son öneriyi birlikte gösterir. Eski önerileriniz ve kararlarınız **Öneriler** sayfasındadır.

<img src="gorseller/p3-21/pano.jpg" alt="Öğrenci panosu" width="620">

### Adım 6 · Danışman olarak bak

Sağ üstteki **Değiştir**'e, sonra **Danışman olarak devam et**'e basın. Soldan Ada'yı seçince planı ve öneri geçmişi açılır. Hiçbir şey değiştirilemez.

<img src="gorseller/p3-21/danisman.jpg" alt="Danışman görünümü" width="620">

## 3. Diğer işlemler

| Ne yapmak istiyorum? | Nasıl |
| --- | --- |
| Hedefimi ya da sınıfımı değiştirmek | Sağ üstte adınızın yanındaki **Profil** |
| Geçmiş derslerimi görmek | **Geçmiş**. Tamamlanan, başarısız, devam eden ve planlanan dersler ayrı süzülür |
| Yeni bir hayalî öğrenci eklemek | Açılış sayfasında **Yeni demo öğrenci**. Ders geçmişi boş başlar |
| Ders ya da dönem eklemek, düzenlemek | Açılış sayfasında **Ders ve dönem yönetimi**. Değişiklik bütün öğrencileri etkiler |

**Kural mesajları:** "Hata" planı geçersiz yapar, "Uyarı" yalnızca bilgi verir. Hatanın nedeni sayfanın üstünde ve ilgili dersin altında yazar.

## 4. Yapay zekâ hakkında bilmeniz gerekenler

**Yaptığı:** Hedefinize, geçmişinize ve o dönem açılan derslere bakıp gerekçeli öneri yazar.

**Yapmadığı:**
- Planınızı değiştirmez, sizin yerinize karar vermez.
- Kurallara uygunluğu belirlemez; bunu ayrı çalışan kural denetimi yapar.
- Gerçek kontenjanı, ders programını ya da üniversitenizin yönetmeliğini bilmez.

**Sınırları:**
- **Yanılabilir.** Kural denetimi derslerin uygunluğuna bakar, ama yapay zekânın yazdığı açıklamaların doğruluğunu denetlemez. Açıklamaları okuyup kendiniz değerlendirin.
- **Her zaman yanıt vermeyebilir.** Servis yoğunsa mesaj çıkar. Birkaç saniye bekleyip **Tekrar dene**'ye basın ya da **Planı elle hazırla** ile devam edin; planınız kaybolmaz.
- **Dakikada en fazla üç öneri** isteyebilirsiniz.

**Gizlilik:** Hedefiniz, sınıfınız, geçtiğiniz ve kaldığınız dersler, kayıtlı planınız ve dönemin ders listesi Google'ın yapay zekâ servisine gönderilir. Takma adınız ve notlarınız gönderilmez. Google bu içeriği ürün geliştirmede kullanabilir ve insanlar okuyabilir. **Hedef alanına adınızı, numaranızı ya da başka bir kişisel bilgi yazmayın.**

Resmi ders kaydı için danışmanınıza ve üniversitenizin sistemine başvurun. Teknik ayrıntılar [AI teknik akışı](p3-18-ai-akisi.md) belgesindedir.
