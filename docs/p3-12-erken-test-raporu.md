# Erken Test Raporu

**Görev:** P3-12 · [#13](https://github.com/C1H4N/YG-Proje3-Grup1/issues/13)
**Hazırlayan:** Sena Çakmak (Test/Kalite)
**Sürüm:** v1.1 · 2. hafta (denemeler 29.12.2026'da projenin desteklediği Node.js sürümüyle tekrarlandı)

Bu rapor veri tabanının, API'nin, ekranların ve kural doğrulayıcının birlikte çalışıp çalışmadığını gösterir.

## 1. Özet

| Bölüm | Deneme | Geçen |
| --- | --- | --- |
| API: ekleme, okuma, güncelleme, silme ve hatalı istekler | 48 | 48 |
| Kural vakaları (P3-03, TV-01–TV-14) | 14 | 14 |
| Ekranlar | 11 | 10 |

Bir kullanım kusuru bulundu (5. bölüm). Veri kaybı ya da çökme görülmedi.

## 2. Nasıl denendi

- **Kod:** `main`, `15f0c19`; üzerine #8'deki `seed.sql`
- **Ortam:** Windows 11, Node.js 26.13, Chrome 156 tabanlı tarayıcı; 1280×900 ve 360×800 ekran
- **Yöntem:** Uygulama temiz veri tabanıyla açıldı. API'ye gerçek HTTP istekleri gönderildi, ekranlar tarayıcıda betikle kullanıldı. Denemeleri Claude (yapay zekâ) çalıştırdı. Ekran görüntüleri 25.12.2026'daki ilk denemedendir; ekran sonuçları ikisinde de aynı çıktı.
- Projenin kendi 170 testi, lint, tip kontrolü ve derleme de geçti.

## 3. API sonuçları

| Kayıt | Ekleme | Okuma | Güncelleme | Silme | Reddedilen hatalı istekler |
| --- | --- | --- | --- | --- | --- |
| Öğrenci | Geçti | Geçti | Geçti | Geçti | Boş hedef ve 9. sınıf (`400`), kullanıcısız istek (`401`), başka öğrencinin profili (`403`), olmayan öğrenci (`404`) |
| Ders | Geçti | Geçti | Geçti | Geçti | 0 AKTS ve olmayan ön koşul (`400`), dolaylı ön koşul döngüsü (`400`), aynı kod (`409`), kullanılan dersi silme (`409`) |
| Dönem | Geçti | Geçti | Geçti | Geçti | İkinci aktif dönem (`409`), kullanılan dönemi silme (`409`) |
| Ders kaydı | Geçti | Geçti | Geçti | Geçti | Tamamlanan derse `FF` (`400`) |
| Dönem planı | Geçti | Geçti | Geçti | Geçti | Aynı ders iki kez (`400`), danışmanın değiştirmesi (`403`) |

## 4. Kural ve ekran sonuçları

P3-03'teki 14 vakanın hepsinde geçerlilik, AKTS toplamı ve bulunan kurallar beklenenle aynı çıktı.

| Deneme | Beklenen | Sonuç |
| --- | --- | --- |
| **AC-01:** Ada'ya dört ders ekle, kaydet, sayfayı yenile | Aynı dört ders durur | Geçti |
| Sunucuyu kapatıp aç | Plan durur | Geçti |
| **AC-01.1:** Ders çıkar, kaydet, yenile | Ders gider, AKTS azalır | Geçti |
| **AC-02:** Irmak'a `YAZ201` ekle | `KR-02`, eksik ders `YAZ102` | Geçti |
| **AC-03:** Ege'ye 32 AKTS'lik altı ders ekle | `KR-03`, 30 sınırı 2 AKTS aşıldı | Geçti |
| **FR-04.1:** Saatleri çakışan planı kaydet | Kaydedilir, "Kurala uymuyor" yazar | Geçti |
| **FR-01.2:** Hedefi boş bırakıp kaydet | Hata yazar, eski bilgi değişmez | Geçti |
| Kaydetmeden plan sayfasından ayrıl | Uyarı çıkar | Geçti |
| **FR-10.2:** Danışman olarak Ada'yı aç | Plan görünür, değiştirme düğmesi yok | Geçti |
| 360 piksel genişlik, beş sayfa | Yana kaydırma yok | Geçti |
| Katalogun altından hatalı ders ekle | Hatanın nedeni görülür | **Kaldı** (HATA-01) |

| AC-01, yenilemeden sonra | AC-02 |
| --- | --- |
| ![Ada'nın kayıtlı planı](gorseller/p3-12/ada-plan-yenilenmis.jpg) | ![Irmak, eksik ön koşul](gorseller/p3-12/irmak-onkosul.jpg) |

| AC-03 | Danışman görünümü |
| --- | --- |
| ![Ege, AKTS aşımı](gorseller/p3-12/ege-akts.jpg) | ![Danışman, Ada](gorseller/p3-12/danisman-ada.jpg) |

## 5. Bulunan kusurlar

| No | Kusur | Önem | Issue | Durum |
| --- | --- | --- | --- | --- |
| HATA-01 | Katalogda aşağıdaki bir ders eklenince kural mesajı ekranın dışında kalıyor. Mobilde öğrenci hata oluştuğunu hiç görmüyor | Orta | [#44](https://github.com/C1H4N/YG-Proje3-Grup1/issues/44) | Düzeltildi (PR #51) |

<img src="gorseller/p3-12/mesaj-mobil.jpg" alt="Mobilde YAZ201 eklendi, hata mesajı görünmüyor" width="240">

## 6. Denenmeyenler

Bu liste denemenin yapıldığı günü gösterir. AI önerisi ve öneri geçmişi sonradan eklendi; sonuçları [P3-16](p3-16-celiski-testleri.md) ve [P3-19](p3-19-kabul-testi-matrisi.md) belgelerindedir.

- AI önerisi (#14) henüz yok; hata ve çelişki testleri #17'de yapılacak.
- Öneri geçmişi (#16) bileşeni hazır ama henüz hiçbir ekrana bağlı değil. API ucu boş liste döndürüyor.
