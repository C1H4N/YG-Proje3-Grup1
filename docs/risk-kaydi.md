# Risk Kaydı

**Görev:** P3-05 · [#5](https://github.com/C1H4N/YG-Proje3-Grup1/issues/5), [#42](https://github.com/C1H4N/YG-Proje3-Grup1/issues/42), [#62](https://github.com/C1H4N/YG-Proje3-Grup1/issues/62)
**Hazırlayan:** Muhammet Cihan Bayram (Lider)
**Sürüm:** v1.4 · 4. hafta (1. ve 3. hafta değerlendirmesi, teslim öncesi risk durumları)

Bu belge projenin teknik, yapay zekâ ve ekip risklerini, her riskin önlemini ve sorumlusunu listeler. Olasılık ve etki, 1. haftadaki bilgiyle yapılmış ilk tahmindir. Olasılık ve etki sonradan değiştiyse nedeni durum sütunundadır. Her hafta sonunda gözden geçirilir; değişiklikler aşağıdaki tabloya işlenir.

## Riskler

| ID | Risk | Olasılık | Etki | Önlem | İlgili | Sorumlu | Durum |
| --- | --- | --- | --- | --- | --- | --- | --- |
| R-01 | AI servisi kapalı, yavaş ya da kotası dolmuş olur. | Yüksek | Yüksek | Dönem planlama AI olmadan da çalışır. AI çağrısı zaman aşımıyla sınırlanır ve hata kullanıcıya anlaşılır bir mesajla gösterilir. | NFR-05, FR-09, AC-06 · #14, #17 | Cihan | Açık. Hata akışı ve elle planlama çalışıyor (#17). Servis 29.12.2026'da 43 isteğin 19'unda geçici hata verdi; canlı demo için yedek akış hazırlanacak (#23) |
| R-02 | AI ön koşulu tamamlanmamış, katalogda olmayan ya da AKTS sınırını aşan bir ders önerir. | Yüksek | Yüksek | Her öneri, kullanıcıya gösterilmeden önce deterministik kural doğrulayıcıdan geçer. Çelişen öneri reddedilir ya da uyarıyla gösterilir. | NFR-04, AC-05 · #11, #14, #17 | Cihan | İzleniyor. 12 öneri denetimi denemesinin hepsi düzeltmeden sonra beklenen sonucu verdi (#17). İyileştirmeden sonra 24 önerinin 24'ü kurala uydu (#60) |
| R-03 | API anahtarı repoya ya da istemci koduna sızar. | Orta | Yüksek | Anahtar yalnızca `.env` içindedir ve `.gitignore` ile dışarıda kalır. AI yalnızca sunucudan çağrılır. GitHub push koruması açık. PR incelemesinde anahtar kontrolü yapılır. | NFR-02, AC-08 · #6, #21 | Cihan | İzleniyor. Git geçmişi 01.01.2027'de yeniden tarandı, anahtar bulunmadı. Son kontrol #21'de |
| R-04 | Örnek veride ya da ekran görüntülerinde gerçek öğrenci bilgisi kullanılır. | Düşük | Yüksek | Bütün seed verisi sentetiktir; öğrenciler takma adla tutulur. | NFR-03 · #3, #8, #21 | Elanur | İzleniyor. Örnek veride yalnızca beş hayalî öğrenci var (#8). Son kontrol #21'de |
| R-05 | AI'ye gereğinden fazla kişisel veri gönderilir. | Orta | Orta | AI girdisi hedef, tamamlanan dersler, izinli ders kataloğu ve plan kısıtlarıyla sınırlanır. | Şartname 5. bölüm · #12 | Elanur | İzleniyor. Takma ad, öğrenci kodu ve not gönderilmiyor (#14). Son kontrol #21'de |
| R-06 | Kullanıcı AI önerisini resmi danışmanlık kararı sanır. | Orta | Orta | Öneri ekranında önerinin tavsiye olduğu açıkça yazılır; kullanıcı öneriyi reddedebilir ya da düzenleyebilir. | FR-07 · #15, #22 | Selin | Kapandı. Uyarı öneri ekranında ve kullanım kılavuzunda yazıyor |
| R-07 | Teknoloji yığını kararı gecikir ve 2. haftadaki geliştirme başlayamaz. | Orta | Yüksek | Yığın 1. hafta içinde ekipçe seçilir ve KK-07'ye yazılır. Analiz ve tasarım görevleri yığından bağımsız ilerler. | #6 | Cihan | Kapandı (KK-07) |
| R-08 | Üyelerin katkısı GitHub'da izlenemez. | Orta | Yüksek | Her iş issue ile başlar, PR ile biter. `main` korumalıdır. Git kimliğinin GitHub hesabıyla eşleşmesi kuraldır. Birleştirme merge commit iledir. | #24 · CONTRIBUTING | Cihan | İzleniyor. Dört üyenin de commit'leri kendi hesabına bağlı; son liste #24'te |
| R-09 | Parçalar son haftada birleştirilir ve entegrasyon hataları geç fark edilir. | Orta | Yüksek | Her hafta sonunda `main` çalışır durumda tutulur; erken test 2. haftanın sonunda yapılır. | #13 | Cihan | İzleniyor. Bütün parçalar `main`'de birlikte çalışıyor; erken test tamamlandı (#13). Son kontrol kabul testinde (#20) |
| R-10 | AI maliyeti öngörülen sınırı aşar. | Düşük | Orta | Maliyet sınırları aşağıda tanımlanır; sınıra ulaşıldığında AI çağrısı durur ve manuel planlamaya geçilir. | Şartname 5. bölüm · #6 | Cihan | Kapandı. Faturalandırma kapalı, harcama 0 $ |
| R-11 | Bir üye davetini geç kabul eder ya da görevi zamanında başlamaz. | Orta | Orta | Davet durumu ve görevlerin ilerlemesi her hafta sonunda kontrol edilir. Gecikme issue'ya yazılır; sürerse öğretim elemanına bildirilir. | #5 | Cihan | Açık. Bütün davetler kabul edildi. #6 için bir üyenin kurulum denemesi bekleniyor |
| R-12 | Bütün PR'ları lider incelediği için inceleme darboğaz olur. | Orta | Orta | İnceleme süresi en fazla 24 saattir. Lider yetişemezse ekipten başka bir üye inceler. | KK-05 | Cihan | İzleniyor. 01.01.2027'de bekleyen PR yoktu |
| R-13 | Test/Kalite rolündeki üyenin 3. ve 4. haftadaki yükü fazladır. | Yüksek | Yüksek | Test senaryoları 2. haftadan itibaren hazırlanır. Gerekirse lider test işlerine destek verir. | KK-04 · #17, #18, #20, #21 | Cihan | Açık. 3. haftanın testleri bitti. #20 ve #21 gecikirse rapor ve hata düzeltmesi de gecikir; hedef 02.01.2027 |
| R-14 | Örnek veri (`seed.sql`) gecikir; uygulama boş açıldığı için erken test ve demo hazırlığı başlayamaz. | Orta | Yüksek | Veri P3-03'te tablo olarak hazır. #8, 2. haftanın öncelikli işidir. Gecikirse engel issue'ya yazılır ve ekipçe tamamlanır. | AC-08 · #8, #13 | Cihan | Kapandı. Örnek veri 29.12.2026'da `main`'e girdi (PR #45) |

**Durumlar:** *Açık*: önlem tamamlanmadı ya da risk sürüyor. *İzleniyor*: önlem çalışıyor, teslimden önce son kez bakılacak. *Kapandı*: risk ortadan kalktı.

## Haftalık değerlendirme

### 1. hafta · 16–23.12.2026

Bu değerlendirme zamanında yazılmadı; 01.01.2027'de GitHub kayıtlarından çıkarıldı.

- **Verilen iş gerçekten çalışıyor mu?** Evet. Uygulama iskeleti, migration altyapısı ve PR kontrolü 22 Aralık'ta `main`'e girdi (PR #31). Senaryolar, gereksinimler, kurallar, ER diyagramı ve wireframe 23 Aralık'ta tamamlandı.
- **Geliştirici katkıları izlenebilir mi?** Evet. Her üyenin işi kendi issue'su ve PR'ıyla geldi: Cihan #31, Elanur #27–#30, Sena #32, Selin #33 ve #35. İncelemede #28 ve #29 için düzeltme istendi, düzeltildikten sonra birleştirildi.
- **Teknik riskler ve engeller kayıtlı mı?** Evet. R-01–R-13 yazıldı. Yığın kararının gecikme riski (R-07), KK-07 ile kapandı.

**1. haftadan kalan:** İskeletin iki üye tarafından daha denenmesi (#6).

### 2. hafta · 25.12.2026

- **Verilen iş gerçekten çalışıyor mu?** Evet. Profil, akademik geçmiş, dönem planı, kural denetimi ve danışman görünümü çalışıyor; `main`'deki 163 test geçiyor. Örnek veri henüz eklenmediği için uygulama boş açılıyor (#8). AI önerisi 3. haftanın işi.
- **Geliştirici katkıları izlenebilir mi?** Evet. Dört üyenin de birleşmiş kod PR'ı var: Cihan #31 ve #40, Elanur #36 ve #37, Sena #38, Selin #35 ve #41.
- **Teknik riskler ve engeller kayıtlı mı?** Evet. Açık risklerin durumu güncellendi, R-14 eklendi.

**2. haftadan kalanlar:** Örnek veri (#8), erken test (#13), iskeletin iki üye tarafından daha denenmesi (#6).

### 3. hafta · 30.12.2026

Bu değerlendirme 01.01.2027'de yazıldı.

- **Verilen iş gerçekten çalışıyor mu?** Evet. Öğrenci gerçek AI'dan öneri alıyor, öneri kurallarla denetleniyor, karar ve geçmiş saklanıyor. `main`'deki 245 test geçiyor. Testlerde bulunan üç hata (#44, #48, #49) düzeltildi.
- **Geliştirici katkıları izlenebilir mi?** Evet. Hafta içinde birleşenler: Cihan #43, #47, #54, #55, #56, #61; Elanur #46; Sena #45, #50, #53, #57; Selin #51, #52, #58, #59.
- **Teknik riskler ve engeller kayıtlı mı?** Evet. Risk durumları güncellendi. En önemli iki risk, AI servisinin demo sırasında yanıt vermemesi (R-01) ve son testlerin gecikmesidir (R-13).

**AI kalitesi:** İlk değerlendirmede 8 vakanın 4'ü geçti. Ders durumu ve çakışmalar AI'ya hazır verildikten sonra 24 önerinin 24'ü kurala uydu (#60). Açıklamalarda hata kalabiliyor; yeni yanıtların açıklama puanı henüz verilmedi.

**4. haftaya kalanlar ve hedef tarihleri** (teslim 06.01.2027):

| İş | Sorumlu | Hedef |
| --- | --- | --- |
| #6 kurulum denemesi | Selin | 02.01.2027 |
| #20 kabul testleri, #21 güvenlik testleri | Sena | 02.01.2027 |
| Testlerde çıkan hataların düzeltilmesi | İlgili üye | 03.01.2027 |
| #23 rapor, sunum, demo senaryosu | Selin | 04.01.2027 |
| #24 katkı kontrolü | Cihan | 04.01.2027 |
| Prova ve sürüm etiketi (#25) | Herkes | 05.01.2027 |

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
