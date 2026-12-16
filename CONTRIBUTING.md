# Katkı Kuralları

Bu kurallar projenin ilk gününden itibaren bütün ekip için geçerlidir. Değerlendirmede GitHub'daki issue, commit ve PR kayıtları kişisel katkının zorunlu kanıtıdır; bu yüzden kurallar hem düzen hem de herkesin emeğinin görünür olması içindir. Bir kuralın değişmesi gerekirse önce issue açılır, karar [karar kaydına](docs/karar-kaydi.md) yazılır.

## 1. Başlamadan önce

- Git kimliğin GitHub hesabınla aynı olmalı. Aksi hâlde commit'lerin profiline bağlanmaz ve katkın görünmez:

  ```
  git config user.name "Ad Soyad"
  git config user.email "<GitHub hesabına kayıtlı e-posta>"
  ```

- Herkes yalnızca kendi GitHub hesabıyla commit ve push yapar.
- Ders belgelerini yerelde `hoca-belgeleri/` klasöründe tutabilirsin. Bu klasör `.gitignore` ile repo dışında kalır.

## 2. Issue

- Her iş bir issue ile başlar. Eylem planındaki görevlerin issue'ları açılmıştır; listede olmayan bir iş için şablonla yeni issue açılır.
- Başlık görev koduyla başlar: `P3-06: …`. Testte bulunan kusurlar için **Hata** şablonu kullanılır ve `hata` etiketi eklenir.
- Her issue'da sorumlu, kilometre taşı (hafta), etiket, beklenen çıktı ve doğrulama ölçütü bulunur.
- İşe başlayınca görev panosunda kartı "In Progress" sütununa taşı. Engel çıkarsa issue'ya yorum olarak yaz; yalnızca mesajlaşma uygulamasında konuşulan bir engel kayıt sayılmaz.
- Issue, onu çözen PR birleştirildiğinde kapanır. Elle kapatılacaksa nedeni yorum olarak yazılır.

## 3. Dal

- `main` dalına doğrudan push yapılamaz; her değişiklik PR ile gelir. Bu kural GitHub'da dal korumasıyla zorunludur ve lider için de geçerlidir.
- Dal `main`'in güncel hâlinden açılır. Adı küçük harfle, Türkçe karaktersiz ve tireyle yazılır:
  - görev: `p3-06-wireframe`, `p3-10-kural-dogrulayici`
  - hata: `hata-31-akts-siniri`
- Bir dal tek bir issue içindir.

## 4. Commit

- Mesaj görev koduyla başlar ve ne yapıldığını söyler:
  - `P3-06: öğrenci panosu wireframe'i eklendi`
  - `P3-10: AKTS üst sınırı kuralı ve testleri eklendi`
  - Hata düzeltmesi: `P3-10: ön koşul zincirinde döngü hatası düzeltildi (#31)`
- Her commit tek bir mantıklı değişiklik içerir. "güncelleme", "fix", "son hâli" gibi açıklamasız mesajlar kullanılmaz.
- Commit'ler işin yapıldığı günlerde atılır. Haftanın işini son gün tek commit'te göndermek katkının izlenmesini zorlaştırır.
- `.env`, anahtar, parola, gerçek kişisel veri, derleme çıktısı ve `node_modules` gibi bağımlılık klasörleri commit edilmez.

## 5. Pull request

- PR şablonu doldurulur. Açıklamada `Closes #<issue no>` bulunur; böylece PR birleşince issue kapanır.
- PR en az bir onay almadan ve bütün yorumları çözülmeden birleştirilemez (dal koruması bunu zorunlu tutar).
- Üyelerin PR'larını lider inceler ve birleştirir; liderin PR'larını ekipten başka bir üye onaylar. İnceleme en geç 24 saat içinde yapılır.
- Birleştirme yöntemi **merge commit**'tir. Squash ve rebase kapalıdır; böylece her üyenin commit'leri `main` geçmişinde kendi adıyla kalır.
- Birleşen dal otomatik silinir.
- PR küçük tutulur. Kod, belge ve ekran değişiklikleri aynı issue'ya aitse aynı PR'da olabilir.

