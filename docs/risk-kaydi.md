# Risk Kaydı

**Görev:** P3-05 · [#5](https://github.com/C1H4N/YG-Proje3-Grup1/issues/5)
**Hazırlayan:** Muhammet Cihan Bayram (Lider)
**Sürüm:** v1 · 1. hafta (ilk değerlendirme)

Bu belge projenin teknik, yapay zekâ ve ekip risklerini, her riskin önlemini ve sorumlusunu listeler. Olasılık ve etki, 1. haftadaki bilgiyle yapılmış ilk tahmindir. Her hafta sonunda gözden geçirilir; değişiklikler aşağıdaki tabloya işlenir.

## Riskler

| ID | Risk | Olasılık | Etki | Önlem | İlgili | Sorumlu | Durum |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R-01 | AI servisi kapalı, yavaş ya da kotası dolmuş olur. | Orta | Yüksek | Dönem planlama AI olmadan da çalışır. AI çağrısı zaman aşımıyla sınırlanır ve hata kullanıcıya anlaşılır bir mesajla gösterilir. | NFR-05, FR-09, AC-06 · #14, #17 | Cihan | Açık |
| R-02 | AI ön koşulu tamamlanmamış, katalogda olmayan ya da AKTS sınırını aşan bir ders önerir. | Yüksek | Yüksek | Her öneri, kullanıcıya gösterilmeden önce deterministik kural doğrulayıcıdan geçer. Çelişen öneri reddedilir ya da uyarıyla gösterilir. | NFR-04, AC-05 · #11, #14, #17 | Cihan | Açık |
| R-03 | API anahtarı repoya ya da istemci koduna sızar. | Orta | Yüksek | Anahtar yalnızca `.env` içindedir ve `.gitignore` ile dışarıda kalır. AI yalnızca sunucudan çağrılır. GitHub push koruması açık. PR incelemesinde anahtar kontrolü yapılır. | NFR-02, AC-08 · #6, #21 | Cihan | Açık |
| R-04 | Örnek veride ya da ekran görüntülerinde gerçek öğrenci bilgisi kullanılır. | Düşük | Yüksek | Bütün seed verisi sentetiktir; öğrenciler takma adla tutulur. | NFR-03 · #3, #8, #21 | Elanur | Açık |
| R-05 | AI'ye gereğinden fazla kişisel veri gönderilir. | Orta | Orta | AI girdisi hedef, tamamlanan dersler, izinli ders kataloğu ve plan kısıtlarıyla sınırlanır. | Şartname 5. bölüm · #12 | Elanur | Açık |
| R-06 | Kullanıcı AI önerisini resmi danışmanlık kararı sanır. | Orta | Orta | Öneri ekranında önerinin tavsiye olduğu açıkça yazılır; kullanıcı öneriyi reddedebilir ya da düzenleyebilir. | FR-07 · #15, #22 | Selin | Açık |
| R-07 | Teknoloji yığını kararı gecikir ve 2. haftadaki geliştirme başlayamaz. | Orta | Yüksek | Yığın 1. hafta içinde ekipçe seçilir ve KK-07'ye yazılır. Analiz ve tasarım görevleri yığından bağımsız ilerler. | #6 | Cihan | Açık |
| R-08 | Üyelerin katkısı GitHub'da izlenemez. | Orta | Yüksek | Her iş issue ile başlar, PR ile biter. `main` korumalıdır. Git kimliğinin GitHub hesabıyla eşleşmesi kuraldır. Birleştirme merge commit iledir. | #24 · CONTRIBUTING | Cihan | Açık |
| R-09 | Parçalar son haftada birleştirilir ve entegrasyon hataları geç fark edilir. | Orta | Yüksek | Her hafta sonunda `main` çalışır durumda tutulur; erken test 2. haftanın sonunda yapılır. | #13 | Cihan | Açık |
| R-10 | AI maliyeti öngörülen sınırı aşar. | Düşük | Orta | Maliyet sınırları aşağıda tanımlanır; sınıra ulaşıldığında AI çağrısı durur ve manuel planlamaya geçilir. | Şartname 5. bölüm · #6 | Cihan | Açık |
| R-11 | Bir üye davetini geç kabul eder ya da görevi zamanında başlamaz. | Orta | Orta | Davet durumu ve görevlerin ilerlemesi her hafta sonunda kontrol edilir. Gecikme issue'ya yazılır; sürerse öğretim elemanına bildirilir. | #5 | Cihan | Açık |
| R-12 | Bütün PR'ları lider incelediği için inceleme darboğaz olur. | Orta | Orta | İnceleme süresi en fazla 24 saattir. Lider yetişemezse ekipten başka bir üye inceler. | KK-05 | Cihan | Açık |
| R-13 | Test/Kalite rolündeki üyenin 3. ve 4. haftadaki yükü fazladır. | Orta | Orta | Test senaryoları 2. haftadan itibaren hazırlanır. Gerekirse lider test işlerine destek verir. | KK-04 · #17, #18, #20, #21 | Cihan | Açık |

## AI maliyet planı

Model ya da servis [#6](https://github.com/C1H4N/YG-Proje3-Grup1/issues/6)'da seçilince bu bölüm doldurulacak. Kararın gerekçesi [karar kaydına](karar-kaydi.md) (KK-07) yazılacak.

| Konu | Değer |
| --- | --- |
| Model / servis ve sürüm | Seçilecek |
| Ücretlendirme | Seçilecek |
| İstek başına en fazla token | Belirlenecek |
| Günlük ya da toplam harcama sınırı | Belirlenecek |
| Sınır aşılınca davranış | AI çağrısı durur, manuel planlama devam eder |
