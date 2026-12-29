# AI Girdi/Çıktı Şeması, Hata ve Mahremiyet Önlemleri

**Görev:** P3-11 · [#12](https://github.com/C1H4N/YG-Proje3-Grup1/issues/12)
**Hazırlayan:** Elanur Kılıç (Analist)
**Sürüm:** v2.1 · 3. hafta (girdiye ders durumu, çakışma ve kalan AKTS eklendi, #60)

> **Standart Kullanıcı Uyarısı (FR-07):** Arayüzde her AI önerisinin yanında aşağıdaki uyarı metni açıkça gösterilir:
>
> *"Bu öneri yapay zekâ tarafından oluşturulmuş bir tavsiyedir; resmi akademik danışmanlık kararının yerine geçmez. Ön koşul, AKTS ve kayıt kuralları sistemin deterministik kural doğrulayıcısı tarafından ayrıca denetlenir; nihai karar öğrenciye ve ilgili akademik danışmana aittir."*

## 1. AI kullanım amacı ve sınırları

- **Amaç:** Öğrencinin akademik hedefini ve tamamladığı ders geçmişini dikkate alarak hedef dönem için **gerekçeli**, **düzenlenebilir** ve **açıklanabilir** ders/öğrenme önerisi sunmak (**FR-06**, **NFR-06**).
- **Kesin sınır:** AI bir **karar verici değil**, tavsiye üreticisidir. Ön koşul (`KR-02`), dönem AKTS sınırı (`KR-03`), katalog geçerliliği (`KR-01`), tekrar ders (`KR-04`) ve zaman çakışması (`KR-06`) denetimleri AI'ya bırakılmaz; her öneri kullanıcıya kabul edilmiş gibi sunulmadan önce sunucuda **deterministik kural doğrulayıcıdan** (**#11**) geçirilir (**NFR-04**, **AC-05**).
- **Yöntem koşulu:** Yalnızca sabit `if–else` kurallarıyla yazılmış bir mantık AI gereksinimini karşılamaz. Seçilen model `gemini-3.5-flash-lite`'tır ([KK-07](karar-kaydi.md)); maliyet sınırı [risk kaydındadır](risk-kaydi.md).
- **Çağrı konumu:** AI servisi **yalnızca sunucu tarafından** çağrılır; API anahtarı `.env` dosyasından okunur ve istemciye/tarayıcıya gönderilmez (**NFR-02**).

### İşleme akışı

```mermaid
flowchart LR
    A["Öğrenci: AI Önerisi Al"] --> B["Sunucu: Asgari girdi oluştur\n(PII yok)"]
    B --> C["AI Servisi (zaman aşımı korumalı)"]
    C -- "Başarılı JSON" --> D["Şema doğrulama"]
    D -- "Geçerli şema" --> E["Deterministik kural doğrulayıcı (#11)"]
    E --> F["Arayüz: Tavsiye + Uyarılar + Gerekçe"]
    F --> G["Kullanıcı kararı: Kabul / Ret / Düzenle"]
    G --> H["Veri tabanı: ai_oneri kaydı (#16)"]
    C -- "Hata / zaman aşımı" --> I["Güvenli hata yanıtı (FR-09)\nManuel planlama sürer (NFR-05)"]
    D -- "Bozuk / eksik JSON" --> I
```

## 2. Girdi şeması (asgari veri ilkesi)

AI'ya yalnızca öneri üretmek için zorunlu alanlar gönderilir (**Şartname 5. bölüm**, **NFR-03**).

### Gönderilmesi yasak alanlar

- Öğrenci gerçek adı, soyadı, takma adı (`takma_ad`), öğrenci numarası, e-posta, telefon veya kimlik numarası
- Veri tabanı iç kimlik anahtarları (`ogrenci.id` gibi gereksiz iç referanslar; gerekiyorsa yalnızca sunucu tarafında ilişkilendirilir, prompt'a yazılmaz)
- API anahtarları, oturum bilgileri veya başka öğrencilerin verileri

### İzinli girdi alanları (`ai_girdi`)

| Alan | Tip | Zorunlu | Açıklama |
| --- | --- | --- | --- |
| `hedef` | `string` | Evet | Öğrencinin serbest metin akademik hedefi (prompt enjeksiyonu riskine karşı uzunluk sınırlı, ör. en fazla 300 karakter ve sistem talimatından ayrılmış). |
| `seviye` | `string` | Evet | Sınıf/seviye bilgisi (ör. `"2. sınıf"`). |
| `hedef_donem` | `object` | Evet | `kod` (`"2026-GUZ"`), `tip` (`"GUZ"` / `"BAHAR"`). |
| `tamamlanan_dersler` | `array` | Evet | Öğrencinin başarıyla tamamladığı derslerin yalnızca `kod` ve `ad` bilgileri (harf notu yalnızca gerekirse eklenebilir; varsayılan olarak gönderilmez). |
| `basarisiz_ders_kodlari` | `array<string>` | Hayır | Tekrar edilmesi gerekebilecek başarısız ders kodları (ön koşul zincirini açıklamak için). |
| `izinli_ders_katalogu` | `array` | Evet | Hedef dönemde açılabilecek derslerin `kod`, `ad`, `akts`, `onkosul_kodlari`, `zaman_slotu`, `etiketler`, `durum` ve `birlikte_alinamaz` alanları. |
| `plan_kisitlari` | `object` | Evet | `maksimum_akts` (`30`), `min_onerilen_akts` (`15`), `dil` (`"tr"`), `mevcut_secili_ders_kodlari`, `plandaki_akts`, `kalan_akts`. |

**Sistemin hazır verdiği bilgiler ([#60](https://github.com/C1H4N/YG-Proje3-Grup1/issues/60)).** P3-17'nin ilk çalıştırmasında AI bu bilgileri kendisi çıkarırken yanıldı. Artık kural doğrulayıcı (#11) hesaplar, AI yalnızca seçer, önceliklendirir ve gerekçelendirir. Öneri yine doğrulayıcıdan geçer.

- `durum`: `alinabilir`, `on_kosulu_eksik`, `tamamlandi`, `planda` ya da `plandaki_dersle_cakisiyor`. AI yalnızca `alinabilir` dersleri önermelidir.
- `birlikte_alinamaz`: Saati bu dersle çakışan öteki alınabilir dersler.
- `plandaki_akts`, `kalan_akts`: Kayıtlı planın toplamı ve 30 AKTS sınırına kalan.

### Örnek girdi JSON

Örnek, bu alanlar eklenmeden önce yazılmıştır. Güncel girdinin tam hâli [iyileştirme sonuçlarındadır](p3-13-iyilestirme-sonuclar.json).

```json
{
  "hedef": "Yapay zeka ve veri bilimi alaninda uzmanlasmak",
  "seviye": "2. sinif",
  "hedef_donem": {
    "kod": "2026-GUZ",
    "tip": "GUZ"
  },
  "tamamlanan_dersler": [
    { "kod": "YAZ101", "ad": "Programlamaya Giris" },
    { "kod": "MAT101", "ad": "Matematik I" },
    { "kod": "TEM101", "ad": "Bilgisayar Bilimlerine Giris" },
    { "kod": "YAZ102", "ad": "Nesne Yonelimli Programlama" },
    { "kod": "MAT102", "ad": "Ayrik Matematik" }
  ],
  "basarisiz_ders_kodlari": [],
  "izinli_ders_katalogu": [
    {
      "kod": "YAZ201",
      "ad": "Veri Yapilari",
      "akts": 6,
      "onkosul_kodlari": ["YAZ102"],
      "zaman_slotu": "SAL 09:00-12:00",
      "etiketler": ["cekirdek", "algoritma"]
    },
    {
      "kod": "YAZ202",
      "ad": "Web Programlama",
      "akts": 5,
      "onkosul_kodlari": ["YAZ102"],
      "zaman_slotu": "SAL 10:00-12:00",
      "etiketler": ["cekirdek", "web"]
    },
    {
      "kod": "VER201",
      "ad": "Veri Tabani Sistemleri",
      "akts": 6,
      "onkosul_kodlari": ["YAZ102", "MAT101"],
      "zaman_slotu": "CAR 09:00-12:00",
      "etiketler": ["cekirdek", "veri"]
    },
    {
      "kod": "IST201",
      "ad": "Olasilik ve Istatistik",
      "akts": 5,
      "onkosul_kodlari": ["MAT101"],
      "zaman_slotu": "CUM 09:00-11:00",
      "etiketler": ["cekirdek", "veri", "ai"]
    },
    {
      "kod": "YAZ203",
      "ad": "Bilgisayar Mimarisi",
      "akts": 5,
      "onkosul_kodlari": ["TEM101"],
      "zaman_slotu": "PER 09:00-11:00",
      "etiketler": ["cekirdek", "sistem"]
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

## 3. Çıktı şeması (açıklanabilir tavsiye)

AI servisinden kesin JSON formatında yanıt beklenir. Çıktı, önerinin yalnızca **tavsiye** olduğunu ve hangi hedef/bilgilere dayandığını açıkça taşır (**FR-07**, **NFR-06**).

### Çıktı alanları (`ai_cikti`)

| Alan | Tip | Zorunlu | Açıklama |
| --- | --- | --- | --- |
| `tur` | `string` | Evet | Sabit değer: `"tavsiye"`. Resmi karar olmadığını makinece okunabilir kılar (**FR-07**). |
| `resmi_karar_mi` | `boolean` | Evet | Sabit değer: `false`. |
| `ozet` | `string` | Evet | Önerinin kısa özeti (1–2 cümle). |
| `onerilen_dersler` | `array` | Evet | Önerilen her ders için `{ "kod", "gerekce", "hedef_baglantisi", "oncelik" }` (`"yuksek"` / `"orta"` / `"dusuk"`). |
| `genel_gerekce` | `string` | Evet | Önerilen paketin bir bütün olarak öğrencinin hedefine nasıl katkı sağladığı. |
| `dayandigi_bilgiler` | `object` | Evet | Kullanılan `hedef`, `tamamlanan_ders_kodlari`, `dikkate_alinan_kisitlar` (**NFR-06**). |
| `belirsizlik_ve_uyarilar` | `array<string>` | Evet | AI'nın gördüğü eksikler, belirsizlikler veya ek kontrol gerektiren noktalar (boş olabilir: `[]`). |
| `alternatif_ogrenme_onerileri` | `array<string>` | Hayır | Ders dışı kısa çalışma/hazırlık tavsiyeleri. |

### Örnek başarılı çıktı JSON (kural doğrulayıcıdan geçen)

```json
{
  "tur": "tavsiye",
  "resmi_karar_mi": false,
  "ozet": "Yapay zeka ve veri bilimi hedefinize uygun, on kosullari tamamlanmis ve 22 AKTS yukunde dengeli bir 2026-GUZ tavsiyesi.",
  "onerilen_dersler": [
    {
      "kod": "YAZ201",
      "gerekce": "YAZ102 tamamlandigi icin veri yapilari dersini alabilirsiniz; algoritma ve yapay zeka derslerinin temelidir.",
      "hedef_baglantisi": "Yapay zeka ve veri bilimi alaninda algoritma altyapisi olusturur.",
      "oncelik": "yuksek"
    },
    {
      "kod": "VER201",
      "gerekce": "YAZ102 ve MAT101 on kosullari tamamlandi; veri yonetimi ve sorgulama becerileri veri bilimi icin kritiktir.",
      "hedef_baglantisi": "Veri bilimi projelerinde veri saklama ve isleme temeli saglar.",
      "oncelik": "yuksek"
    },
    {
      "kod": "IST201",
      "gerekce": "MAT101 on kosulu tamamlandi; olasilik ve istatistik sonraki donemlerdeki yapay zeka derslerine hazirlik saglar.",
      "hedef_baglantisi": "Makine ogrenmesi ve istatistiksel modelleme temelidir.",
      "oncelik": "yuksek"
    },
    {
      "kod": "YAZ203",
      "gerekce": "TEM101 tamamlandi; 22 AKTS ile dengeli bir donem yuku olusturur.",
      "hedef_baglantisi": "Cekirdek muhendislik altyapisini tamamlar.",
      "oncelik": "orta"
    }
  ],
  "genel_gerekce": "Secilen dort dersin tamami aktif 2026-GUZ doneminde acilmakta, toplam 22 AKTS ile 30 AKTS ust sinirinin altinda kalmakta ve YAZ201 ile cakisan YAZ202 disarida birakilmaktadir.",
  "dayandigi_bilgiler": {
    "hedef": "Yapay zeka ve veri bilimi alaninda uzmanlasmak",
    "tamamlanan_ders_kodlari": ["YAZ101", "MAT101", "TEM101", "YAZ102", "MAT102"],
    "dikkate_alinan_kisitlar": ["maksimum_akts: 30", "hedef_donem: 2026-GUZ", "zaman_cakismasi_kontrolu"]
  },
  "belirsizlik_ve_uyarilar": [
    "Bu tavsiye yalnizca ornek ders kataloguna dayanir; gercek sinav ve ders programi saatleri farkli olabilir."
  ],
  "alternatif_ogrenme_onerileri": [
    "IST201 oncesi temel olasilik dagilimlari ve Python ile veri analizi pratigi yapabilirsiniz."
  ]
}
```

### Sunucunun istemciye döndüreceği sarmalayıcı (AI çıktısı + doğrulayıcı sonucu)

Sunucu, AI çıktısını doğrudan güvenilir kabul etmez; **#11** doğrulayıcı sonucunu ekleyerek istemciye gönderir (**NFR-04**, **AC-05**).

```json
{
  "oneri_id": 1,
  "durum": "dogrulandi",
  "uyari_metni": "Bu oneri yapay zeka tarafindan olusturulmus bir tavsiyedir; resmi akademik danismanlik kararinin yerine gecmez. On kosul, AKTS ve kayit kurallari sistemin deterministik kural dogrulayicisi tarafindan ayrica denetlenir; nihai karar ogrenciye ve ilgili akademik danismana aittir.",
  "meta": {
    "model_adi": "gemini-3.5-flash-lite",
    "model_surumu": "<API yanitinda bildirilen surum>",
    "uretim_zamani": "2026-12-21T17:00:00Z"
  },
  "ai_cikti": {
    "tur": "tavsiye",
    "resmi_karar_mi": false,
    "ozet": "..."
  },
  "dogrulama_sonucu": {
    "gecerli": true,
    "toplam_akts": 22,
    "maksimum_akts": 30,
    "hatalar": [],
    "uyarilar": []
  }
}
```

> **Kural dışı AI çıktısı senaryosu (AC-05):** AI örneğin `YAZ999` (katalogda yok) veya `YAZ201` + `YAZ202` (saat çakışması) önerirse `dogrulama_sonucu.gecerli` değeri `false` olur, `durum` alanı **`"kural_ihlali"`** olarak döner ve ilgili hatalar kullanıcıya gösterilir. İhlalli öneri otomatik olarak öğrencinin planına eklenmez.

### Veri tabanında saklanacak asgari alanlar (**#16 / P3-15** için sözleşme)

| Alan (snake_case, KK-06) | Açıklama |
| --- | --- |
| `id` | Birincil anahtar |
| `ogrenci_id`, `donem_id` | İlgili öğrenci ve hedef dönem FK'leri. Öğrenci henüz plan kaydetmeden öneri isteyebileceği için `plan_id` tutulmaz; plan bu ikisinden bulunur |
| `ozet`, `genel_gerekce`, `dayandigi_bilgiler_json`, `belirsizlik_uyari_json` | Açıklanabilir AI öneri içeriği (**FR-08**, **NFR-06**) |
| `ai_oneri_ders` tablosu | Önerilen her ders ayrı satırdır: `sira`, `ders_id` ya da `katalog_disi_kod`, `gerekce`, `hedef_baglantisi`, `oncelik`. Katalog dışı kodlar da saklandığı için **AC-05** kanıtı kaybolmaz |
| `model_adi`, `model_surumu` | İzlenebilirlik ve raporlama için model/yöntem bilgisi (**#16**, **#18**) |
| `dogrulama_gecerli`, `dogrulama_sonucu_json` | Deterministik kural doğrulayıcının ürettiği sonuç |
| `kullanici_karari` | `"beklemede"` / `"kabul_edildi"` / `"reddedildi"` / `"duzenlendi"` (**FR-07**, **FR-08**). Karar bir kez verilir; kural ihlali olan öneri doğrudan `"kabul_edildi"` yapılamaz (**NFR-04**) |
| `kullanici_notu` | İsteğe bağlı kısa karar notu (kişisel veri girmemesi hatırlatılır) |
| `olusturulma_zamani`, `karar_zamani` | Zaman damgaları |

Sütunların tipleri ve kısıtları `docs/p3-04-er-ve-veri-sozlugu.md` belgesindedir (#4).

*(Ham prompt metni ve API yanıt başlıkları gereksiz veri birikimini önlemek için saklanmaz.)*

## 4. Hata, zaman aşımı ve bozuk çıktı yönetimi (FR-09, NFR-05, AC-06)

Her başarısızlık durumunda sistem çökmeden aşağıdaki standart yanıt yapısını döndürür; öğrencinin kayıtlı planı ve manuel planlama ekranı **etkilenmeden çalışmaya devam eder**.

| Hata kodu | Tetikleyici durum | Zaman aşımı / yeniden deneme | Kullanıcıya gösterilen güvenli mesaj (Türkçe) | HTTP önerisi |
| --- | --- | --- | --- | --- |
| `AI_TIMEOUT` | AI servisi belirlenen sürede yanıt vermedi | İstek başına en fazla **15 saniye**; otomatik yeniden deneme en fazla **0–1** (maliyet ve gecikme sınırı) | "AI öneri servisi zamanında yanıt veremedi. Lütfen biraz sonra tekrar deneyin veya dönem planınızı elle düzenlemeye devam edin." | `504` |
| `AI_UNAVAILABLE` | Servis kapalı, ağ hatası veya geçici kesinti | Yeniden deneme yok; anında güvenli dönüş | "AI öneri servisine şu anda ulaşılamıyor. Ders planlama ve kural denetimi elle çalışmaya devam etmektedir." | `503` |
| `AI_QUOTA_EXCEEDED` | API kotası veya proje harcama sınırı doldu (**R-10**) | Anında durdurma | "AI öneri limiti geçici olarak doldu. Planınızı elle oluşturup kural doğrulayıcıyla kontrol edebilirsiniz." | `429` |
| `AI_INVALID_SCHEMA` | Bozuk JSON, eksik zorunlu alan (`tur`, `onerilen_dersler`, `genel_gerekce`, `dayandigi_bilgiler`) veya beklenmeyen veri tipi | En fazla 1 kez şema hatırlatmalı yeniden deneme (isteğe bağlı), sonra hata dönüşü | "AI yanıtı beklenen biçimde alınamadığı için gösterilmedi. Lütfen tekrar deneyin veya manuel planlamaya devam edin." | `502` |
| `AI_CONFIG_MISSING` | Sunucuda `AI_API_KEY` veya `AI_MODEL` tanımlı değil | İstek dışarı çıkılmadan engellenir | "AI servisi bu ortamda yapılandırılmamış. Manuel ders planlama ve kural kontrolü kullanılabilir." | `503` |
| `AI_VALIDATION_CONFLICT` | JSON şeması geçerli ancak öneri #11 kural doğrulayıcısından geçemedi | Yeniden deneme yok; **uyarıyla** gösterilir | "AI önerisinde akademik kural ihlali tespit edildi (ayrıntılar aşağıdadır). İhlalli öneri otomatik olarak plana eklenmedi." | `200` (`durum: "kural_ihlali"`) |

### Örnek güvenli hata JSON

```json
{
  "durum": "hata",
  "hata_kodu": "AI_TIMEOUT",
  "kullanici_mesaji": "AI oneri servisi zamaninda yanit veremedi. Lutfen biraz sonra tekrar deneyin veya donem planinizi elle duzenlemeye devam edin.",
  "manuel_planlama_kullanilabilir": true,
  "teknik_ayrinti": null
}
```

> **Güvenlik kuralı:** `teknik_ayrinti` alanı üretim/kullanıcı yanıtında **her zaman `null`** veya kapalıdır; API anahtarı, ham HTTP hata gövdesi veya yığın izi (stack trace) istemciye asla gönderilmez.

## 5. Mahremiyet ve güvenlik önlemleri

1. **Veri minimizasyonu (R-05, NFR-03):** AI isteği kurulmadan önce sunucuda bir izin listesi (allowlist) filtresi çalışır; yalnızca Bölüm 2'deki alanlar gönderilir.
2. **Sentetik veri (R-04, NFR-03):** Öğrenci profilleri takma adlıdır; ekran görüntülerinde, testlerde ve örnek promptlarda gerçek kişi bilgisi yer almaz.
3. **API anahtarı güvenliği (R-03, NFR-02):** `AI_API_KEY` yalnızca `.env` dosyasında tutulur ve yalnızca sunucudan okunur.
4. **Prompt enjeksiyonuna karşı önlem:** Kullanıcının girdiği `hedef` alanı uzunluk sınırına (`<= 300` karakter) tabi tutulur ve sistem talimatından açıkça ayrı bir veri alanı olarak iletilir. AI'nın sistem talimatı *"kural dışı ders önermeme ve yalnızca verilen JSON şemasını üretme"* sınırını içerir; yine de AI çıktısına güvenilmez ve **#11** doğrulayıcı zorunlu ikinci katmandır.
5. **Yanıltıcı kesinlikten kaçınma (R-06, FR-07):** `tur: "tavsiye"`, `resmi_karar_mi: false` ve standart uyarı metni hem API cevabında hem kullanıcı arayüzünde zorunlu gösterilir.
6. **Maliyet ve istek sınırlaması (R-10):** İstek başına maksimum çıktı token sınırı ve basit oran sınırı (ör. aynı istemciden arka arkaya istek koruması) **#6 / #14** kapsamında uygulanır; sınır aşıldığında `AI_QUOTA_EXCEEDED` döner.
7. **Ücretsiz katmanın veri koşulu ([KK-07](karar-kaydi.md)):** Gemini'nin ücretsiz katmanında gönderilen içerik sağlayıcı tarafından ürün geliştirmede kullanılabilir ve insanlarca okunabilir. `hedef` ve `kullanici_notu` serbest metin olduğu için ekranda *"Gerçek kişi bilgisi yazmayın."* hatırlatması gösterilir; `kullanici_notu` AI'ya hiç gönderilmez.

## 6. Bağlı görevler ve izlenebilirlik

- **Önceki girdiler:** [P3-02](p3-02-gereksinimler.md) (#2), [P3-03](p3-03-akademik-kurallar.md) (#3)
- **Bu belgeyi kullananlar:**
  - **#14 (P3-13):** Öğrenci profiline göre ders önerisi üretme servisi
  - **#15 (P3-14):** Öneride gerekçe, uyarı ve kullanıcı geri bildirimi ekranı
  - **#16 (P3-15):** Öneri geçmişini ve kullanıcı kararını kaydetme
  - **#18 (P3-17):** AI çıktı kalitesi için örnek vaka seti
