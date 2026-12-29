# MVP Kapsamı

**Görev:** P3-05 · [#5](https://github.com/C1H4N/YG-Proje3-Grup1/issues/5)
**Hazırlayan:** Muhammet Cihan Bayram (Lider)
**Sürüm:** v1.1 · 2. hafta (P3-01 ve P3-02'ye göre gözden geçirildi)

Bu belge ilk teslim edilecek sürümün neleri kapsadığını ve şartnamedeki her gereksinimin hangi issue ile karşılanacağını gösterir. Belge P3-01 ve P3-02'ye göre gözden geçirildi. Kapsamdaki her değişiklik [karar kaydına](karar-kaydi.md) yazılır.

## Amaç

Öğrenci ders geçmişini görür, hedefini girer, dönem planı oluşturur ve kaydeder. Kural doğrulayıcı planı ön koşul ve AKTS kurallarına göre denetler. Yapay zekâ gerekçeli bir öneri üretir. Öneri kurallardan geçirilir ve tavsiye olarak gösterilir; öğrenci öneriyi kabul eder, reddeder ya da düzenler. Öneri ve karar saklanır, danışman bunları görür. Yapay zekâya ulaşılamazsa öğrenci planını elle yapmaya devam eder.

## Kullanıcılar

| Kullanıcı | Yapabildikleri |
| --- | --- |
| Öğrenci | Profilini ve hedefini düzenler, ders geçmişini görür, dönem planı oluşturur, AI önerisi ister, öneriyi kabul eder, reddeder ya da düzenler, öneri geçmişini görür. |
| Akademik danışman | Seçtiği öğrencinin planını ve öneri geçmişini salt okunur görür. |

Uygulamada kullanıcı girişi yoktur. Sentetik demo kullanıcılar listeden seçilir (KK-03).

## Kapsam dışı

- Gerçek kullanıcı hesabı, parola ve oturum yönetimi (KK-03)
- Gerçek bir kurumun ders kataloğu ya da yönetmeliği; kurallar örnek ve varsayımsaldır
- Danışmanın planı değiştirmesi ya da onaylaması
- Ders geçmişinin ekrandan girilmesi; kayıtlar örnek veriden gelir (KK-08)
- PWA; isteğe bağlı bonus olarak [#26](https://github.com/C1H4N/YG-Proje3-Grup1/issues/26)'da tutulur

## Şartname–görev eşlemesi

Şartnamedeki kimlikler korunmuştur. Gereksinimlerin ölçülebilir hâli P3-02'de, test eşleştirmesi P3-19'da yazılır.

### İşlevsel gereksinimler

| Kimlik | Kısaca | Yapan | Sınayan |
| --- | --- | --- | --- |
| FR-01 | Akademik profil oluşturma ve düzenleme | #9, #10 | #13, #20 |
| FR-02 | Ders, dönem, AKTS ve ön koşul yönetimi | #8, #9 | #13, #20 |
| FR-03 | Tamamlanan ve planlanan derslerin görüntülenmesi | #10 | #20 |
| FR-04 | Dönem planının oluşturulup kaydedilmesi | #9, #10 | #13, #20 |
| FR-05 | Ön koşul ve dönem yükünü denetleyen deterministik kural motoru | #11 | #13, #17 |
| FR-06 | Hedefe ve kayıtlara dayalı gerekçeli AI önerisi | #14 | #18, #20 |
| FR-07 | Önerinin tavsiye olarak sunulması; ret ve düzenleme | #15 | #20 |
| FR-08 | Öneri, gerekçe ve kullanıcı kararının saklanması | #16 | #20 |
| FR-09 | Öneri üretilemediğinde güvenli hata akışı | #14, #15 | #17 |
| FR-10 | Danışman ve öğrenci bakışıyla plan ve geçmiş | #10, #16 | #20 |

### İşlevsel olmayan gereksinimler

| Kimlik | Kısaca | Yapan | Sınayan |
| --- | --- | --- | --- |
| NFR-01 | Mobil ve masaüstüne duyarlı, okunabilir formlar | #7, #10, #15 | #20 |
| NFR-02 | API anahtarı istemcide ve GitHub'da yok | #6, #14 | #21 |
| NFR-03 | Gerçek öğrenci verisi yok | #3, #8 | #21 |
| NFR-04 | AI çıktısı kural kontrolü olmadan kabul edilmez | #11, #14 | #17, #21 |
| NFR-05 | AI kesintisinde manuel planlama çalışır | #14, #15 | #17 |
| NFR-06 | Önerinin hangi hedef ve bilgiye dayandığı belirtilir | #12, #14, #15 | #18 |

### Kabul testleri

| Kimlik | Beklenen sonuç | Yapan | Sınayan |
| --- | --- | --- | --- |
| AC-01 | Plan, sayfa yenilendiğinde kayıtlı kalır | #9, #10 | #13, #20 |
| AC-02 | Ön koşulu eksik ders seçimi uyarı üretir | #11 | #13, #20 |
| AC-03 | AKTS sınırını aşan plan işaretlenir | #11 | #13, #20 |
| AC-04 | AI en az bir gerekçeli, profille ilgili öneri üretir | #14 | #18, #20 |
| AC-05 | AI yanlış ders önerirse kural denetimi yakalar | #11, #14 | #17 |
| AC-06 | AI'ye ulaşılamazsa sistem çökmeden manuel planlama sürer | #14, #15 | #17 |
| AC-07 | Öneri geçmişi ve kullanıcı kararı veri tabanından okunur | #16 | #20 |
| AC-08 | Repo temiz kurulumda örnek veriyle çalışır, gizli anahtar içermez | #6, #8, #22 | #21 |

### Veri modeli

Şartnamedeki önerilen varlıklar (Ogrenci, Ders, Donem, DersKaydi, DonemPlani, DonemPlaniDetay, AI_Oneri) başlangıç noktasıdır. ER diyagramı ve 3NF incelemesi [#4](https://github.com/C1H4N/YG-Proje3-Grup1/issues/4)'te, şema ve seed [#8](https://github.com/C1H4N/YG-Proje3-Grup1/issues/8)'de, öneri geçmişi tabloları [#16](https://github.com/C1H4N/YG-Proje3-Grup1/issues/16)'da yapılır.

### Yapay zekâ kuralları

| Kural | Nerede |
| --- | --- |
| Yalnızca if–else ile yazılmış bir mantık AI sayılmaz; açık kaynak model, harici API ya da öğrenen bir yöntem kullanılır | #6, #14 |
| AI girdisi en az veridir: hedef, tamamlanan dersler, izinli katalog, plan kısıtları | #12, #14 |
| AI çıktısı öneri, gerekçe ve belirsizlik/uyarı alanlarını içerir | #12, #14 |
| Öneri gerçek katalog, ön koşul ve AKTS kontrolleriyle doğrulanır; çelişen çıktı reddedilir ya da uyarılır | #11, #14, #17 |
| Önerinin resmi danışmanlık kararı olmadığı kullanıcıya söylenir | #15, #22 |
| Model/yöntem, sürüm, maliyet sınırı, örnek testler ve başarısızlık durumları raporlanır | #5, #18, #19, #23 |

## Teslim

Teslim listesinin tamamı [#25](https://github.com/C1H4N/YG-Proje3-Grup1/issues/25)'te madde madde işaretlenir.
