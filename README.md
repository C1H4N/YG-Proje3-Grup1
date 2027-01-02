# AI Destekli Akademik Danışmanlık ve Ders Planlama Sistemi

Yazılım Geliştirme Dersi · Proje 3 · Grup 1

Bu web uygulamasında öğrenci aldığı dersleri, akademik hedeflerini ve dönem planını yönetir. Yapay zekâ, öğrencinin hedefine ve ders geçmişine dayanan gerekçeli ders önerileri sunar. Öneriler yalnızca tavsiyedir: ön koşul ve AKTS kuralları, yapay zekâdan bağımsız çalışan bir kural doğrulayıcıyla denetlenir. Öğrenci öneriyi kabul edebilir, reddedebilir ya da düzenleyebilir. Akademik danışman öğrencinin planını ve öneri geçmişini görür.

> Bu uygulamanın önerileri resmi akademik danışmanlık kararının yerine geçmez.

## Durum

Analiz ve tasarım tamamlandı. Öğrenci profili, akademik geçmiş, dönem planı, kural denetimi, danışman görünümü ve öneri ekranı çalışıyor. Yapay zekâ servisi gerçek modelle denendi.

- Görevler: [Issues](https://github.com/C1H4N/YG-Proje3-Grup1/issues) · [Görev panosu](https://github.com/users/C1H4N/projects/3) · [Kilometre taşları](https://github.com/C1H4N/YG-Proje3-Grup1/milestones)
- **Kullanım: [Kullanım kılavuzu](docs/kullanim-kilavuzu.md)**, adım adım örnek senaryo
- Kapsam: [MVP](docs/mvp.md)
- Kurallar: [Katkı kuralları](CONTRIBUTING.md)

## Ekip

Tüm ekip üyeleri aynı zamanda geliştiricidir. Her üyenin en az iki geliştirme görevi vardır.

| Üye | GitHub | Esas rol | Rol görevleri | Geliştirici görevleri |
| --- | --- | --- | --- | --- |
| Muhammet Cihan Bayram | [@C1H4N](https://github.com/C1H4N) | Lider | P3-05, P3-23 | Yığın kararı ve iskelet, P3-08, P3-13 |
| Elanur Kılıç | [@elanur-kilic](https://github.com/elanur-kilic) | Analist | P3-01, P3-02, P3-03, P3-11 | P3-10, P3-15 |
| Sena Çakmak | [@senacakmak6161](https://github.com/senacakmak6161) | Test / Kalite | P3-12, P3-16, P3-17, P3-19, P3-20 | P3-04, P3-07 |
| Selin Özbay | [@selinozbay](https://github.com/selinozbay) | Dokümantasyon / Sunum | P3-06, P3-18, P3-21, P3-22 | P3-09, P3-14 |

P3-24 (sürüm, teslim ve canlı demo) bütün ekibindir. Görev dağılımının gerekçesi [karar kaydında](docs/karar-kaydi.md) (KK-04).

**Rol sorumlulukları**

- **Lider:** Geliştirme planı, issue ve PR yönetimi, entegrasyon, yapay zekâ riskleri ve teslim.
- **Analist:** Öğrenci ve danışman senaryoları, gereksinimler, akademik kural varsayımları ve kabul kriterleri.
- **Test / Kalite:** CRUD, ön koşul ve AKTS kuralları, yapay zekâ çıktıları, gizlilik, güvenlik, regresyon ve kabul testleri.
- **Dokümantasyon / Sunum:** Wireframe, README, kullanım kılavuzu, yapay zekâ sınırlamaları, grup raporu ve demo.

## Katkılar

| Üye | Başlıca teknik katkı | Birleşen PR'lar |
| --- | --- | --- |
| Cihan | Uygulama iskeleti, servis uçları ve yönetim sayfası, AI öneri servisi | [Liste](https://github.com/C1H4N/YG-Proje3-Grup1/pulls?q=is%3Apr+is%3Amerged+author%3AC1H4N) |
| Elanur | Kural doğrulayıcı, öneri geçmişi ve kullanıcı kararı | [Liste](https://github.com/C1H4N/YG-Proje3-Grup1/pulls?q=is%3Apr+is%3Amerged+author%3Aelanur-kilic) |
| Sena | Veri tabanı şeması ve örnek veri, test ve AI değerlendirmesi | [Liste](https://github.com/C1H4N/YG-Proje3-Grup1/pulls?q=is%3Apr+is%3Amerged+author%3Asenacakmak6161) |
| Selin | Öğrenci, plan, danışman ve AI önerisi ekranları | [Liste](https://github.com/C1H4N/YG-Proje3-Grup1/pulls?q=is%3Apr+is%3Amerged+author%3Aselinozbay) |

Üye bazlı issue, commit, PR ve inceleme listesi: [katkı raporu](docs/p3-23-katki-raporu.md).

## Görev planı

| Hafta | Issue | Görev | Öncelikli rol | Sorumlu |
| --- | --- | --- | --- | --- |
| 1 | [#1](https://github.com/C1H4N/YG-Proje3-Grup1/issues/1) | P3-01 · Paydaşlar ve üç kullanım senaryosu | Analist | Elanur |
| 1 | [#2](https://github.com/C1H4N/YG-Proje3-Grup1/issues/2) | P3-02 · FR/NFR listesi ve ölçülebilir kabul kriterleri | Analist | Elanur |
| 1 | [#3](https://github.com/C1H4N/YG-Proje3-Grup1/issues/3) | P3-03 · Örnek akademik kurallar ve test veri seti | Analist | Elanur |
| 1 | [#4](https://github.com/C1H4N/YG-Proje3-Grup1/issues/4) | P3-04 · ER diyagramı ve veri sözlüğü taslağı | Geliştirici | Sena |
| 1 | [#5](https://github.com/C1H4N/YG-Proje3-Grup1/issues/5) | P3-05 · Repo, issue panosu, görev dağılımı, AI maliyet ve risk planı | Lider | Cihan |
| 1 | [#6](https://github.com/C1H4N/YG-Proje3-Grup1/issues/6) | P3-05 · Teknoloji yığını kararı ve uygulama iskeleti | Lider | Cihan |
| 1 | [#7](https://github.com/C1H4N/YG-Proje3-Grup1/issues/7) | P3-06 · Öğrenci panosu, ders planı ve danışman ekranlarının wireframe'i | Dokümantasyon / Sunum | Selin |
| 2 | [#8](https://github.com/C1H4N/YG-Proje3-Grup1/issues/8) | P3-07 · İlişkisel şema, bütünlük kısıtları ve örnek veri | Geliştirici | Sena |
| 2 | [#9](https://github.com/C1H4N/YG-Proje3-Grup1/issues/9) | P3-08 · Öğrenci, ders ve dönem CRUD ve listeleme API'si | Geliştirici | Cihan |
| 2 | [#10](https://github.com/C1H4N/YG-Proje3-Grup1/issues/10) | P3-09 · Akademik geçmiş ve dönem planlama ekranı | Geliştirici | Selin |
| 2 | [#11](https://github.com/C1H4N/YG-Proje3-Grup1/issues/11) | P3-10 · Ön koşul ve dönem yükü kural doğrulayıcısı | Geliştirici | Elanur |
| 2 | [#12](https://github.com/C1H4N/YG-Proje3-Grup1/issues/12) | P3-11 · AI girdi/çıktı şeması, hata ve mahremiyet önlemleri | Analist | Elanur |
| 2 | [#13](https://github.com/C1H4N/YG-Proje3-Grup1/issues/13) | P3-12 · Veri tabanı, ekranlar ve kuralların erken testi | Test / Kalite | Sena |
| 3 | [#14](https://github.com/C1H4N/YG-Proje3-Grup1/issues/14) | P3-13 · Öğrenci profiline göre ders önerisi üretme | Geliştirici | Cihan |
| 3 | [#15](https://github.com/C1H4N/YG-Proje3-Grup1/issues/15) | P3-14 · Öneride gerekçe, uyarı ve kullanıcı geri bildirimi | Geliştirici | Selin |
| 3 | [#16](https://github.com/C1H4N/YG-Proje3-Grup1/issues/16) | P3-15 · Öneri geçmişini ve kullanıcı kararını kaydetme | Geliştirici | Elanur |
| 3 | [#17](https://github.com/C1H4N/YG-Proje3-Grup1/issues/17) | P3-16 · Kural çelişkisi ve geçersiz öneriye karşı güvenlik kontrolleri | Test / Kalite | Sena |
| 3 | [#18](https://github.com/C1H4N/YG-Proje3-Grup1/issues/18) | P3-17 · AI çıktı kalitesi için örnek vaka seti | Test / Kalite | Sena |
| 3 | [#19](https://github.com/C1H4N/YG-Proje3-Grup1/issues/19) | P3-18 · AI teknik akışı ve kullanıcı ekranlarının belgelenmesi | Dokümantasyon / Sunum | Selin |
| 4 | [#20](https://github.com/C1H4N/YG-Proje3-Grup1/issues/20) | P3-19 · FR/AC/test eşleştirmesi ve uçtan uca kabul testleri | Test / Kalite | Sena |
| 4 | [#21](https://github.com/C1H4N/YG-Proje3-Grup1/issues/21) | P3-20 · Gizli anahtar, kişisel veri, hatalı öneri ve erişim testleri | Test / Kalite | Sena |
| 4 | [#22](https://github.com/C1H4N/YG-Proje3-Grup1/issues/22) | P3-21 · README, kurulum, kullanıcı ve AI sınırlama rehberi | Dokümantasyon / Sunum | Selin |
| 4 | [#23](https://github.com/C1H4N/YG-Proje3-Grup1/issues/23) | P3-22 · Grup raporu, AI değerlendirme bulguları, sunum ve demo | Dokümantasyon / Sunum | Selin |
| 4 | [#24](https://github.com/C1H4N/YG-Proje3-Grup1/issues/24) | P3-23 · Üye bazlı GitHub katkı kontrolü | Lider | Cihan |
| 4 | [#25](https://github.com/C1H4N/YG-Proje3-Grup1/issues/25) | P3-24 · Sürüm etiketi, GitHub ve LMS teslimi, canlı demo | Tüm ekip | Hepsi |
| — | [#26](https://github.com/C1H4N/YG-Proje3-Grup1/issues/26) | Bonus · PWA (isteğe bağlı) | — | Atanmadı |

Her issue'da beklenen çıktı, doğrulama ölçütü, ilgili gereksinimler ve bağımlılıklar yazılıdır.

## Güvenlik ve veri kuralları

- API anahtarları ve parolalar yalnızca `.env` dosyasında tutulur. `.env` repoya eklenmez; gereken değişkenler [.env.example](.env.example) dosyasında adıyla listelenir.
- Yapay zekâ servisi yalnızca sunucu tarafından çağrılır. Anahtar tarayıcıya gönderilmez.
- Gerçek öğrencilere ait kişisel ya da akademik veri kullanılmaz. Örnek veriler sentetiktir, öğrenciler takma adla tutulur.
- Yapay zekâya yalnızca gereken veri gönderilir: hedef, sınıf, tamamlanan ve başarısız dersler, dönemin ders kataloğu, kayıtlı plan ve AKTS sınırları. Takma ad, öğrenci kodu ve notlar gönderilmez ([ayrıntı](docs/p3-18-ai-akisi.md)).
- Yapay zekâ önerisi, kural doğrulayıcıdan geçmeden kullanıcıya kabul edilmiş olarak sunulmaz.
- Ders yönergeleri ve şartname belgeleri repoya eklenmez.

## Kurulum

Gerekenler: [Git](https://git-scm.com) ve [Node.js](https://nodejs.org) 24 ya da 26 (LTS). Ayrı bir veri tabanı sunucusu kurulmaz.

```
git clone https://github.com/C1H4N/YG-Proje3-Grup1.git
cd YG-Proje3-Grup1
npm install
npm run db:sifirla
npm run dev
```

Uygulama http://localhost:5173 adresinde beş örnek öğrenciyle açılır. Durdurmak için terminalde Ctrl+C kullanılır.

| Komut | Ne yapar |
| --- | --- |
| `npm run dev` | Sunucuyu ve ekranları birlikte başlatır; kod değişince yeniler |
| `npm run db:sifirla` | **Yerel veri tabanını siler**, migration'larla yeniden kurar ve örnek veriyi yükler |
| `npm test` | Testleri çalıştırır |
| `npm run ai:dene -- STD-01` | Örnek öğrenci için gerçek AI servisine bir istek gönderir, girdi ve yanıtı yazar. `AI_API_KEY` gerekir |
| `npm run ai:vakalar` | [Değerlendirme vakalarını](docs/p3-17-ai-vaka-seti.md) gerçek AI servisiyle çalıştırır. Kayıtlı yanıtları değiştirmez, yalnızca eksikleri tamamlar. `AI_API_KEY` gerekir |
| `npm run kontrol` | PR'da çalışan kontrollerin aynısı: lint, tip kontrolü, testler, derleme |
| `npm run build` ve `npm start` | Ekranları derler ve hepsini http://localhost:3000 adresinden yayınlar |

**Ayarlar:** `.env` isteğe bağlıdır. Yapay zekâ önerisi için `.env.example` dosyasını `.env` adıyla kopyalayıp `AI_API_KEY` değerini doldurun. Anahtar olmadan da uygulama açılır; yalnızca AI önerisi kapalı olur. Anahtar [Google AI Studio](https://aistudio.google.com/apikey)'dan ücretsiz alınır, faturalandırma açılmaz. Herkes kendi anahtarını kullanır.

**Sorun olursa**

| Belirti | Çözüm |
| --- | --- |
| "Port 5173 is already in use" ya da `EADDRINUSE` | Uygulama başka bir terminalde açıktır; orada Ctrl+C ile kapatın |
| `db:sifirla` "kullanımda" diyor | Uygulamayı ve açık veri tabanı panelini kapatıp yeniden deneyin |
| Öğrenci listesi boş | `npm run db:sifirla` çalıştırılmamıştır |
| "AI servisi bu ortamda yapılandırılmamış" | `.env` yoktur ya da anahtar yanlıştır. Düzelttikten sonra uygulamayı yeniden başlatın |
| "AI öneri servisine şu anda ulaşılamıyor" | Google'ın servisi geçici olarak yoğundur; biraz bekleyip yeniden deneyin |

**Veri tabanına bakmak:** `data/app.db` dosyası [DB Browser for SQLite](https://sqlitebrowser.org) ile açılabilir. Uygulama çalışırken salt okunur açın.

## Klasör yapısı

| Klasör | İçerik | Issue |
| --- | --- | --- |
| `server/api/` | Servis uçları | #9 |
| `server/db/` | Veri tabanı bağlantısı, `migrations/` altında şema, `seed.sql` | #8 |
| `server/kurallar/` | Kural doğrulayıcı (KR-01–KR-08) | #11 |
| `server/oneri/` | Öneri geçmişi ve kullanıcı kararı | #16 |
| `server/ai/` | AI öneri servisi: girdi, Gemini çağrısı, çıktı denetimi, hata akışı | #14 |
| `web/` | Vue ekranları; ortak bileşenler `components/`, öğrenci ekranları `ogrenci/`, dönem planı `plan/`, danışman `danisman/`, AI önerisi `oneri/`, ders ve dönem yönetimi `yonetim/` altında | #9, #10, #15, #16 |
| `tests/` | Testler | Herkes |

**Şema değişikliği:** `server/db/migrations/` altına sıradaki numarayla yeni dosya eklenir (`001_sema.sql`, `002_oneri_gecmisi.sql`). `main`'e girmiş bir dosya sonradan değiştirilmez. Bütün tablolar `STRICT` tanımlanır.

## Belgeler

| Belge | İçerik | Issue | Sorumlu |
| --- | --- | --- | --- |
| [MVP](docs/mvp.md) | Kapsam, kullanıcılar, şartname–görev eşlemesi | #5 | Cihan |
| [Risk kaydı](docs/risk-kaydi.md) | Riskler, önlemler, AI maliyet planı | #5 | Cihan |
| [Karar kaydı](docs/karar-kaydi.md) | Teknik ve yönetsel kararlar, gerekçeleri | #5 | Cihan |
| [Paydaşlar ve senaryolar](docs/p3-01-paydaslar-ve-senaryolar.md) | Paydaşlar, kullanıcı hikâyeleri, senaryolar | #1 | Elanur |
| [Gereksinimler](docs/p3-02-gereksinimler.md) | FR/NFR ve kabul kriterleri | #2 | Elanur |
| [Akademik kurallar](docs/p3-03-akademik-kurallar.md) | Örnek akademik kurallar ve test veri seti | #3 | Elanur |
| [ER diyagramı ve veri sözlüğü](docs/p3-04-er-ve-veri-sozlugu.md) | ER diyagramı, ilişkiler, veri sözlüğü, tasarım kararları | #4 | Sena |
| [Wireframe](docs/p3-06-wireframe.md) | Wireframe ve ekran akışı | #7 | Selin |
| [API](docs/p3-08-api.md) | Servis uçları | #9 | Cihan |
| [AI tasarımı](docs/p3-11-ai-tasarimi.md) | AI girdi/çıktı şeması, hata ve mahremiyet önlemleri | #12 | Elanur |
| [Erken test raporu](docs/p3-12-erken-test-raporu.md) | Erken test sonuçları | #13 | Sena |
| [Gerçek AI denemesi](docs/p3-13-gercek-ai-denemesi.md) | Gerçek modelle ilk sonuçlar, örnek istek ve yanıt | #14 | Cihan |
| [Çelişki testleri](docs/p3-16-celiski-testleri.md) | Kural çelişkisi ve hatalı öneri testleri | #17 | Sena |
| [AI vaka seti](docs/p3-17-ai-vaka-seti.md) | AI değerlendirme vakaları | #18 | Sena |
| [AI teknik akışı](docs/p3-18-ai-akisi.md) | AI teknik akışı ve sınırlamaları | #19 | Selin |
| `docs/p3-19-kabul-testi-matrisi.md` | FR/AC/test eşleştirmesi | #20 | Sena |
| `docs/p3-20-guvenlik-gizlilik-kontrolu.md` | Güvenlik ve gizlilik kontrol listesi | #21 | Sena |
| [Kullanım kılavuzu](docs/kullanim-kilavuzu.md) | Kullanıcı kılavuzu ve AI sınırlamaları | #22 | Selin |
| [Demo senaryosu](docs/demo-senaryosu.md) | Sunum planı, demo adımları ve yedek akış | #23 | Selin |
| `docs/p3-23-katki-raporu.md` | Üye bazlı katkı listesi | #24 | Cihan |

Bağlantısı olmayan belgeler ilgili issue tamamlandığında eklenecek.
