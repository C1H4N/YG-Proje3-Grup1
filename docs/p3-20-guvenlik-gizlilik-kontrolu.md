# Güvenlik ve Gizlilik Kontrolü

**Görev:** P3-20 · [#21](https://github.com/C1H4N/YG-Proje3-Grup1/issues/21)
**Hazırlayan:** Sena Çakmak (Test/Kalite)
**Sürüm:** v1 · 4. hafta

Bu belge dört soruyu yanıtlar: Anahtar sızmış mı, gerçek kişi verisi var mı, hatalı öneri denetlenmeden geçiyor mu, bir öğrenci başkasının verisine erişebiliyor mu?

## 1. Özet

| Konu | Gereksinim | Sonuç |
| --- | --- | --- |
| Gizli anahtar | NFR-02, AC-08 | Repoda, geçmişte ve istemcide anahtar yok |
| Kişisel veri | NFR-03 | Örnek veride ve görsellerde gerçek öğrenci yok; AI'ya kimlik gitmiyor |
| Hatalı öneri | NFR-04 | Kural dışı öneri kabul edilemiyor |
| Erişim | KK-03 | Başka öğrencinin verisi okunamıyor ve değiştirilemiyor |

Açık kritik bulgu yok. Bilinen sınırlar 6. bölümdedir.

## 2. Nasıl denendi

- **Tarih ve sürüm:** 02.01.2027 · `main`, `ec4d480`
- **Ortam:** Linux, Node.js 26.15.1, Chrome 159; yeni indirilmiş repo, örnek veri
- **AI:** Gerçek servis çağrılmadı. Sunucuya uydurma bir anahtar verildi; AI'ya giden istekler yakalanıp incelendi. Uydurma anahtar sonra ekranda, yanıtlarda, günlükte ve veri tabanında arandı.
- Testleri ve taramaları Claude (yapay zekâ) yaptı.

## 3. Gizli anahtar (NFR-02, AC-08)

| No | Kontrol | Bulunan | Sonuç |
| --- | --- | --- | --- |
| A-01 | Bütün dalların ve PR'ların geçmişi (119 commit) bilinen anahtar kalıplarıyla tarandı | Eşleşme yok | Geçti |
| A-02 | Geçmişte `.env`, veri tabanı, sertifika ya da ders belgesi arandı | Yalnızca `.env.example`; içindeki `AI_API_KEY` boş | Geçti |
| A-03 | `.env` ve `*.db` dosyaları `.gitignore`'da mı | Evet | Geçti |
| A-04 | Derlenmiş istemcide (`dist`) AI adresi, anahtar adı ve model adı arandı | Yok | Geçti |
| A-05 | Tarayıcının 537 isteği izlendi | Hepsi uygulamanın kendi sunucusuna gitti; hiçbirinde anahtar yok | Geçti |
| A-06 | AI'ya giden isteğe bakıldı | Anahtar yalnızca istek başlığında, adreste değil | Geçti |
| A-07 | Sunucu günlüğü ve veri tabanı dosyası arandı | Anahtar yok | Geçti |
| A-08 | AI hata verdiğinde kullanıcıya dönen mesaja bakıldı | Ham servis hatası ve yığın izi yok | Geçti |

A-01'de aranan kalıplar: Google, OpenAI, GitHub, AWS ve Slack anahtarları ile özel anahtar dosyaları. Tarama şu komutla yinelenebilir; çıktının boş olması gerekir:

```
git log --all -p | grep -E "AIza[0-9A-Za-z_-]{30,}|AQ\.[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|PRIVATE KEY[-]----"
```

## 4. Kişisel veri (NFR-03)

| No | Kontrol | Bulunan | Sonuç |
| --- | --- | --- | --- |
| K-01 | `seed.sql` içindeki öğrenciler | Yalnızca Ada, Deniz, Ege, Irmak ve Kuzey; hepsi hayalî | Geçti |
| K-02 | Dosyalarda e-posta, telefon ve 11 haneli numara arandı | Yok | Geçti |
| K-03 | `docs/gorseller` altındaki 53 görsele gözle bakıldı | Yalnızca takma adlar görünüyor | Geçti |
| K-04 | AI'ya giden 4 isteğin içeriği arandı | Takma ad, öğrenci kodu, harf notu ve iç kimlik yok | Geçti |

AI'ya giden alanlar: hedef, sınıf, dönem, tamamlanan ve kalınan dersler, ders kataloğu ve plan kısıtları. `ai-servisi.test.ts` başka alan gitmediğini ayrıca dener.

## 5. Hatalı öneri ve erişim

### Hatalı öneri (NFR-04)

| No | AI'nın yanıtı | Beklenen ve görülen | Sonuç |
| --- | --- | --- | --- |
| H-01 | Katalogda olmayan `YAZ999` | `KR-01`; "Kabul et" isteği `409`; plan değişmedi | Geçti |
| H-02 | Ön koşulu eksik `YAZ301` | `KR-02`; ekranda **Kabul et** düğmesi yok | Geçti |
| H-03 | Bozuk yanıt | `502` ve anlaşılır mesaj; öneri kaydedilmedi | Geçti |
| H-04 | Bir dakikada 4. istek | `429`; istek AI'ya gönderilmedi | Geçti |

Bütün kurallar için denemeler [P3-16](p3-16-celiski-testleri.md) belgesindedir.

### Erişim (KK-03)

| No | Deneme | Beklenen ve görülen | Sonuç |
| --- | --- | --- | --- |
| E-01 | Deniz; Ada'nın planını, önerilerini ve kararlarını okumayı ve değiştirmeyi denedi (7 istek) | Hepsi `403` | Geçti |
| E-02 | Deniz; Ada'nın profilini okumayı ve değiştirmeyi, ders geçmişini okumayı denedi | Hepsi `403` | Geçti |
| E-03 | E-01'deki istekler kullanıcı bilgisi olmadan, plan değiştirme isteği ayrıca 6 bozuk kullanıcı bilgisiyle gönderildi | Hepsi `401` | Geçti |
| E-04 | Danışman; plan, öneri ve karar değiştirmeyi denedi | Hepsi `403` | Geçti |
| E-05 | Deniz, kendi adresinden Ada'nın önerisine karar vermeyi denedi | `404` | Geçti |
| E-06 | E-01–E-05'ten sonra Ada'nın planına ve önerilerine bakıldı | Değişmemiş | Geçti |
| E-07 | Tarayıcıdan `.env`, sunucu kodu ve veri tabanı dosyası istendi | Dosyalar gelmedi, yalnızca uygulama sayfası döndü | Geçti |
| E-08 | Ders kodu yerine SQL komutu gönderildi | `400`; 18 ders de duruyor | Geçti |
| E-09 | Bozuk ve çok büyük istek gönderildi | `400` ve `413`; iç ayrıntı yok | Geçti |

AI servisine istemciden ulaşan ayrı bir uç yoktur. Öneri yalnızca sunucudan istenir.

## 6. Bilinen sınırlar

| Konu | Açıklama |
| --- | --- |
| Gerçek giriş yok | KK-03 gereği parola yoktur. Kullanıcı bilgisini elle değiştiren biri başka öğrenci gibi davranabilir. Testler yalnızca yanlışlıkla erişimi önlediğimizi gösterir. Gerçek kullanımda giriş sistemi gerekir |
| Yalnızca yerel bilgisayar | Sunucu `127.0.0.1` adresini dinler, ağdaki başka bilgisayarlar erişemez. İnternete açılacaksa bu kontroller yeterli değildir |
| Hedef metni AI'ya gider | Öğrenci hedefine gerçek kişi bilgisi yazarsa bu bilgi AI'ya gönderilir. Ekran öğrenciyi uyarır, sistem metni süzmez |
| Geliştirme paketi uyarısı | `npm audit` iki orta düzey uyarı verdi (`minimatch`, [#66](https://github.com/C1H4N/YG-Proje3-Grup1/issues/66)). Çalışan uygulamanın paketlerinde (`npm audit --omit=dev`) uyarı yok |
| Commit e-postaları | Ekip üyelerinin Git'e yazdığı e-posta adresleri commit geçmişinde görünür. Uygulama verisi değildir; isteyen GitHub'ın gizli adresini kullanabilir |