### İnceleme kontrol listesi

İnceleyen kişi onaylamadan önce şunlara bakar:

- [ ] Issue'daki doğrulama ölçütleri karşılanıyor ve PR'da kanıtı var
- [ ] Değişiklik yerelde çalıştırıldı ya da testleri geçti
- [ ] Repoda anahtar, parola ya da `.env` yok
- [ ] Gerçek öğrenci verisi yok
- [ ] Adlandırma ve dosya yeri kurallara uygun
- [ ] Yapay zekâ önerisi kural doğrulayıcıdan geçmeden kabul edilmiş gibi gösterilmiyor

## 6. Tamamlanma tanımı

Bir görev ancak şu koşulların hepsi sağlanınca tamamlanmış sayılır:

1. Beklenen çıktı repoda.
2. Issue'daki doğrulama ölçütlerinin hepsi işaretli.
3. Kanıt (ekran görüntüsü, test kaydı, dosya bağlantısı) issue'da ya da PR'da.
4. PR onaylandı ve `main`'e birleşti.
5. Görevden etkilenen belgeler (README, veri sözlüğü, karar kaydı vb.) güncellendi.

## 7. Belge ve dosya adlandırma

- Görev çıktısı olan belgeler `docs/p3-XX-konu.md` biçiminde adlandırılır: `docs/p3-03-akademik-kurallar.md`. Dosya adı Türkçe karaktersiz, küçük harf ve tireli olur.
- Her belgenin başında şu bilgiler bulunur:

  ```
  **Görev:** P3-XX · #<issue no>
  **Hazırlayan:** Ad Soyad (rol)
  **Sürüm:** v1 · X. hafta
  ```

- Görseller `docs/gorseller/` altında durur. Diyagramların kaynak dosyası (.drawio vb.) görselin yanına eklenir.
- Veri tabanı tablo ve sütun adları Türkçe ASCII ve snake_case'tir: `ogrenci`, `ders_kaydi`, `takma_ad` (KK-06). Kod içi adlandırma, seçilen dilin kendi kuralına uyar ve yığınla birlikte belirlenir.
- Ortak yaşayan belgeler (MVP, risk kaydı, karar kaydı) adlarıyla durur ve lider tarafından güncellenir.

## 8. Güvenlik ve veri

- Anahtarlar yalnızca `.env` dosyasındadır. Yeni bir değişken gerekiyorsa adı (değeri değil) `.env.example`'a eklenir.
- Yapay zekâ servisi yalnızca sunucudan çağrılır.
- Örnek veriler sentetiktir; öğrenciler takma adla tutulur. Ekran görüntülerinde de gerçek kişi bilgisi görünmez.
- Yapay zekâya yalnızca hedef, tamamlanan dersler, izinli ders kataloğu ve plan kısıtları gönderilir.
- Yanlışlıkla bir anahtar commit edilirse hemen lidere haber verilir ve anahtar servis tarafında iptal edilip yenilenir. Commit'i silmek tek başına yeterli değildir.

## 9. Haftalık düzen

- Her hafta bir kilometre taşıdır. Hafta sonunda ekip şu üç soruyu cevaplar:
  1. Verilen iş gerçekten çalışıyor mu?
  2. Geliştirici katkıları izlenebilir mi?
  3. Teknik riskler ve engeller kayıtlı mı?
- Lider bu cevapları ve yeni riskleri [risk kaydına](docs/risk-kaydi.md) işler; bitmeyen işlerin yeni tarihini issue'da yazar.
- Haftalık sözlü değerlendirmeye herkes kendi issue ve PR bağlantılarıyla hazır gelir. Herkes yalnızca kendi yaptığını değil, bağlı olduğu işlerin nasıl çalıştığını da açıklayabilmelidir.
