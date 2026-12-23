# Paydaşlar, Kullanıcı Hikâyeleri ve Kullanım Senaryoları

**Görev:** P3-01 · [#1](https://github.com/C1H4N/YG-Proje3-Grup1/issues/1)
**Hazırlayan:** Elanur Kılıç (Analist)
**Sürüm:** v2 · 1. hafta (V-09 ve plan kaydetme adımı netleştirildi)

> **Uyarı:** Bu belgede yer alan tüm kullanıcı profilleri, ders kodları ve akademik süreç örnekleri proje kapsamı için hazırlanmış **sentetik ve varsayımsal** tanımlardır. Uygulamanın üreteceği öneriler **resmi akademik danışmanlık kararının yerine geçmez**.

## 1. Amaç ve kapsam uyumu

Bu belge, AI Destekli Akademik Danışmanlık ve Ders Planlama Sistemi'nin kimler tarafından, hangi amaçlarla kullanılacağını tanımlar. Tüm senaryolar [MVP kapsamı](mvp.md) ve [karar kaydı](karar-kaydi.md) ile uyumludur:

- Kullanıcı girişi, parola ve oturum yönetimi **yoktur**; roller ve sentetik demo kullanıcılar listeden seçilir (**KK-03**).
- Gerçek öğrenci adı, numarası, e-postası veya transkript verisi kullanılmaz; tüm öğrenciler takma adla temsil edilir (**NFR-03**).
- Yapay zekâ (AI) yalnızca **tavsiye** üretir. Ön koşul, dönem AKTS üst sınırı ve katalog geçerliliği gibi akademik kurallar AI'dan bağımsız, **deterministik kural doğrulayıcı** tarafından denetlenir.
- AI servisi erişilemez olduğunda öğrenci dönem planlamasını elle sürdürebilir.

## 2. Paydaş listesi

| Kimlik | Paydaş / Rol | Tip | Temel ihtiyaç | Sistemdeki amaç | MVP'deki yetki sınırı |
| --- | --- | --- | --- | --- | --- |
| **PY-01** | **Öğrenci** | Birincil kullanıcı | Akademik hedefini ve tamamladığı dersleri tek yerde görmek; kurallara uygun dönem planı hazırlamak; gerekçeli ders önerisi almak ve kontrolü elinde tutmak | Dönem planını hatasız oluşturmak, kural ihlallerini erken fark etmek, AI önerisini inceleyip kabul/ret/düzenleme kararı vermek ve geçmiş kararlarını takip etmek | Demo öğrenci seçerek profil/hedef düzenler, ders geçmişini görüntüler, dönem planı oluşturup kaydeder, AI önerisi ister, öneri üzerinde karar verir ve kendi öneri geçmişini görür |
| **PY-02** | **Akademik Danışman** | Birincil kullanıcı | Öğrencinin mevcut dönem planını, kural doğrulama uyarılarını, AI tarafından üretilen öneri gerekçelerini ve öğrencinin bu önerilere verdiği kararları bütünleşik olarak incelemek | Rehberlik görüşmelerinde öğrencinin planına ve AI tavsiyelerine karşı aldığı kararlara hızlıca hâkim olmak | Demo danışman görünümünden seçtiği öğrencinin profilini, dönem planını, kural uyarılarını ve AI öneri geçmişini **salt okunur** görür; planı değiştirmez veya onaylamaz (MVP kapsam dışı) |
| **PY-03** | **Proje Geliştirme ve Test Ekibi** *(ikincil)* | Dolaylı paydaş | Tutarlı sentetik ders kataloğu, açık kural tanımları, izlenebilir gereksinimler ve doğrulanabilir test verisi | Veri tabanı şemasını, deterministik kural doğrulayıcıyı, AI entegrasyonunu ve kabul testlerini eksiksiz geliştirmek | Doğrudan son kullanıcı değildir; [P3-02](p3-02-gereksinimler.md), [P3-03](p3-03-akademik-kurallar.md) ve [P3-11](p3-11-ai-tasarimi.md) çıktılarını kullanır |

### MVP dışında bırakılan paydaşlar

- **Bölüm/Fakülte Yöneticisi ve Öğrenci İşleri:** Gerçek ders kayıt sistemi (OBS), resmi müfredat onayı ve kurumsal entegrasyon kapsam dışıdır.
- **Kimlik Doğrulama Yöneticisi:** Parola sıfırlama, rol tabanlı gerçek erişim denetimi ve SSO kapsam dışıdır (**KK-03**).

## 3. Kullanıcı hikâyeleri

Aşağıdaki hikâyeler, paydaş ihtiyaçlarını ölçülebilir hedeflere dönüştürür.

### Öğrenci (PY-01) hikâyeleri

- **UH-01 (Profil ve ders geçmişi):** *Öğrenci olarak,* demo listeden profilimi seçip akademik hedefimi düzenlemek ve tamamladığım/başarısız olduğum dersleri görüntülemek istiyorum; *böylece* dönem planımı ve alacağım önerileri güncel hedeflerime dayandırabilirim.
- **UH-02 (Manuel dönem planlama ve kural denetimi):** *Öğrenci olarak,* hedef dönem için katalogdan ders seçip planımı kaydetmek ve ön koşul ya da AKTS ihlali varsa anında uyarı görmek istiyorum; *böylece* kurallara aykırı bir dönem planıyla ilerlemeden hataları giderebilirim.
- **UH-03 (Gerekçeli AI önerisi alma):** *Öğrenci olarak,* akademik hedefim ve ders geçmişime göre gerekçeli ve hangi bilgilere dayandığı açıklanmış bir AI ders önerisi almak istiyorum; *böylece* hedeflerime uygun dersleri daha bilinçli değerlendirebilirim.
- **UH-04 (Tavsiye üzerinde kontrol — kabul / ret / düzenleme):** *Öğrenci olarak,* AI önerisini resmi karar yerine tavsiye olarak görmek ve öneriyi kabul etmek, reddetmek ya da düzenleyip plana aktarmak istiyorum; *böylece* planımın son kararını kendim verebilir ve kararımı kayıt altında tutabilirim.
- **UH-05 (AI kesintisinde süreklilik):** *Öğrenci olarak,* AI servisi yanıt vermediğinde ya da hata ürettiğinde anlaşılır bir bilgilendirme mesajı görüp ders planımı elle düzenlemeye devam etmek istiyorum; *böylece* teknik bir servis kesintisi planlama sürecimi engellemez.

### Akademik danışman (PY-02) hikâyeleri

- **UH-06 (Salt okunur plan inceleme):** *Akademik danışman olarak,* demo görünümünde seçtiğim öğrencinin tamamladığı dersleri, mevcut dönem planını ve varsa deterministik kural uyarılarını salt okunur görüntülemek istiyorum; *böylece* öğrenciyle yapacağım görüşmeye hazırlıklı katılabilirim.
- **UH-07 (AI öneri geçmişi ve karar takibi):** *Akademik danışman olarak,* öğrenciye daha önce üretilen AI önerilerini, öneri gerekçelerini, model/sürüm bilgisini, kural doğrulayıcı sonucunu ve öğrencinin kabul/ret/düzenleme kararını incelemek istiyorum; *böylece* önerilerin tutarlılığını ve öğrencinin tercihlerini şeffaf biçimde değerlendirebilirim.

## 4. Kullanım senaryoları

### KS-01: Öğrencinin dönem ders planı oluşturması ve kural denetimi

- **İlgili hikâyeler / gereksinimler:** UH-01, UH-02 · FR-01, FR-02, FR-03, FR-04, FR-05 · AC-01, AC-02, AC-03
- **Birincil aktör:** Öğrenci (PY-01)
- **Ön koşullar:**
  - Sistem temiz kurulum veya örnek (seed) veriyle çalışır durumdadır.
  - En az bir sentetik öğrenci profili, ders kataloğu, ön koşul tanımları ve hedef dönem (`2026-GUZ`) veri tabanında kayıtlıdır.
- **Ana akış:**
  1. Kullanıcı giriş ekranı olmadan rol seçiminden **Öğrenci** görünümünü ve demo listeden kendi sentetik profilini (ör. `Ada`) seçer (**KK-03**).
  2. Akademik hedefini görüntüler; isterse günceller ve kaydeder (FR-01).
  3. Tamamlanan, başarısız olunan ve planlanan derslerini inceler (FR-03).
  4. Hedef dönemi seçip dönem planlama ekranını açar ve izinli ders kataloğundan ders ekler/çıkarır (FR-02, FR-04).
  5. Sistem, seçilen ders listesini **deterministik kural doğrulayıcıya** gönderir (FR-05). AI bu adımda çağrılmaz.
  6. Kural ihlali yoksa plan geçerli olarak işaretlenir. İhlal varsa plan yine kaydedilebilir ama **"Kurala uymuyor"** işaretini taşır; böylece yarım kalan plan kaybolmaz, danışman da hatayı görür. Öğrenci planı veri tabanına kaydeder (FR-04).
  7. Sayfa yenilendiğinde kaydedilen plan ve ders listesi veri tabanından geri okunur (AC-01).
- **Alternatif akışlar:**
  - **KS-01a (Ön koşul eksik — AC-02):** Öğrenci ön koşulu tamamlanmamış bir ders eklediğinde kural doğrulayıcı ilgili kural kimliğini (ör. `KR-02`) ve eksik dersi açıkça belirten bir hata/uyarı döndürür.
  - **KS-01b (AKTS üst sınırı aşımı — AC-03):** Toplam AKTS, örnek üst sınırı (30 AKTS) aştığında sistem toplam yükü ve aşılan miktarı (`KR-03`) işaretler.
  - **KS-01c (Tekrarlı veya katalog dışı ders):** Aynı dersin planda ikinci kez seçilmesi (`KR-04`) veya katalogda bulunmayan ders kodu (`KR-01`) kural doğrulayıcı tarafından yakalanır.
- **Son koşul:** Dönem planı veri tabanında saklanır; kural doğrulama sonucu öğrenciye görünür.

### KS-02: Öğrencinin AI önerisi alması ve değerlendirmesi

- **İlgili hikâyeler / gereksinimler:** UH-03, UH-04 · FR-05, FR-06, FR-07, FR-08, NFR-04, NFR-06 · AC-04, AC-05, AC-07
- **Birincil aktör:** Öğrenci (PY-01)
- **Ön koşullar:**
  - Öğrenci demo profilini ve hedef dönemini seçmiştir.
  - Öğrencinin akademik hedefi ve ders geçmişi mevcuttur.
  - AI servisi erişilebilir ve sunucu tarafında yapılandırılmıştır (`.env`).
- **Ana akış:**
  1. Öğrenci planlama ekranından **AI Önerisi Al** işlemini başlatır.
  2. Sunucu, yalnızca asgari gerekli verileri (hedef, seviye, tamamlanan/başarısız ders kodları, izinli katalog, plan kısıtları) AI servisine gönderir; tanımlayıcı kişisel bilgi göndermez (**NFR-03**, şartname 5. bölüm).
  3. AI servisi, yapılandırılmış bir öneri çıktısı (önerilen dersler, gerekçe, dayandığı bilgiler/hedef, belirsizlik/uyarılar) döndürür (FR-06, NFR-06).
  4. Sunucu, dönen öneriyi kullanıcıya kesin sonuç olarak sunmadan önce **deterministik kural doğrulayıcıdan** geçirir (NFR-04, AC-05).
  5. Arayüz, öneriyi açıkça **"Tavsiye"** etiketi ve *"Bu öneri resmi akademik danışmanlık kararının yerine geçmez."* uyarısı ile birlikte, varsa doğrulayıcı uyarılarını göstererek listeler (FR-07).
  6. Öğrenci öneriyi **kabul eder**, **reddeder** veya **düzenleyerek** (ders ekleyip çıkararak) planına uygular (FR-07). Kural ihlali olan öneri doğrudan kabul edilemez, yalnızca düzenlenir ya da reddedilir. Kabul edilen dersler plandaki derslere eklenir; plan, öğrenci kaydedince değişir.
  7. Sistem; öneri içeriğini, gerekçesini, kullanılan model/sürüm bilgisini, kural doğrulayıcı sonucunu ve öğrencinin kararını veri tabanına kaydeder (FR-08, AC-07).
- **Alternatif akışlar:**
  - **KS-02a (AI kural dışı ders önerir — AC-05):** AI ön koşulu eksik, katalog dışı veya AKTS sınırını aşan bir ders önerirse doğrulayıcı çelişkiyi yakalar; öneri **"Kural ihlali var"** uyarısıyla işaretlenir veya ilgili ders otomatik kabul edilmeden reddedilir.
  - **KS-02b (Öğrenci öneriyi reddeder):** Öğrenci öneriyi reddedip kısa bir not/gerekçe (isteğe bağlı) bırakabilir; karar `"reddedildi"` olarak geçmişe yazılır ve mevcut plan değişmez.
  - **KS-02c (Öğrenci öneriyi düzenler):** Öğrenci önerilen derslerden birini çıkarıp başka bir ders ekleyerek uygular; karar `"duzenlendi"` olarak kaydedilir ve son plan ayrıca kural doğrulayıcıdan geçirilir.
- **Son koşul:** AI önerisi, doğrulayıcı sonucu ve kullanıcı kararı öneri geçmişinde kalıcıdır.

### KS-03: Akademik danışmanın öğrenci planını ve öneri geçmişini incelemesi

- **İlgili hikâyeler / gereksinimler:** UH-06, UH-07 · FR-03, FR-08, FR-10 · AC-07
- **Birincil aktör:** Akademik Danışman (PY-02)
- **Ön koşullar:**
  - Sistemde en az bir demo öğrenciye ait kayıtlı dönem planı ve/veya AI öneri geçmişi bulunur.
- **Ana akış:**
  1. Kullanıcı rol seçiminden **Akademik Danışman** görünümünü seçer (**KK-03**).
  2. Demo listeden incelemek istediği öğrenciyi (ör. `Ada`) seçer.
  3. Sistem öğrencinin akademik profilini (takma ad, seviye, hedef), ders geçmişini ve aktif dönem planını **salt okunur** olarak gösterir (FR-03, FR-10).
  4. Danışman, planın mevcut kural doğrulama durumunu (geçerli / uyarı / hata) görür.
  5. Danışman **Öneri Geçmişi** bölümünü açarak geçmiş AI önerilerini, gerekçelerini, model/sürüm bilgisini, doğrulayıcı sonuçlarını ve öğrencinin verdiği kararları (kabul, ret, düzenleme) tarih sırasıyla inceler (FR-08, FR-10, AC-07).
- **Alternatif akışlar:**
  - **KS-03a (Henüz öneri veya plan yok):** Seçilen öğrencinin kayıtlı planı ya da AI önerisi yoksa sistem hata vermeden boş durum mesajı gösterir.
  - **KS-03b (Salt okunur kısıtı):** Danışman görünümünde plan ekleme/silme, ders düzenleme ve karar değiştirme kontrolleri kapalıdır / gösterilmez (MVP kapsam dışı).
- **Son koşul:** Danışman öğrencinin planına ve öneri geçmişine ilişkin hiçbir veriyi değiştirmeden incelemeyi tamamlar.

### KS-04: AI servisi erişilemez olduğunda güvenli hata ve manuel planlama

- **İlgili hikâyeler / gereksinimler:** UH-05 · FR-09, NFR-05 · AC-06
- **Birincil aktör:** Öğrenci (PY-01)
- **Ön koşullar:**
  - AI servisi kapalı, ağ erişimi kesik, kota dolmuş, yanıt zaman aşımına uğramış veya çıktı bozuk/şema dışı durumdadır.
- **Ana akış:**
  1. Öğrenci **AI Önerisi Al** işlemini başlatır.
  2. Sunucu belirlenen zaman aşımı içinde geçerli yanıt alamaz ya da şema doğrulaması başarısız olur (ayrıntılar: [P3-11](p3-11-ai-tasarimi.md)).
  3. Uygulama çökmez; teknik yığın izi veya API anahtarı sızdırmadan anlaşılır bir bilgilendirme mesajı gösterir (FR-09).
  4. Öğrenci, AI önerisi olmadan ders ekleme/çıkarma, kural doğrulama ve plan kaydetme adımlarını (KS-01) eksiksiz sürdürür (NFR-05, AC-06).
- **Son koşul:** Mevcut kayıtlı dönem planı bozulmaz; manuel planlama çalışır durumda kalır.

## 5. Varsayımlar listesi

Kesin olmayan ve kurumsal yönetmelikten alınmamış tüm noktalar aşağıda **varsayım** olarak işaretlenmiştir.

| Kimlik | Kategori | Varsayım | Etki alanı | Doğrulama / değişiklik yolu |
| --- | --- | --- | --- | --- |
| **V-01** | Kapsam | Uygulamada gerçek kullanıcı girişi, parola ve oturum yönetimi olmayacak; öğrenci ve danışman rolleri demo kullanıcı seçimiyle simüle edilecektir (**KK-03**). | KS-01 – KS-04, FR-10 | Kapsam değişirse [karar kaydına](karar-kaydi.md) yeni kayıt açılır |
| **V-02** | Veri gizliliği | Tüm öğrenciler sentetik ve takma adlıdır; gerçek öğrenci verisi veya kimlik numarası işlenmeyecektir (**NFR-03**). | PY-01, KS-01 – KS-03 | [P3-03](p3-03-akademik-kurallar.md) ve P3-20 güvenlik testleri |
| **V-03** | Akademik kurallar | Ders kataloğu, ön koşul zincirleri, dönem AKTS üst sınırı (30 AKTS) ve zaman çakışması kuralları **örnek/varsayımsal** olarak tanımlanmıştır; hiçbir üniversitenin resmi yönetmeliği değildir. | KS-01, KS-02, FR-05 | [P3-03](p3-03-akademik-kurallar.md) |
| **V-04** | Danışman yetkisi | Akademik danışman MVP'de yalnızca salt okunur inceleme yapar; planı düzenleme, reddetme veya resmi onaylama işlevi yoktur. | PY-02, KS-03, FR-10 | [MVP kapsamı](mvp.md) |
| **V-05** | Öğrenci–plan ilişkisi | Bir öğrencinin bir hedef dönem için bir aktif taslak/kayıtlı dönem planı tutması MVP için yeterlidir. | KS-01, P3-04 | ER diyagramı (#4) ile netleşir |
| **V-06** | Dil | Arayüz dili, belgeler ve AI öneri/gerekçe metinleri Türkçe olacaktır; veri tabanı adları Türkçe ASCII snake_case standardına uyacaktır (**KK-06**). | Tüm ekran ve belgeler | [KK-06](karar-kaydi.md) |
| **V-07** | AI erişimi ve kota | AI önerileri harici bir API ya da açık kaynak bir modelle yalnızca sunucu tarafından üretilecektir; ücretsiz/düşük maliyetli kota sınırı olacağı varsayılmaktadır. | KS-02, KS-04 | Teknoloji yığını (#6, KK-07) ve AI maliyet planı (#5) |
| **V-08** | Başarı notu | Ön koşulun sağlanmış sayılması için öğrencinin ilgili dersi `"tamamlandi"` durumunda ve geçer notla (`AA`–`DD` arası örnek not) tamamlamış olması varsayılır. | KS-01, P3-03 | [P3-03](p3-03-akademik-kurallar.md) |
| **V-09** | Ders programı / çakışma | Derslerin haftalık gün ve saat slotları katalogda örnek veri olarak tutulabilirse zaman çakışması deterministik olarak denetlenir; saat bilgisi olmayan derslerde yalnızca çakışma kontrolü atlanır, ayrıca bulgu üretilmez. | KS-01, P3-03 | [P3-03](p3-03-akademik-kurallar.md) ve kural doğrulayıcı (#11) |
| **V-10** | Danışman seçimi | Danışman görünümünde demo amaçlı tek bir örnek danışman profilinin tüm sentetik öğrencileri görebilmesi yeterlidir; öğrenci–danışman eşleştirme yetki katmanı MVP dışıdır. | KS-03 | [KK-03](karar-kaydi.md) |

## 6. Bağlı görevler ve izlenebilirlik

Bu belgedeki çıktılar aşağıdaki görevler tarafından doğrudan kullanılır:

- **#2 (P3-02):** [FR/NFR ve ölçülebilir kabul kriterleri](p3-02-gereksinimler.md)
- **#3 (P3-03):** [Örnek akademik kurallar ve test veri seti](p3-03-akademik-kurallar.md)
- **#4 (P3-04):** ER diyagramı ve veri sözlüğü taslağı
- **#7 (P3-06):** Öğrenci panosu, ders planı ve danışman ekranlarının wireframe tasarımı
