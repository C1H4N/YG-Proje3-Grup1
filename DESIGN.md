# DESIGN.md — AI Destekli Ders Planlama

> Bu dosya projenin görsel kimliğinin tek kaynağıdır. UI ile ilgili her işten önce okunur.
> Buradan sapmak gerekirse önce ekiple konuşulur; kalıcı yeni kararlar buraya eklenir.
> Seçilen yön: Kampüs Panosu, haftalık pano varyasyonu · Son güncelleme: 2026-12-22

## 1. Yön ve kişilik

- **Yön adı:** Kampüs Panosu
- **His:** Kampüsteki ilan panosu gibi sıcak, ferah ve bir bakışta anlaşılır.
- **Referans:** Pano üzerine asılmış ders kartları, haftalık ders programı.

## 2. Renkler

Değerler `web/stil.css` dosyasındadır. Yalnızca açık tema vardır.

| CSS değişkeni | Değer | Kullanım |
| --- | --- | --- |
| `--background` | `#DDEBF7` | Sayfa zemini |
| `--card`, `--popover` | `#FFFFFF` | Kartlar ve açılır katmanlar |
| `--foreground` | `#10233A` | Ana metin |
| `--muted` / `--muted-foreground` | `#EEF5FB` / `#48617C` | Pasif zemin / ikincil metin |
| `--primary` / `--primary-foreground` | `#B93A0E` / `#FFFFFF` | Birincil düğme, seçili menü |
| `--accent` / `--accent-foreground` | `#FBE9E1` / `#A8330B` | İkincil düğme |
| `--destructive` / `--destructive-soft` | `#8E1B3A` / `#FCE8ED` | Kural hatası, silme |
| `--warning` / `--warning-soft` | `#6B4A00` / `#FFF1C9` | Kural uyarısı |
| `--border` | `#C3D7E8` | Ayırıcı çizgi |
| `--input` | `#6B86A1` | Form alanı kenarlığı |
| `--ring` | `#143352` | Klavye odağı |

- **Kiremit rengi yalnızca eylem ve seçili durum içindir.** Bir görünümde tek dolu kiremit düğme bulunur.
- **Hata bordo, eylem kiremittir.** İkisi yakın tonlar olduğu için hata her zaman "Hata:" yazısıyla başlar (NFR-01.2).
- **Kontrast:** Bütün metin çiftleri en az 5,3:1. Form kenarlığı en az 3,1:1.

## 3. Radius

- **Temel değer:** 16 px, kartlarda.
- **Ölçek:** 12 px ders kartı, mesaj ve form alanı; 8 px küçük etiket.
- **İstisna:** Düğmeler tam yuvarlaktır.

## 4. Tipografi

- **Başlık:** Bricolage Grotesque, 700, harf aralığı -0.01em, satır yüksekliği 1.1
- **Gövde:** Figtree, 400 ve 600, satır yüksekliği 1.45
- **Kaynak:** Fontsource paketleri; yazı tipleri projeyle birlikte gelir, internet gerekmez.
- **Boyutlar:** 14 / 16 / 22 / 36 / 44 px. Mobilde sayfa başlığı 30 px. 14 pikselden küçük yazı yoktur.
- **Sayılar:** AKTS toplamı 44 px ve başlık yazı tipiyle.

## 5. Boşluk ve yerleşim

- **Yoğunluk:** Ferah; ama ders listeleri kart içinde kart değil, çizgiyle ayrılmış satırlardır.
- **Adımlar:** 4, 8, 12, 16, 20, 28 px
- **Genişlik:** En fazla 1180 px. Kenar boşluğu masaüstünde 28, mobilde 16 px.
- **Dokunma alanı:** Düğme ve form alanı en az 44 px yüksek.

## 6. Yüzeyler

- Kartlar beyaz zeminle ayrılır; gölge ve kenarlık yoktur.
- Açılır katmanlarda tek, hafif bir gölge kullanılır.

## 7. Hareket

- **Süre:** Düğme ve renk değişimi 120 ms, panoya ders eklenmesi 200 ms.
- **Eğri:** `--ease-out`
- **Hareketli:** Haftalık panoya eklenen ders kartının yerine oturması.
- **Hareketsiz:** Sayfa geçişleri, liste satırları, kural mesajları.
- **Hareket azaltma:** `prefers-reduced-motion` açıksa animasyon çalışmaz.

## 8. Öne çıkan an

- **Nerede:** Dönem planı ekranı (E5)
- **Ne:** Haftalık pano. Seçilen dersler gün ve saatine yerleşir, çakışan dersler yan yana ve bordo çerçeveyle görünür (KR-06).
- **Mobilde:** Pano yerine güne göre sıralı liste.
- **Saati olmayan ders:** Panonun altında "Saati belli değil" satırında durur (BIT401).
- **Diğer ekranlar:** Sakin kalır; danışman görünümü aynı panoyu salt okunur gösterir.

## 9. Kütüphaneler

Projede Vue kullanıldığı için React kütüphanelerinin Vue karşılıkları seçildi. İhtiyaç olunca kurulur.

| İhtiyaç | Kütüphane |
| --- | --- |
| Temel bileşenler | shadcn-vue (Reka UI); varsayılan renk ve köşeleri bu dosyaya göre değiştirilir |
| Bildirim | vue-sonner |
| Animasyonlu AKTS sayısı | @number-flow/vue |
| İkon | Lucide |
| Animasyon | CSS geçişleri |

## 10. Yasaklar

- Mor ya da mavi-mor geçiş, parlama ve cam efekti
- Kart içinde kart
- Yalnızca renkle anlatılan hata ya da durum
- Emoji ikon
- Bir görünümde birden çok dolu kiremit düğme

## 11. Öğrenilen kurallar

_Henüz kural yok._
