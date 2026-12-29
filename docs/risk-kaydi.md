# Risk Kaydı

**Görev:** P3-05 · [#5](https://github.com/C1H4N/YG-Proje3-Grup1/issues/5), [#42](https://github.com/C1H4N/YG-Proje3-Grup1/issues/42)
**Hazırlayan:** Muhammet Cihan Bayram (Lider)
**Sürüm:** v1.3 · 3. hafta (ücretsiz katman kotası eklendi)

Bu belge projenin teknik, yapay zekâ ve ekip risklerini, her riskin önlemini ve sorumlusunu listeler. Olasılık ve etki, 1. haftadaki bilgiyle yapılmış ilk tahmindir. Her hafta sonunda gözden geçirilir; değişiklikler aşağıdaki tabloya işlenir.

## Riskler

| ID | Risk | Olasılık | Etki | Önlem | İlgili | Sorumlu | Durum |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R-01 | AI servisi kapalı, yavaş ya da kotası dolmuş olur. | Orta | Yüksek | Dönem planlama AI olmadan da çalışır. AI çağrısı zaman aşımıyla sınırlanır ve hata kullanıcıya anlaşılır bir mesajla gösterilir. | NFR-05, FR-09, AC-06 · #14, #17 | Cihan | Açık. Elle planlama çalışıyor; hata akışı #14 ve #15 ile gelecek |
| R-02 | AI ön koşulu tamamlanmamış, katalogda olmayan ya da AKTS sınırını aşan bir ders önerir. | Yüksek | Yüksek | Her öneri, kullanıcıya gösterilmeden önce deterministik kural doğrulayıcıdan geçer. Çelişen öneri reddedilir ya da uyarıyla gösterilir. | NFR-04, AC-05 · #11, #14, #17 | Cihan | Açık. Kural doğrulayıcı hazır (#11); AI ile sınanması #17'de |
| R-03 | API anahtarı repoya ya da istemci koduna sızar. | Orta | Yüksek | Anahtar yalnızca `.env` içindedir ve `.gitignore` ile dışarıda kalır. AI yalnızca sunucudan çağrılır. GitHub push koruması açık. PR incelemesinde anahtar kontrolü yapılır. | NFR-02, AC-08 · #6, #21 | Cihan | Açık. 25.12.2026'da git geçmişi tarandı, anahtar bulunmadı |
| R-04 | Örnek veride ya da ekran görüntülerinde gerçek öğrenci bilgisi kullanılır. | Düşük | Yüksek | Bütün seed verisi sentetiktir; öğrenciler takma adla tutulur. | NFR-03 · #3, #8, #21 | Elanur | Açık |
| R-05 | AI'ye gereğinden fazla kişisel veri gönderilir. | Orta | Orta | AI girdisi hedef, tamamlanan dersler, izinli ders kataloğu ve plan kısıtlarıyla sınırlanır. | Şartname 5. bölüm · #12 | Elanur | Açık |
| R-06 | Kullanıcı AI önerisini resmi danışmanlık kararı sanır. | Orta | Orta | Öneri ekranında önerinin tavsiye olduğu açıkça yazılır; kullanıcı öneriyi reddedebilir ya da düzenleyebilir. | FR-07 · #15, #22 | Selin | Açık |
| R-07 | Teknoloji yığını kararı gecikir ve 2. haftadaki geliştirme başlayamaz. | Orta | Yüksek | Yığın 1. hafta içinde ekipçe seçilir ve KK-07'ye yazılır. Analiz ve tasarım görevleri yığından bağımsız ilerler. | #6 | Cihan | Kapandı (KK-07) |
| R-08 | Üyelerin katkısı GitHub'da izlenemez. | Orta | Yüksek | Her iş issue ile başlar, PR ile biter. `main` korumalıdır. Git kimliğinin GitHub hesabıyla eşleşmesi kuraldır. Birleştirme merge commit iledir. | #24 · CONTRIBUTING | Cihan | Açık. Dört üyenin de commit'leri kendi hesabına bağlı |
| R-09 | Parçalar son haftada birleştirilir ve entegrasyon hataları geç fark edilir. | Orta | Yüksek | Her hafta sonunda `main` çalışır durumda tutulur; erken test 2. haftanın sonunda yapılır. | #13 | Cihan | Açık. Ekranlar, API ve kurallar `main`'de birlikte çalışıyor; erken test örnek veriyi bekliyor |
| R-10 | AI maliyeti öngörülen sınırı aşar. | Düşük | Orta | Maliyet sınırları aşağıda tanımlanır; sınıra ulaşıldığında AI çağrısı durur ve manuel planlamaya geçilir. | Şartname 5. bölüm · #6 | Cihan | Açık |
| R-11 | Bir üye davetini geç kabul eder ya da görevi zamanında başlamaz. | Orta | Orta | Davet durumu ve görevlerin ilerlemesi her hafta sonunda kontrol edilir. Gecikme issue'ya yazılır; sürerse öğretim elemanına bildirilir. | #5 | Cihan | Açık. Bütün davetler kabul edildi; görev gecikmesi izleniyor |
| R-12 | Bütün PR'ları lider incelediği için inceleme darboğaz olur. | Orta | Orta | İnceleme süresi en fazla 24 saattir. Lider yetişemezse ekipten başka bir üye inceler. | KK-05 | Cihan | Açık |
| R-13 | Test/Kalite rolündeki üyenin 3. ve 4. haftadaki yükü fazladır. | Orta | Orta | Test senaryoları 2. haftadan itibaren hazırlanır. Gerekirse lider test işlerine destek verir. | KK-04 · #17, #18, #20, #21 | Cihan | Açık |
| R-14 | Örnek veri (`seed.sql`) gecikir; uygulama boş açıldığı için erken test ve demo hazırlığı başlayamaz. | Orta | Yüksek | Veri P3-03'te tablo olarak hazır. #8, 2. haftanın öncelikli işidir. Gecikirse engel issue'ya yazılır ve ekipçe tamamlanır. | AC-08 · #8, #13 | Cihan | Açık |

## Haftalık değerlendirme

### 2. hafta · 25.12.2026

- **Verilen iş gerçekten çalışıyor mu?** Evet. Profil, akademik geçmiş, dönem planı, kural denetimi ve danışman görünümü çalışıyor; `main`'deki 163 test geçiyor. Örnek veri henüz eklenmediği için uygulama boş açılıyor (#8). AI önerisi 3. haftanın işi.
- **Geliştirici katkıları izlenebilir mi?** Evet. Dört üyenin de birleşmiş kod PR'ı var: Cihan #31 ve #40, Elanur #36 ve #37, Sena #38, Selin #35 ve #41.
- **Teknik riskler ve engeller kayıtlı mı?** Evet. Açık risklerin durumu güncellendi, R-14 eklendi.

**2. haftadan kalanlar:** Örnek veri (#8), erken test (#13), iskeletin iki üye tarafından daha denenmesi (#6).

## AI maliyet planı

Seçimin gerekçesi [karar kaydındadır](karar-kaydi.md) (KK-07). Fiyatlar 2026-12-22 tarihinde [Gemini API fiyat sayfasından](https://aistudio.google.com/docs/pricing) alındı.

| Konu | Değer |
| --- | --- |
| Model / servis ve sürüm | Gemini API, `gemini-3.5-flash-lite` (kararlı sürüm) |
| Ücretlendirme | Ücretsiz katman: 0 $. Ücretli katman: 1 milyon girdi token'ı 0,30 $, çıktı token'ı 2,50 $ |
| Harcama sınırı | 0 $. Google projesinde faturalandırma açılmaz; kota dolunca servis isteği reddeder |
| İstek başına en fazla çıktı | 2.000 token |
| Zaman aşımı | 15 saniye |
| İstek sıklığı | Öğrenci başına dakikada en fazla 3 öneri |
| Sınır aşılınca davranış | AI çağrısı durur, manuel planlama devam eder |

**Ücretsiz katmanın kotası** (AI Studio, 29.12.2026, `gemini-3.5-flash-lite`): dakikada 15 istek, günde 500 istek, dakikada 250.000 girdi token'ı. Kota Google projesine bağlıdır, bu yüzden aynı anahtarı kullanan herkes aynı kotayı harcar. Uygulamanın öğrenci başına dakikada 3 istek sınırıyla beş öğrenci aynı anda çalışabilir; daha fazlasında `AI_QUOTA_EXCEEDED` dönebilir.

**Ücretli katmana geçilseydi:** Proje boyunca 1.000 istek, istek başına yaklaşık 2.500 girdi ve 1.000 çıktı token'ı varsayımıyla toplam yaklaşık 3,25 $ tutardı (2,5 milyon × 0,30 $ + 1 milyon × 2,50 $).
