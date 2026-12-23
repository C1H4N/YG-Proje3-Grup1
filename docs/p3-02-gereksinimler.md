# Fonksiyonel / Fonksiyonel Olmayan Gereksinimler ve Kabul Kriterleri

**Görev:** P3-02 · [#2](https://github.com/C1H4N/YG-Proje3-Grup1/issues/2)
**Hazırlayan:** Elanur Kılıç (Analist)
**Sürüm:** v2 · 1. hafta (alt kriter numaraları düzeltildi, FR-03.1 veri kaynağı netleştirildi)

> **Uyarı:** Bu belgede gereksinim kimlikleri (`FR-01`–`FR-10`, `NFR-01`–`NFR-06`, `AC-01`–`AC-08`) teknik şartnameyle birebir korunmuştur. Şartnamedeki bir kabul kriterini ayrıntılandıran alt kriterler `AC-XX.Y`, yalnızca bir gereksinimi ölçülebilir yapanlar `FR-XX.Y` ya da `NFR-XX.Y` biçiminde numaralandırılmıştır. **AI önerisi üretimi** ile **deterministik kural denetimi** bilinçli olarak ayrı başlıklarda tanımlanmıştır.

## 1. İlgili belgeler

- Paydaşlar ve kullanım senaryoları: [P3-01](p3-01-paydaslar-ve-senaryolar.md)
- Örnek akademik kurallar ve sentetik test veri seti: [P3-03](p3-03-akademik-kurallar.md)
- AI girdi/çıktı şeması, hata ve mahremiyet tasarımı: [P3-11](p3-11-ai-tasarimi.md)
- MVP kapsamı ve görev eşlemesi: [mvp.md](mvp.md)

## 2. İşlevsel gereksinimler (FR)

Gereksinimler üç ayrı sorumluluk grubuna ayrılmıştır:
1. **Temel veri ve planlama işlevleri** (`FR-01`, `FR-02`, `FR-03`, `FR-04`, `FR-10`)
2. **Deterministik kural denetimi** (`FR-05` — AI kullanmaz)
3. **AI öneri üretimi, sunumu, kayıt ve hata yönetimi** (`FR-06`, `FR-07`, `FR-08`, `FR-09`)

### 2.1. Temel veri ve dönem planlama gereksinimleri

| Kimlik | Gereksinim | Öncelik | İlgili senaryo | İlgili issue | Ölçülebilir kabul kriterleri |
| --- | --- | --- | --- | --- | --- |
| **FR-01** | Öğrenci akademik profili oluşturulur ve düzenlenir (sentetik takma ad, seviye, akademik hedef). | Zorunlu (MVP) | KS-01 | #9, #10 | **FR-01.1:** Yeni bir sentetik öğrenci profili oluşturulduğunda veya mevcut profilin hedef/seviye bilgisi güncellendiğinde değişiklik veri tabanına yazılır ve sayfa yenilendikten sonra aynı değerle geri okunur.<br>**FR-01.2:** Boş hedef/geçersiz seviye girişinde anlaşılır doğrulama mesajı gösterilir; mevcut kayıt bozulmaz. |
| **FR-02** | Ders, dönem, kredi/AKTS ve ön koşul bilgileri veri tabanında yönetilir ve listelenir. | Zorunlu (MVP) | KS-01 | #8, #9 | **FR-02.1:** Ders kataloğundaki her dersin `kod`, `ad`, `akts` (pozitif tam sayı), dönem uygunluğu ve varsa `onkosul` ilişkileri API ve veri tabanı üzerinden okunabilir ve yönetilebilir.<br>**FR-02.2:** Ön koşul olarak tanımlanmamış veya katalogda olmayan bir ders kimliği yabancı anahtar/kısıtlarla reddedilir. |
| **FR-03** | Öğrencinin tamamladığı, başarısız olduğu ve planladığı dersler görüntülenir. | Zorunlu (MVP) | KS-01, KS-03 | #10 | **FR-03.1:** Seçilen demo öğrencinin tüm ders kayıtları durumlarına göre (`tamamlandi`, `basarisiz`, `devam_ediyor`, `planlandi`) ayrılmış biçimde listelenir. İlk üç durum `ders_kaydi` tablosundan, `planlandi` ise `donem_plani_detay` tablosundan okunur; aynı bilgi iki yerde tutulmaz.<br>**FR-03.2:** Tamamlanan ve planlanan toplam AKTS değerleri ekranda doğru hesaplanarak gösterilir. |
| **FR-04** | Dönem ders planı oluşturulur, düzenlenir ve veri tabanına kaydedilir. | Zorunlu (MVP) | KS-01 | #9, #10 | **AC-01 (ana):** Öğrenci hedef dönem için en az bir ders ekleyip planı kaydettiğinde, sayfa yenilendiğinde veya yeniden açıldığında plan aynı derslerle kayıtlı kalır.<br>**AC-01.1:** Ders ekleme ve çıkarma işlemleri kaydedildiğinde `donem_plani_detay` kayıtları ve toplam AKTS güncellenir.<br>**FR-04.1:** Kural hatası olan plan kaydedilebilir; öğrenci ve danışman ekranında **"Kurala uymuyor"** işaretiyle gösterilir. |
| **FR-10** | Danışman ve öğrenci bakış açısıyla dönem planı ve öneri geçmişi gösterilir. | Zorunlu (MVP) | KS-01, KS-03 | #10, #16 | **FR-10.1:** Demo rol seçimiyle (**KK-03**) hem **Öğrenci** hem **Akademik Danışman** görünümüne geçilebilir.<br>**FR-10.2:** Danışman görünümünde seçilen öğrencinin dönem planı, kural uyarıları ve öneri geçmişi **salt okunur** görüntülenir; plan değiştirme/silme ve karar verme kontrolleri yer almaz. |

### 2.2. Deterministik kural denetimi (AI'dan bağımsız)

> **Mimari ayrım:** Bu bölümdeki kurallar **hiçbir AI/LLM çağrısı yapmadan**, saf ve tekrarlanabilir (deterministik) mantıkla çalışır. Aynı doğrulama işlevi hem öğrencinin **elle oluşturduğu plan** hem de **AI tarafından üretilen öneri** için çağrılır.

| Kimlik | Gereksinim | Öncelik | İlgili senaryo | İlgili issue | Ölçülebilir kabul kriterleri |
| --- | --- | --- | --- | --- | --- |
| **FR-05** | Deterministik kural motoru; katalog geçerliliği, ön koşul, dönem AKTS üst sınırı, tekrar ders ve tanımlıysa zaman çakışması/dönem uygunluğu kurallarını kontrol eder. | Zorunlu (MVP) | KS-01, KS-02 | #11 | **AC-02 (ana):** Ön koşulu tamamlanmamış bir ders seçildiğinde kural motoru `KR-02` kimliğiyle ve eksik ön koşul kodunu içeren bir ihlal kaydı üretir.<br>**AC-03 (ana):** Dönem toplam AKTS değeri örnek üst sınırı (**30 AKTS**) aştığında sistem `KR-03` kimliğiyle ve toplam/limit değerleriyle ihlali işaretler.<br>**AC-05.1:** Katalogda bulunmayan ders kodu (`KR-01`) ve aynı plan içinde aynı dersin tekrarı (`KR-04`) AI çağrısı yapılmadan tespit edilir.<br>**AC-05.2:** Kural motoru aynı girdiyle birden fazla kez çalıştırıldığında her seferinde birebir aynı sonuç listesini döndürür (determinizm).<br>**AC-05.3:** Her kuralın en az bir olumlu (geçen) ve bir olumsuz (ihlal üreten) birim testi vardır ve geçer. |

### 2.3. AI öneri üretimi, tavsiye sunumu, kayıt ve hata yönetimi

> **Mimari ayrım:** Bu bölümdeki gereksinimler **AI servisinin** ürettiği önerinin oluşturulmasını, kullanıcıya tavsiye olarak sunulmasını, saklanmasını ve hata durumlarını kapsar. AI çıktısı **asla** FR-05 kural kontrolünü atlayarak kabul edilmiş plan hâline getirilemez.

| Kimlik | Gereksinim | Öncelik | İlgili senaryo | İlgili issue | Ölçülebilir kabul kriterleri |
| --- | --- | --- | --- | --- | --- |
| **FR-06** | AI, öğrencinin akademik hedefi, ders geçmişi, izinli katalog ve plan kısıtlarına bağlı gerekçeli ders/öğrenme önerisi üretir. | Zorunlu (MVP) | KS-02 | #14 | **AC-04 (ana):** Geçerli bir öğrenci profili verildiğinde AI servisi, boş olmayan gerekçeyle ve öğrencinin hedefiyle ilişkili en az **1** öneri üretir.<br>**AC-04.1:** Üretilen çıktı [P3-11](p3-11-ai-tasarimi.md) şemasına uygundur; önerilen dersler, gerekçe, dayandığı bilgiler/hedef ve belirsizlik/uyarı alanlarını içerir.<br>**AC-04.2:** Öneri üretimi yalnızca sabit `if–else` kurallarıyla yapılmaz; seçilen AI modeli/yöntemi kullanılır. |
| **FR-07** | AI önerisi açıkça tavsiye olarak sunulur; kullanıcı öneriyi kabul edebilir, reddedebilir veya düzenleyebilir. | Zorunlu (MVP) | KS-02 | #15 | **FR-07.1:** Öneri ekranında `"Tavsiye"` etiketi ve [P3-11](p3-11-ai-tasarimi.md) belgesinin başındaki standart uyarı metni görünür.<br>**FR-07.2:** Öğrenci tek bir öneri için **Kabul et**, **Reddet** veya **Düzenle** aksiyonlarından birini seçebilir.<br>**FR-07.3:** Öğrenci öneriyi düzenleyip uyguladığında yeni plan FR-05 kural motorundan yeniden geçirilir; kural ihlali varsa açıkça uyarı gösterilir.<br>**FR-07.4:** Kural ihlali olan öneride **Kabul et** kapalıdır; öneri düzenlenir ya da reddedilir (**NFR-04.1**).<br>**FR-07.5:** Kabul edilen dersler plandaki derslere eklenir, planda zaten olan ders tekrar eklenmez. Plan, öğrenci kaydedince değişir. |
| **FR-08** | AI önerileri, gerekçeleri, kullanılan model/sürüm bilgisi, doğrulayıcı sonucu ve kullanıcı kararları gerektiği ölçüde veri tabanında saklanır. | Zorunlu (MVP) | KS-02, KS-03 | #16 | **AC-07 (ana):** AI önerisi oluşturulduğunda ve kullanıcı karar verdiğinde (kabul/ret/düzenleme), kayıt veri tabanından sayfa yenilendikten sonra geri okunabilir.<br>**AC-07.1:** Saklanan her kayıtta `model_adi`, `model_surumu`, gerekçe, doğrulayıcı sonucu özeti, `kullanici_karari` ve zaman damgası bulunur; gereksiz kişisel veri saklanmaz. |
| **FR-09** | AI önerisi üretilemediğinde (hata, zaman aşımı, kota aşımı, şema dışı çıktı) kullanıcıyı bilgilendiren güvenli hata akışı vardır. | Zorunlu (MVP) | KS-04 | #14, #15 | **AC-06 (ana):** AI servisi ulaşılamaz olduğunda veya hata döndürdüğünde uygulama çökmez, kullanıcıya anlaşılır Türkçe hata/bilgi mesajı gösterir ve manuel planlama akışı kesintisiz çalışır.<br>**FR-09.1:** Hata yanıtı kullanıcıya API anahtarı, ham sunucu hatası veya yığın izi (stack trace) sızdırmaz. |

## 3. İşlevsel olmayan gereksinimler (NFR)

| Kimlik | Kategori | Gereksinim | Ölçülebilir doğrulama kriteri | İlgili issue |
| --- | --- | --- | --- | --- |
| **NFR-01** | Kullanılabilirlik / Duyarlı tasarım | Mobil ve masaüstü duyarlı tasarım; okunabilir formlar ve açık uyarı hiyerarşisi. | **NFR-01.1:** Temel ekranlar en az masaüstü (`1280×720`) ve mobil (`390×844`) genişliklerde yatay taşma olmadan kullanılır.<br>**NFR-01.2:** Kural ihlali, AI tavsiyesi ve hata mesajları yalnızca renkle değil metin/etiketle de ayırt edilir. | #7, #10, #15, #20 |
| **NFR-02** | Güvenlik (Gizli anahtar) | API anahtarları ve parolalar istemci kodunda, derlenmiş paketlerde veya GitHub deposunda bulunmaz. | **NFR-02.1:** Repo geçmişinde ve kaynak kodlarda gerçek API anahtarı yoktur; tüm gizli ayarlar `.env` dosyasından okunur (`.env.example` yalnızca değişken adlarını içerir).<br>**NFR-02.2:** AI çağrısı yalnızca sunucu tarafından yapılır; tarayıcı ağ isteklerinde AI API anahtarı görünmez. | #6, #14, #21 |
| **NFR-03** | Veri mahremiyeti | Gerçek öğrencilere ait hassas kişisel/akademik veriler kullanılmaz. | **NFR-03.1:** Seed verileri, test senaryoları ve ekran görüntülerindeki tüm öğrenciler sentetiktir ve takma adla (`Ada`, `Deniz` vb.) tutulur.<br>**NFR-03.2:** AI'ya gönderilen istek yükünde gerçek ad, öğrenci numarası, e-posta veya TC kimlik benzeri alan yoktur ([P3-11](p3-11-ai-tasarimi.md)). | #3, #8, #12, #21 |
| **NFR-04** | Güvenilirlik / AI güvenliği | Yanlış veya kural dışı AI çıktıları deterministik kural kontrolü olmadan kabul edilmez. | **AC-05 (ana):** AI katalog dışı, ön koşulu eksik veya AKTS sınırını aşan bir ders önerdiğinde FR-05 kural doğrulayıcısı çelişkiyi yakalar ve öneri "onaylanmış/geçerli" olarak işaretlenmez.<br>**NFR-04.1:** Doğrulayıcı sonucu `gecersiz` olan bir öneri doğrudan kaydedilmiş geçerli plana dönüştürülmez; kullanıcıya açık uyarı gösterilir. | #11, #14, #17, #21 |
| **NFR-05** | Erişilebilirlik / Dayanıklılık | AI servis kesintilerinde manuel planlama işlevi çalışmaya devam eder. | **AC-06 (ana):** AI servisine erişim kapatıldığında (hatalı URL/anahtar veya zaman aşımı simülasyonu) öğrenci plan oluşturma, kural denetimi ve kaydetme işlemlerini **%100** tamamlayabilir. | #14, #15, #17 |
| **NFR-06** | Açıklanabilirlik | AI önerilerinde hangi hedef ve bilgilerden yararlanıldığı açıkça belirtilir. | **NFR-06.1:** Her başarılı AI öneri çıktısı `hedef_baglantisi`, `dayandigi_bilgiler` (kullanılan tamamlanmış dersler / kısıtlar) ve varsa `belirsizlik_ve_uyarilar` alanlarını dolu olarak içerir ve arayüzde görüntülenir. | #12, #14, #15, #18 |

## 4. Kurulum ve genel kabul kriterleri (AC-01 – AC-08 özeti)

Bu tablo, şartnamedeki ana kabul testlerinin bu belgedeki FR/NFR kimlikleriyle doğrudan eşlemesini gösterir (#20 kabul testi matrisine girdi oluşturur).

| Kriter | Beklenen sonuç | İlgili FR / NFR | Alt kriterler |
| --- | --- | --- | --- |
| **AC-01** | Öğrenci plan oluşturur ve sayfa yenilendiğinde plan kayıtlı kalır. | FR-04 | AC-01.1 |
| **AC-02** | Ön koşulu tamamlanmamış dersin seçimi uyarı üretir. | FR-05 | KR-02 (olumlu/olumsuz birim testi) |
| **AC-03** | Örnek maksimum AKTS sınırını (30 AKTS) aşan plan sistem tarafından işaretlenir. | FR-05 | KR-03 (olumlu/olumsuz birim testi) |
| **AC-04** | AI en az bir gerekçeli, profil girdisiyle ilgili öneri üretir. | FR-06, NFR-06 | AC-04.1, AC-04.2 |
| **AC-05** | AI yanlış ders önerdiğinde kural denetimi çelişkiyi tespit eder. | FR-05, NFR-04 | AC-05.1, AC-05.2, NFR-04.1 |
| **AC-06** | AI servisi ulaşılamaz olduğunda sistem çökmeden manuel planlamaya devam eder. | FR-09, NFR-05 | — (güvenli hata yanıtı: FR-09.1) |
| **AC-07** | AI öneri geçmişi ve kullanıcı kararı veri tabanından geri okunur. | FR-08, FR-10 | AC-07.1 (danışman görünümü: FR-10.2) |
| **AC-08** | Repo temiz kurulumda örnek veriyle çalıştırılabilir; gizli anahtar içermez. | NFR-02, NFR-03 | NFR-02.1, NFR-03.1 (bkz. #6, #8, #22) |

## 5. MVP dışında bırakılanlar ve gerekçeleri

| Kapsam dışı özellik | Gerekçe | İlgili karar / issue |
| --- | --- | --- |
| Gerçek kullanıcı girişi, parola ve oturum yönetimi | Şartname kimlik doğrulamayı zorunlu kılmaz; 4 haftalık süre veri tabanı, kural doğrulayıcı ve AI katmanlarına odaklanacaktır. Gerçek veri olmadığı için parola saklama riski de oluşmaz. | **KK-03** |
| Gerçek üniversite yönetmeliği ve OBS/API entegrasyonu | Kurallar ve ders kataloğu örnek/varsayımsaldır; gerçek öğrenci verisi kullanılamaz (**NFR-03**). | **KK-02**, [P3-03](p3-03-akademik-kurallar.md) |
| Danışmanın öğrenci planını düzenlemesi veya resmi onaylaması | MVP'de danışman rolü yalnızca salt okunur inceleme yapar; resmi karar süreci kapsam dışıdır. | [mvp.md](mvp.md), **V-04** |
| Gerçek zamanlı bildirim ve e-posta/SMS hatırlatmaları | Çekirdek planlama, doğrulama ve AI öneri akışını desteklemek için zorunlu değildir. | [mvp.md](mvp.md) |
| PWA (ana ekrana ekleme, çevrimdışı mod, service worker) | İsteğe bağlı bonus kapsamıdır; zorunlu veri tabanı ve AI işlevlerinin yerini almaz. | [#26](https://github.com/C1H4N/YG-Proje3-Grup1/issues/26) |

## 6. Bağlı görevler ve izlenebilirlik

- **Önceki girdi:** [P3-01](p3-01-paydaslar-ve-senaryolar.md) (#1)
- **Bu belgeyi kullananlar:**
  - **#4 (P3-04):** ER diyagramı ve veri sözlüğü taslağı
  - **#12 (P3-11):** [AI girdi/çıktı şeması, hata ve mahremiyet önlemleri](p3-11-ai-tasarimi.md)
  - **#20 (P3-19):** FR/AC/test eşleştirmesi ve uçtan uca kabul testleri
