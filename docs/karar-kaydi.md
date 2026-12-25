# Karar Kaydı

**Görev:** P3-05 · [#5](https://github.com/C1H4N/YG-Proje3-Grup1/issues/5)
**Hazırlayan:** Muhammet Cihan Bayram (Lider)

Bu belge projede verilen teknik ve yönetsel kararları, değerlendirilen seçenekleri ve gerekçeleri sırayla tutar. Kayıtlar verildikleri gün yazılır ve sonradan değiştirilmez; değişen bir karar için yeni kayıt açılır ve eskisine bağlanır.

## KK-01 · 2026-12-16 · Repo adı ve görünürlüğü

- **Seçenekler:** Özel (private) repo, açık (public) repo
- **Seçilen:** `YG-Proje3-Grup1`, public
- **Gerekçe:** Ad, önceki projelerin adlandırmasını sürdürür. GitHub'ın ücretsiz planında private repoda `main` dalı korunamıyor. Public repoda "PR ve onay olmadan `main`'e değişiklik girmez" kuralı GitHub tarafından zorunlu tutulur ve gizli anahtar taraması açık olur. Öğretim elemanı repoyu davet gerekmeden görür. Veriler sentetik olduğu için açık olmanın gizlilik bedeli yoktur.
- **Bedeli:** Kod herkese açıktır; yanlışlıkla commit edilen bir anahtar herkes tarafından görülür. Önlem: `.gitignore`, GitHub push koruması, PR kontrol listesi ve P3-20 güvenlik testleri.
- **Yazan:** Muhammet Cihan Bayram

## KK-02 · 2026-12-16 · Ders belgeleri repoya eklenmez

- **Seçenekler:** Şartname ve yönergeleri repoda tutmak, repo dışında tutmak
- **Seçilen:** Repo dışında tutmak
- **Gerekçe:** Grup ve rol dağılımı belgesinde başka gruplardaki öğrencilerin ad ve numaraları var; public bir repoya girmesi kişisel verinin yayılması olur. Belgeler öğretim elemanına aittir; repoda yalnızca ekibin ürettiği iş yer alır. Belgedeki kimlikler (FR, NFR, AC, P3-XX) repoda kendi cümlelerimizle kullanılır.
- **Bedeli:** Her üye belgelere ders sisteminden ulaşır. Yerelde `hoca-belgeleri/` klasöründe tutulabilir; klasör `.gitignore` ile dışarıda kalır.
- **Yazan:** Muhammet Cihan Bayram

## KK-03 · 2026-12-16 · Kullanıcı girişi yok, demo kullanıcı seçimi

- **Seçenekler:** E-posta ve parolayla giriş, girişsiz demo kullanıcı seçimi
- **Seçilen:** Girişsiz demo kullanıcı seçimi
- **Gerekçe:** Şartname kimlik doğrulamayı zorunlu tutmuyor. Dört haftalık süre, puanın büyük kısmını taşıyan veri tabanı, kural doğrulama ve yapay zekâ katmanlarına harcanır. Danışman ve öğrenci bakışı (FR-10) rol seçimiyle sağlanır. Gerçek kişi verisi olmadığı için parola saklama riski de doğmaz.
- **Bedeli:** Gerçek erişim kontrolü yoktur. P3-20'deki erişim testleri şunlarla sınırlıdır: AI anahtarına ve AI servisine istemciden doğrudan erişilemez; bir öğrencinin planı başka öğrenci kimliğiyle değiştirilemez.
- **Yazan:** Muhammet Cihan Bayram

## KK-04 · 2026-12-16 · Geliştirici görevlerinin dağılımı

- **Seçenekler:** Geliştirici görevlerini rol yükünü dengeleyerek dağıtmak; ağırlığı lidere vermek
- **Seçilen:** Herkese en az iki geliştirme görevi

  | Üye | Geliştirici görevleri |
  | --- | --- |
  | Cihan (Lider) | Yığın kararı ve iskelet (#6), P3-08 CRUD API (#9), P3-13 AI önerisi (#14) |
  | Elanur (Analist) | P3-10 kural doğrulayıcı (#11), P3-15 öneri geçmişi (#16) |
  | Sena (Test/Kalite) | P3-04 ER (#4), P3-07 şema ve seed (#8) |
  | Selin (Dokümantasyon/Sunum) | P3-09 planlama ekranı (#10), P3-14 öneri ekranı (#15) |

- **Gerekçe:** Bireysel puanın en büyük kalemi GitHub'daki teknik kod katkısıdır, bu yüzden herkesin kod yazacağı görevi var. Liderin rol görevi en az olduğu için sunucu iskeleti ve yapay zekâ entegrasyonu ondadır; AI riskleri ve entegrasyon zaten liderin sorumluluğudur. Kuralları tanımlayan analist onları kodlar. Wireframe'i çizen ekranları kodlar. Test sorumlusu, kural doğrulayıcıyı ve AI kodunu yazmadığı için onları bağımsız test eder. Sena'nın 1. haftada rol görevi olmadığı için ER ve şema ona verildi.
- **Bedeli:** Sena'nın toplam görev sayısı en yüksektir (yedi). Yük haftalara yayıldığı için kabul edildi; 3. ve 4. haftada gerekirse lider test işlerine destek verir.
- **Yazan:** Muhammet Cihan Bayram

## KK-05 · 2026-12-16 · Dal, PR ve birleştirme düzeni

- **Seçenekler:** Herkesin `main`'e push etmesi; PR zorunluluğu. Birleştirme için squash, rebase ya da merge commit
- **Seçilen:** `main` korumalı; PR, bir onay ve çözülmüş yorumlar zorunlu; lider de bu kurala tabi. Birleştirme yalnızca merge commit ile.
- **Gerekçe:** Her değişiklik bir PR ve inceleme kaydı bırakır; bu kayıt hem kalite kontrolü hem de katkı kanıtıdır. Squash birleştirme bir üyenin bütün commit'lerini tek commit'e indirir. Merge commit her üyenin commit'lerini `main` geçmişinde kendi adıyla korur.
- **Bedeli:** Küçük düzeltmeler de PR gerektirir ve inceleme beklenir. İnceleme süresi en fazla 24 saattir.
- **Yazan:** Muhammet Cihan Bayram

## KK-06 · 2026-12-16 · Adlandırma

- **Seçenekler:** İngilizce adlar, Türkçe ASCII adlar
- **Seçilen:** Veri tabanı tablo ve sütunları Türkçe ASCII ve snake_case; belge dosyaları `docs/p3-XX-konu.md`
- **Gerekçe:** Şartnamedeki veri modeli Türkçe adlar kullanıyor (Ogrenci, DersKaydi, takma_ad). Aynı dili kullanmak gereksinim, şema ve rapor arasındaki eşlemeyi kolaylaştırır. Görev koduyla başlayan dosya adları her belgenin hangi göreve ait olduğunu gösterir.
- **Bedeli:** Kod içi adlandırma seçilen dilin kuralına uyacağı için iki dil bir arada bulunabilir; sınır, yığın kararıyla (KK-07) birlikte yazılır.
- **Yazan:** Muhammet Cihan Bayram

## KK-07 · 2026-12-22 · Teknoloji yığını

- **Seçenekler:**
  - Vue + Express + SQLite, tek proje
  - Vue + Express + PostgreSQL
  - Vue + Python FastAPI
  - Next.js (React)
- **Seçilen:** Tek Node.js + TypeScript projesi

  | Katman | Seçim |
  | --- | --- |
  | Ekranlar | Vue 3, Vite, Tailwind CSS |
  | Sunucu | Express |
  | Veri tabanı | SQLite (`better-sqlite3`), elle yazılmış SQL migration ve seed dosyaları, ORM yok |
  | Yapay zekâ | Gemini API ücretsiz katmanı, `gemini-3.5-flash-lite`, JSON şemalı çıktı |
  | Test ve kontrol | Vitest, Supertest, ESLint, TypeScript tip kontrolü, GitHub Actions |
  | Node.js | 24 ya da 26 (ikisi de LTS) |

- **Gerekçe:**
  - Ekip bu araçların çoğunu önceki projelerde kullandı: Vue ve Vitest Proje 1'de, Express ve elle yazılmış SQL Proje 2'de. FastAPI ve Next.js ekip için yeni olurdu.
  - SQLite ayrı bir veri tabanı sunucusu istemez. Uygulama her bilgisayarda aynı üç komutla açılır (AC-08, P3-21). Testler bellekte temiz bir veri tabanıyla çalışır.
  - ORM olmadığı için PK, FK, UNIQUE ve CHECK kısıtları SQL dosyalarında doğrudan görünür.
  - AI yalnızca sunucudan çağrılır, anahtar istemciye gitmez (NFR-02). Bir dil modeli kullanıldığı için öneri yalnızca if–else mantığına dayanmaz.
  - AI anahtarı olmadan da uygulama açılır; bu, AI kesintisinde manuel planlamanın sürmesiyle aynı yoldur (NFR-05, AC-06).
- **Bedeli:**
  - SQLite tipleri gevşek tutar ve yabancı anahtarları varsayılan olarak denetlemez. Bu yüzden bütün tablolar `STRICT` tanımlanır (testle denetlenir) ve her bağlantıda `foreign_keys` açılır.
  - Veri tabanı her bilgisayarda ayrı bir dosyadır. Ortak veri seed dosyasıyla sağlanır.
  - Gemini'nin ücretsiz katmanında gönderilen içerik Google tarafından ürün geliştirmede kullanılabilir ve insanlarca okunabilir. Yalnızca sentetik ve en az veri gönderilir (P3-11). Anahtar alan kişi 18 yaşından büyük olmalıdır.
  - TypeScript 6.0'da tutulur, çünkü ESLint'in TypeScript eklentisi henüz 7'yi desteklemiyor.
- **Kod içi adlandırma (KK-06'nın devamı):** Projeye özgü adlar Türkçe ASCII ve camelCase yazılır (`migrasyonlariUygula`), tipler PascalCase'tir. API'nin JSON alanları veri tabanıyla aynı biçimde snake_case'tir.
- **Yazan:** Muhammet Cihan Bayram

## KK-08 · 2026-12-25 · Ders geçmişi ekranda salt okunurdur

- **Seçenekler:** Öğrencinin geçmiş derslerini ekrandan girmesi; geçmişin örnek veriden gelmesi ve yalnızca gösterilmesi
- **Seçilen:** Geçmiş örnek veriden gelir, ekranda yalnızca gösterilir
- **Gerekçe:** FR-03 derslerin görüntülenmesini istiyor, girilmesini istemiyor. MVP belgesinin bir yerinde "girer" yazması çelişkiydi. Gerçek bir sistemde bu kayıtlar öğrenciden değil, öğrenci işlerinden gelir.
- **Bedeli:** Ekrandan eklenen yeni demo öğrencinin geçmişi boştur; ön koşullu dersleri seçince KR-02 hatası alır. Ders kaydı ekleme ucu API'de hazırdır (#9), gerekirse ekranı sonradan eklenir.
- **Yazan:** Muhammet Cihan Bayram
