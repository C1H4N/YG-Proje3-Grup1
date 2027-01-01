# Üye Bazlı Katkı Raporu

**Görev:** P3-23 · [#24](https://github.com/C1H4N/YG-Proje3-Grup1/issues/24)
**Hazırlayan:** Muhammet Cihan Bayram (Lider)
**Sürüm:** v1 · 4. hafta (01.01.2027'deki kayıtlar; teslimden önce son PR'larla yenilenecek)

Bu rapor her üyenin GitHub'daki issue, PR, commit ve incelemelerini listeler. Sayılar GitHub API'sinden alındı; PR ve commit listelerinde yalnızca `main`'e birleşmiş işler var.

## 1. Özet

| Üye | Rol | Kapanan issue | Birleşen PR | Kod içeren PR | Commit | Onayladığı PR |
| --- | --- | --- | --- | --- | --- | --- |
| Muhammet Cihan Bayram (`C1H4N`) | Lider | 7 | 9 | 6 | 21 | 21 |
| Elanur Kılıç (`elanur-kilic`) | Analist | 6 | 7 | 3 | 15 | 5 |
| Sena Çakmak (`senacakmak6161`) | Test / Kalite | 5 | 7 | 4 | 14 | 4 |
| Selin Özbay (`selinozbay`) | Dokümantasyon / Sunum | 6 | 7 | 4 | 14 | 1 |

- **Her üyenin en az bir birleşmiş kod PR'ı var.**
- **Hesaba bağlanmayan commit yok:** 64 commit'in hepsi dört üyeden birinin GitHub hesabına bağlı.
- "Kod içeren PR": `server/`, `web/`, `tests/` ya da `.github/` altında dosya değiştiren PR. Birleştirme commit'leri sayılmaz.
- Lider bütün üye PR'larını incelediği için onay sayısı onda yüksektir (KK-05). Sayılar işin büyüklüğünü ölçmez; teknik katkı 2. bölümde anlatılır.

**Açık kalan görevler:** [#6](https://github.com/C1H4N/YG-Proje3-Grup1/issues/6) (Cihan), [#20](https://github.com/C1H4N/YG-Proje3-Grup1/issues/20) (Sena), [#21](https://github.com/C1H4N/YG-Proje3-Grup1/issues/21) (Sena), [#23](https://github.com/C1H4N/YG-Proje3-Grup1/issues/23) (Selin), [#24](https://github.com/C1H4N/YG-Proje3-Grup1/issues/24) (Cihan), [#25](https://github.com/C1H4N/YG-Proje3-Grup1/issues/25) (bütün ekip)

## 2. Üyeler

### 2.1 Muhammet Cihan Bayram · Lider

**Teknik katkı**

- Repo, dal koruması, PR kontrolü ve görev panosunu kurdu; risk ve karar kaydını tuttu.
- Uygulama iskeletini ve migration altyapısını yazdı ([#31](https://github.com/C1H4N/YG-Proje3-Grup1/pull/31)).
- Öğrenci, ders, dönem, ders kaydı ve plan API'sini ve yönetim sayfasını yaptı ([#40](https://github.com/C1H4N/YG-Proje3-Grup1/pull/40)).
- AI öneri servisini, hata akışını ve 2. denemedeki girdi iyileştirmesini yaptı ([#47](https://github.com/C1H4N/YG-Proje3-Grup1/pull/47), [#54](https://github.com/C1H4N/YG-Proje3-Grup1/pull/54), [#55](https://github.com/C1H4N/YG-Proje3-Grup1/pull/55), [#61](https://github.com/C1H4N/YG-Proje3-Grup1/pull/61)).

**Issue'lar**

| Issue | Görev | Durum |
| --- | --- | --- |
| [#5](https://github.com/C1H4N/YG-Proje3-Grup1/issues/5) | P3-05: Repo, issue panosu, görev dağılımı, AI maliyet ve risk planı | Kapandı |
| [#6](https://github.com/C1H4N/YG-Proje3-Grup1/issues/6) | P3-05: Teknoloji yığını kararı ve uygulama iskeleti | Açık |
| [#9](https://github.com/C1H4N/YG-Proje3-Grup1/issues/9) | P3-08: Öğrenci, ders ve dönem CRUD ve listeleme API'si | Kapandı |
| [#14](https://github.com/C1H4N/YG-Proje3-Grup1/issues/14) | P3-13: Öğrenci profiline göre ders önerisi üretme | Kapandı |
| [#24](https://github.com/C1H4N/YG-Proje3-Grup1/issues/24) | P3-23: Üye bazlı GitHub katkı kontrolü | Açık |
| [#25](https://github.com/C1H4N/YG-Proje3-Grup1/issues/25) | P3-24: Sürüm etiketi, GitHub ve LMS teslimi, canlı demo | Açık |
| [#42](https://github.com/C1H4N/YG-Proje3-Grup1/issues/42) | P3-05: 2. hafta risk kaydı ve MVP gözden geçirmesi | Kapandı |
| [#48](https://github.com/C1H4N/YG-Proje3-Grup1/issues/48) | Hata: AI önerisi plandaki derslerle birlikte denetlenmiyor | Kapandı |
| [#49](https://github.com/C1H4N/YG-Proje3-Grup1/issues/49) | Hata: Bozuk AI servis yanıtında AI mesajı yerine genel hata dönüyor | Kapandı |
| [#60](https://github.com/C1H4N/YG-Proje3-Grup1/issues/60) | P3-13: AI'ya alınabilir ders ve çakışma bilgisinin hazır verilmesi | Kapandı |

**Pull request'ler**

| PR | Başlık | Birleşme | Kod |
| --- | --- | --- | --- |
| [#31](https://github.com/C1H4N/YG-Proje3-Grup1/pull/31) | P3-05: yığın kararı ve uygulama iskeleti | 22.12.2026 | Evet |
| [#34](https://github.com/C1H4N/YG-Proje3-Grup1/pull/34) | P3-08: API taslağı | 23.12.2026 | – |
| [#40](https://github.com/C1H4N/YG-Proje3-Grup1/pull/40) | P3-08: öğrenci, ders, dönem ve plan API'si, yönetim sayfası | 25.12.2026 | Evet |
| [#43](https://github.com/C1H4N/YG-Proje3-Grup1/pull/43) | P3-05: 2. hafta risk kaydı ve MVP gözden geçirmesi | 29.12.2026 | – |
| [#47](https://github.com/C1H4N/YG-Proje3-Grup1/pull/47) | P3-13: AI öneri servisi ve hata akışı | 29.12.2026 | Evet |
| [#54](https://github.com/C1H4N/YG-Proje3-Grup1/pull/54) | P3-13: bozuk AI servis yanıtında AI hata mesajı dönüyor | 29.12.2026 | Evet |
| [#55](https://github.com/C1H4N/YG-Proje3-Grup1/pull/55) | P3-13: öneri kayıtlı planla birlikte denetleniyor | 29.12.2026 | Evet |
| [#56](https://github.com/C1H4N/YG-Proje3-Grup1/pull/56) | P3-13: gerçek AI denemesi ve ücretsiz katman kotası | 29.12.2026 | – |
| [#61](https://github.com/C1H4N/YG-Proje3-Grup1/pull/61) | P3-13: AI'ya alınabilir ders ve çakışma bilgisi hazır veriliyor | 30.12.2026 | Evet |

**Onayladığı PR'lar:** [#27](https://github.com/C1H4N/YG-Proje3-Grup1/pull/27), [#28](https://github.com/C1H4N/YG-Proje3-Grup1/pull/28), [#29](https://github.com/C1H4N/YG-Proje3-Grup1/pull/29), [#30](https://github.com/C1H4N/YG-Proje3-Grup1/pull/30), [#32](https://github.com/C1H4N/YG-Proje3-Grup1/pull/32), [#33](https://github.com/C1H4N/YG-Proje3-Grup1/pull/33), [#35](https://github.com/C1H4N/YG-Proje3-Grup1/pull/35), [#36](https://github.com/C1H4N/YG-Proje3-Grup1/pull/36), [#37](https://github.com/C1H4N/YG-Proje3-Grup1/pull/37), [#38](https://github.com/C1H4N/YG-Proje3-Grup1/pull/38), [#39](https://github.com/C1H4N/YG-Proje3-Grup1/pull/39), [#41](https://github.com/C1H4N/YG-Proje3-Grup1/pull/41), [#45](https://github.com/C1H4N/YG-Proje3-Grup1/pull/45), [#46](https://github.com/C1H4N/YG-Proje3-Grup1/pull/46), [#50](https://github.com/C1H4N/YG-Proje3-Grup1/pull/50), [#51](https://github.com/C1H4N/YG-Proje3-Grup1/pull/51), [#52](https://github.com/C1H4N/YG-Proje3-Grup1/pull/52), [#53](https://github.com/C1H4N/YG-Proje3-Grup1/pull/53), [#57](https://github.com/C1H4N/YG-Proje3-Grup1/pull/57), [#58](https://github.com/C1H4N/YG-Proje3-Grup1/pull/58), [#59](https://github.com/C1H4N/YG-Proje3-Grup1/pull/59)

<details>
<summary>Commit'ler (21)</summary>

| Commit | Tarih | Mesaj |
| --- | --- | --- |
| [`699a7d6`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/699a7d6) | 16.12.2026 | P3-05: proje iskeleti, katkı kuralları, MVP, risk ve karar kaydı |
| [`13995ab`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/13995ab) | 22.12.2026 | P3-05: uygulama iskeleti, migration altyapısı ve testleri eklendi |
| [`9d9679e`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/9d9679e) | 22.12.2026 | P3-05: yığın kararı (KK-07) ve AI maliyet planı eklendi |
| [`b90ff06`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/b90ff06) | 22.12.2026 | P3-08: API taslağı yazıldı |
| [`bd2319f`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/bd2319f) | 22.12.2026 | P3-05: PR kontrolü ve kurulum adımları eklendi |
| [`764f986`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/764f986) | 23.12.2026 | P3-08: API taslağına ekip kararları ve döngü kuralı eklendi |
| [`28a15df`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/28a15df) | 25.12.2026 | P3-08: ders ve dönem yönetim sayfası eklendi |
| [`6e95875`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/6e95875) | 25.12.2026 | P3-08: API belgesi koda göre güncellendi, ekran görüntüleri eklendi |
| [`7f722b6`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/7f722b6) | 25.12.2026 | P3-05: risk kaydı güncellendi, 2. hafta değerlendirmesi eklendi |
| [`9074bdc`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/9074bdc) | 25.12.2026 | P3-08: yönetim sayfasına başlangıç bağlantısı eklendi |
| [`a1ed372`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/a1ed372) | 25.12.2026 | P3-08: öğrenci, ders, dönem, ders kaydı ve plan uçları eklendi |
| [`cfdc018`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/cfdc018) | 25.12.2026 | P3-05: ders geçmişinin salt okunur olması netleştirildi (KK-08) |
| [`f41381e`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/f41381e) | 25.12.2026 | P3-08: ortak form, pencere ve bildirim bileşenleri eklendi |
| [`24678eb`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/24678eb) | 29.12.2026 | P3-13: AI'ya ders durumu, çakışma ve kalan AKTS hazır veriliyor (#60) |
| [`2b646c5`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/2b646c5) | 29.12.2026 | P3-13: gerçek AI denemesi, örnek istek ve yanıt kaydedildi |
| [`54acbdb`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/54acbdb) | 29.12.2026 | P3-13: öneri isteme ucu ve deneme komutu belgelendi |
| [`7590ce4`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/7590ce4) | 29.12.2026 | P3-13: öneri, kayıtlı plandaki derslerle birlikte denetleniyor (#48) |
| [`7cfedfd`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/7cfedfd) | 29.12.2026 | P3-13: AI öneri servisi ve güvenli hata akışı eklendi |
| [`d55373e`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/d55373e) | 29.12.2026 | P3-13: bozuk AI servis yanıtında genel hata yerine AI mesajı dönüyor (#49) |
| [`ed421d3`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/ed421d3) | 29.12.2026 | P3-13: iyileştirmenin önce/sonra sonuçları ve güncel girdi alanları belgelendi (#60) |
| [`f3adf6e`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/f3adf6e) | 29.12.2026 | P3-13: ücretsiz katman kotası risk kaydına yazıldı |

</details>

### 2.2 Elanur Kılıç · Analist

**Teknik katkı**

- Senaryoları, gereksinimleri, örnek akademik kuralları ve AI girdi/çıktı tasarımını yazdı ([#27](https://github.com/C1H4N/YG-Proje3-Grup1/pull/27)–[#30](https://github.com/C1H4N/YG-Proje3-Grup1/pull/30)).
- KR-01–KR-08 kural doğrulayıcısını ve testlerini yazdı ([#36](https://github.com/C1H4N/YG-Proje3-Grup1/pull/36)).
- Öneri geçmişinin tablolarını, API uçlarını ve ekranlarını yaptı ([#37](https://github.com/C1H4N/YG-Proje3-Grup1/pull/37), [#46](https://github.com/C1H4N/YG-Proje3-Grup1/pull/46)).

**Issue'lar**

| Issue | Görev | Durum |
| --- | --- | --- |
| [#1](https://github.com/C1H4N/YG-Proje3-Grup1/issues/1) | P3-01: Paydaşlar ve üç kullanım senaryosu | Kapandı |
| [#2](https://github.com/C1H4N/YG-Proje3-Grup1/issues/2) | P3-02: FR/NFR listesi ve ölçülebilir kabul kriterleri | Kapandı |
| [#3](https://github.com/C1H4N/YG-Proje3-Grup1/issues/3) | P3-03: Örnek akademik kurallar ve test veri seti | Kapandı |
| [#11](https://github.com/C1H4N/YG-Proje3-Grup1/issues/11) | P3-10: Ön koşul ve dönem yükü kural doğrulayıcısı | Kapandı |
| [#12](https://github.com/C1H4N/YG-Proje3-Grup1/issues/12) | P3-11: AI girdi/çıktı şeması, hata ve mahremiyet önlemleri | Kapandı |
| [#16](https://github.com/C1H4N/YG-Proje3-Grup1/issues/16) | P3-15: Öneri geçmişini ve kullanıcı kararını kaydetme | Kapandı |
| [#25](https://github.com/C1H4N/YG-Proje3-Grup1/issues/25) | P3-24: Sürüm etiketi, GitHub ve LMS teslimi, canlı demo | Açık |

**Pull request'ler**

| PR | Başlık | Birleşme | Kod |
| --- | --- | --- | --- |
| [#27](https://github.com/C1H4N/YG-Proje3-Grup1/pull/27) | P3-01: paydaşlar, kullanıcı hikâyeleri ve kullanım senaryoları eklendi | 23.12.2026 | – |
| [#28](https://github.com/C1H4N/YG-Proje3-Grup1/pull/28) | P3-02: FR/NFR listesi ve ölçülebilir kabul kriterleri eklendi | 23.12.2026 | – |
| [#29](https://github.com/C1H4N/YG-Proje3-Grup1/pull/29) | P3-03: örnek akademik kurallar ve sentetik test veri seti eklendi | 23.12.2026 | – |
| [#30](https://github.com/C1H4N/YG-Proje3-Grup1/pull/30) | P3-11: AI girdi/çıktı şeması, hata ve mahremiyet önlemleri eklendi | 23.12.2026 | – |
| [#36](https://github.com/C1H4N/YG-Proje3-Grup1/pull/36) | P3-10: Ön koşul ve dönem yükü kural doğrulayıcısı | 25.12.2026 | Evet |
| [#37](https://github.com/C1H4N/YG-Proje3-Grup1/pull/37) | P3-15: Öneri geçmişini ve kullanıcı kararını kaydetme | 25.12.2026 | Evet |
| [#46](https://github.com/C1H4N/YG-Proje3-Grup1/pull/46) | P3-15: Öneri geçmişi ekranları | 29.12.2026 | Evet |

**Onayladığı PR'lar:** [#43](https://github.com/C1H4N/YG-Proje3-Grup1/pull/43), [#47](https://github.com/C1H4N/YG-Proje3-Grup1/pull/47), [#54](https://github.com/C1H4N/YG-Proje3-Grup1/pull/54), [#55](https://github.com/C1H4N/YG-Proje3-Grup1/pull/55), [#61](https://github.com/C1H4N/YG-Proje3-Grup1/pull/61)

<details>
<summary>Commit'ler (15)</summary>

| Commit | Tarih | Mesaj |
| --- | --- | --- |
| [`1b03f82`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/1b03f82) | 21.12.2026 | P3-01: paydaşlar, kullanıcı hikâyeleri ve kullanım senaryoları eklendi |
| [`518d0b7`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/518d0b7) | 21.12.2026 | P3-02: FR/NFR listesi ve ölçülebilir kabul kriterleri eklendi |
| [`6b19faa`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/6b19faa) | 21.12.2026 | P3-03: örnek akademik kurallar ve sentetik test veri seti eklendi |
| [`c150462`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/c150462) | 21.12.2026 | P3-11: AI girdi/çıktı şeması, hata ve mahremiyet önlemleri eklendi |
| [`1b409a6`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/1b409a6) | 23.12.2026 | P3-02: alt kriter numaraları FR ve AC kimlikleriyle uyumlandı |
| [`64bf300`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/64bf300) | 23.12.2026 | P3-15: öneri geçmişi, kullanıcı kararı, uçları ve ekran bileşeni eklendi |
| [`7605bb8`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/7605bb8) | 23.12.2026 | P3-01: kural hatalı planı kaydetme, öneriyi uygulama ve V-09 netleştirildi |
| [`ad8c8ff`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/ad8c8ff) | 23.12.2026 | P3-10: kural doğrulayıcı (KR-01–KR-08) ve testleri eklendi |
| [`c846c79`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/c846c79) | 23.12.2026 | P3-03: ders geçmişi dönemleri düzeltildi, sınır değeri vakası (TV-14) eklendi |
| [`e4dc0c6`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/e4dc0c6) | 23.12.2026 | P3-11: saklama alanları ER taslağıyla, model bilgisi KK-07 ile uyumlandı |
| [`a4b8782`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/a4b8782) | 24.12.2026 | P3-10: testler geçici tablolar yerine #8'deki şemayı kullanıyor |
| [`ab01a7e`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/ab01a7e) | 24.12.2026 | P3-15: ayrıntı bölümüne ok işareti ve ekran görüntüleri eklendi |
| [`f1f7f3a`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/f1f7f3a) | 24.12.2026 | P3-15: kısıtlar 001 şemasının kuralına göre adlandırıldı, silme testi eklendi |
| [`7e7582e`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/7e7582e) | 29.12.2026 | P3-15: öneri geçmişi öğrenci menüsüne ve danışman sayfasına bağlandı |
| [`a814c3c`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/a814c3c) | 29.12.2026 | P3-15: ekran görüntüleri uygulamadaki sayfalarla yenilendi |

</details>

### 2.3 Sena Çakmak · Test / Kalite

**Teknik katkı**

- ER diyagramını ve veri sözlüğünü hazırladı ([#32](https://github.com/C1H4N/YG-Proje3-Grup1/pull/32)).
- Veri tabanı şemasını, kısıtları, örnek veriyi ve testlerini yazdı ([#38](https://github.com/C1H4N/YG-Proje3-Grup1/pull/38), [#45](https://github.com/C1H4N/YG-Proje3-Grup1/pull/45)).
- Erken testi ve çelişki testlerini yaptı; üç hatayı buldu ve issue açtı ([#50](https://github.com/C1H4N/YG-Proje3-Grup1/pull/50), [#53](https://github.com/C1H4N/YG-Proje3-Grup1/pull/53) · issue [#44](https://github.com/C1H4N/YG-Proje3-Grup1/issues/44), [#48](https://github.com/C1H4N/YG-Proje3-Grup1/issues/48), [#49](https://github.com/C1H4N/YG-Proje3-Grup1/issues/49)).
- AI değerlendirme ölçütlerini, vakalarını ve vaka çalıştırma komutunu hazırladı ([#39](https://github.com/C1H4N/YG-Proje3-Grup1/pull/39), [#57](https://github.com/C1H4N/YG-Proje3-Grup1/pull/57)).

**Issue'lar**

| Issue | Görev | Durum |
| --- | --- | --- |
| [#4](https://github.com/C1H4N/YG-Proje3-Grup1/issues/4) | P3-04: ER diyagramı ve veri sözlüğü taslağı | Kapandı |
| [#8](https://github.com/C1H4N/YG-Proje3-Grup1/issues/8) | P3-07: İlişkisel şema, bütünlük kısıtları ve örnek veri | Kapandı |
| [#13](https://github.com/C1H4N/YG-Proje3-Grup1/issues/13) | P3-12: Veri tabanı, ekranlar ve kuralların erken testi | Kapandı |
| [#17](https://github.com/C1H4N/YG-Proje3-Grup1/issues/17) | P3-16: Kural çelişkisi ve geçersiz öneriye karşı güvenlik kontrolleri | Kapandı |
| [#18](https://github.com/C1H4N/YG-Proje3-Grup1/issues/18) | P3-17: AI çıktı kalitesi için örnek vaka seti | Kapandı |
| [#20](https://github.com/C1H4N/YG-Proje3-Grup1/issues/20) | P3-19: FR/AC/test eşleştirmesi ve uçtan uca kabul testleri | Açık |
| [#21](https://github.com/C1H4N/YG-Proje3-Grup1/issues/21) | P3-20: Gizli anahtar, kişisel veri, hatalı öneri ve erişim testleri | Açık |
| [#25](https://github.com/C1H4N/YG-Proje3-Grup1/issues/25) | P3-24: Sürüm etiketi, GitHub ve LMS teslimi, canlı demo | Açık |

**Pull request'ler**

| PR | Başlık | Birleşme | Kod |
| --- | --- | --- | --- |
| [#32](https://github.com/C1H4N/YG-Proje3-Grup1/pull/32) | P3-04: ER diyagramı ve veri sözlüğü | 23.12.2026 | – |
| [#38](https://github.com/C1H4N/YG-Proje3-Grup1/pull/38) | P3-07: temel şema ve kısıt testleri | 23.12.2026 | Evet |
| [#39](https://github.com/C1H4N/YG-Proje3-Grup1/pull/39) | P3-17: AI değerlendirme ölçütleri ve vakaları | 23.12.2026 | – |
| [#45](https://github.com/C1H4N/YG-Proje3-Grup1/pull/45) | P3-07: örnek veri ve testleri | 29.12.2026 | Evet |
| [#50](https://github.com/C1H4N/YG-Proje3-Grup1/pull/50) | P3-12: erken test raporu | 30.12.2026 | – |
| [#53](https://github.com/C1H4N/YG-Proje3-Grup1/pull/53) | P3-16: kural çelişkisi ve geçersiz öneri testleri | 29.12.2026 | Evet |
| [#57](https://github.com/C1H4N/YG-Proje3-Grup1/pull/57) | P3-17: AI vaka sonuçları | 29.12.2026 | Evet |

**Onayladığı PR'lar:** [#31](https://github.com/C1H4N/YG-Proje3-Grup1/pull/31), [#34](https://github.com/C1H4N/YG-Proje3-Grup1/pull/34), [#47](https://github.com/C1H4N/YG-Proje3-Grup1/pull/47), [#56](https://github.com/C1H4N/YG-Proje3-Grup1/pull/56)

<details>
<summary>Commit'ler (14)</summary>

| Commit | Tarih | Mesaj |
| --- | --- | --- |
| [`6a97f03`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/6a97f03) | 22.12.2026 | P3-04: diyagram dosyalarının adı ve README bağlantısı düzenlendi |
| [`9c51beb`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/9c51beb) | 22.12.2026 | P3-04: ER diyagramı ve veri sözlüğü taslağı eklendi |
| [`531b077`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/531b077) | 23.12.2026 | P3-04: durum alanı ve silme kuralları için tasarım kararları eklendi |
| [`9198442`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/9198442) | 23.12.2026 | P3-04: tasarım kararları kesinleştirildi, ders silme kuralı eklendi |
| [`950fe5d`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/950fe5d) | 23.12.2026 | P3-07: temel şema ve bütünlük kısıtları eklendi |
| [`9cfa23b`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/9cfa23b) | 23.12.2026 | P3-07: şema kısıtları ve silme kuralları için testler eklendi |
| [`e03af63`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/e03af63) | 23.12.2026 | P3-17: AI değerlendirme ölçütleri ve vakaları yazıldı |
| [`536aa32`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/536aa32) | 25.12.2026 | P3-12: erken test raporu ve ekran görüntüleri eklendi |
| [`c39d98a`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/c39d98a) | 25.12.2026 | P3-07: örnek veri ve testleri eklendi |
| [`14e8b84`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/14e8b84) | 29.12.2026 | P3-17: AI vaka sonuçları eklendi |
| [`63884bb`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/63884bb) | 29.12.2026 | P3-16: testler ve rapor düzeltilen kusurlara göre güncellendi |
| [`6b19be4`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/6b19be4) | 29.12.2026 | P3-12: denemeler Node.js 26 ile tekrarlandı, ortam bilgisi düzeltildi |
| [`cae8de4`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/cae8de4) | 29.12.2026 | P3-17: vaka çalıştırma komutu ve hata hâli sonuçları eklendi |
| [`e7c7db0`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/e7c7db0) | 29.12.2026 | P3-16: çelişki ve bozuk yanıt testleri ile raporu eklendi |

</details>

### 2.4 Selin Özbay · Dokümantasyon / Sunum

**Teknik katkı**

- Wireframe'leri, ekran akışını ve görsel yönü hazırladı ([#33](https://github.com/C1H4N/YG-Proje3-Grup1/pull/33), [#35](https://github.com/C1H4N/YG-Proje3-Grup1/pull/35)).
- Öğrenci, plan ve danışman ekranlarını yaptı; kural mesajının mobilde görünmemesini düzeltti ([#41](https://github.com/C1H4N/YG-Proje3-Grup1/pull/41), [#51](https://github.com/C1H4N/YG-Proje3-Grup1/pull/51)).
- AI önerisi isteme, inceleme ve karar ekranlarını yaptı ([#52](https://github.com/C1H4N/YG-Proje3-Grup1/pull/52)).
- AI teknik akışını ve kullanım kılavuzunu yazdı ([#58](https://github.com/C1H4N/YG-Proje3-Grup1/pull/58), [#59](https://github.com/C1H4N/YG-Proje3-Grup1/pull/59)).

**Issue'lar**

| Issue | Görev | Durum |
| --- | --- | --- |
| [#7](https://github.com/C1H4N/YG-Proje3-Grup1/issues/7) | P3-06: Öğrenci panosu, ders planı ve danışman ekranlarının wireframe'i | Kapandı |
| [#10](https://github.com/C1H4N/YG-Proje3-Grup1/issues/10) | P3-09: Akademik geçmiş ve dönem planlama ekranı | Kapandı |
| [#15](https://github.com/C1H4N/YG-Proje3-Grup1/issues/15) | P3-14: Öneride gerekçe, uyarı ve kullanıcı geri bildirimi | Kapandı |
| [#19](https://github.com/C1H4N/YG-Proje3-Grup1/issues/19) | P3-18: AI teknik akışı ve kullanıcı ekranlarının belgelenmesi | Kapandı |
| [#22](https://github.com/C1H4N/YG-Proje3-Grup1/issues/22) | P3-21: README, kurulum, kullanıcı ve AI sınırlama rehberi | Kapandı |
| [#23](https://github.com/C1H4N/YG-Proje3-Grup1/issues/23) | P3-22: Grup raporu, AI değerlendirme bulguları, sunum ve demo | Açık |
| [#25](https://github.com/C1H4N/YG-Proje3-Grup1/issues/25) | P3-24: Sürüm etiketi, GitHub ve LMS teslimi, canlı demo | Açık |
| [#44](https://github.com/C1H4N/YG-Proje3-Grup1/issues/44) | Hata: Katalogdan ders eklenince kural mesajı ekranda görünmüyor | Kapandı |

**Pull request'ler**

| PR | Başlık | Birleşme | Kod |
| --- | --- | --- | --- |
| [#33](https://github.com/C1H4N/YG-Proje3-Grup1/pull/33) | P3-06: wireframe ve ekran akışı | 23.12.2026 | – |
| [#35](https://github.com/C1H4N/YG-Proje3-Grup1/pull/35) | P3-09: görsel yön ve tema | 22.12.2026 | Evet |
| [#41](https://github.com/C1H4N/YG-Proje3-Grup1/pull/41) | P3-09: akademik geçmiş, dönem planı ve danışman ekranları | 25.12.2026 | Evet |
| [#51](https://github.com/C1H4N/YG-Proje3-Grup1/pull/51) | P3-09: kural mesajı eklenen dersin altında da gösteriliyor | 29.12.2026 | Evet |
| [#52](https://github.com/C1H4N/YG-Proje3-Grup1/pull/52) | P3-14: AI önerisi ekranı ve kullanıcı kararı | 29.12.2026 | Evet |
| [#58](https://github.com/C1H4N/YG-Proje3-Grup1/pull/58) | P3-18: AI teknik akışı ve sınırlamaları | 29.12.2026 | – |
| [#59](https://github.com/C1H4N/YG-Proje3-Grup1/pull/59) | P3-21: kullanım kılavuzu ve README | 29.12.2026 | – |

**Onayladığı PR'lar:** [#40](https://github.com/C1H4N/YG-Proje3-Grup1/pull/40)

<details>
<summary>Commit'ler (14)</summary>

| Commit | Tarih | Mesaj |
| --- | --- | --- |
| [`12c3003`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/12c3003) | 22.12.2026 | P3-06: ekran listesi, akış ve uyarı yerleri yazıldı |
| [`431ec33`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/431ec33) | 22.12.2026 | P3-06: ekranların mobil ve masaüstü wireframe'leri eklendi |
| [`81b5e56`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/81b5e56) | 22.12.2026 | P3-09: görsel yön ve tema eklendi |
| [`bf2df51`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/bf2df51) | 22.12.2026 | P3-06: dönem planı ekranına haftalık pano eklendi |
| [`079deac`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/079deac) | 25.12.2026 | P3-09: kilit dosyası güncel npm çıktısıyla eşitlendi |
| [`3af0dcc`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/3af0dcc) | 25.12.2026 | P3-09: kullanıcı değiştirmekten vazgeçince seçimin silinmesi düzeltildi |
| [`3b80caa`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/3b80caa) | 25.12.2026 | P3-09: haftalık pano, plan özeti ve kural mesajları eklendi |
| [`875bf45`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/875bf45) | 25.12.2026 | P3-09: ekran görüntüleri eklendi, wireframe kararları ve README güncellendi |
| [`f6b5df1`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/f6b5df1) | 25.12.2026 | P3-09: kullanıcı seçimi, pano, profil, geçmiş, plan ve danışman ekranları eklendi |
| [`1ad8805`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/1ad8805) | 29.12.2026 | P3-18: AI teknik akışı, sınırlamaları ve ekran görüntüleri belgelendi |
| [`67dccca`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/67dccca) | 29.12.2026 | P3-14: AI önerisi isteme, inceleme ve karar ekranları eklendi |
| [`a221399`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/a221399) | 29.12.2026 | P3-14: öneri ekranının görüntüleri eklendi, README güncellendi |
| [`c58a8b8`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/c58a8b8) | 29.12.2026 | P3-09: kural mesajı eklenen dersin altında da gösteriliyor (#44) |
| [`f127c99`](https://github.com/C1H4N/YG-Proje3-Grup1/commit/f127c99) | 29.12.2026 | P3-21: kullanım kılavuzu yazıldı, README kurulum bölümü tamamlandı |

</details>

## 3. Nasıl doğrulandı

- **Birleşen PR'lar:** `gh pr list --state merged`
- **Commit'ler:** GitHub API, `repos/C1H4N/YG-Proje3-Grup1/commits`; hesap bilgisi `author.login` alanından
- **Issue'lar:** `gh issue list --state all`, sorumlu alanına göre
- GitHub'da aynı liste: [birleşen PR'lar](https://github.com/C1H4N/YG-Proje3-Grup1/pulls?q=is%3Apr+is%3Amerged) · [katkı grafiği](https://github.com/C1H4N/YG-Proje3-Grup1/graphs/contributors)
