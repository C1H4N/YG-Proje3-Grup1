-- P3-07: örnek veri (#8). Kaynak: docs/p3-03-akademik-kurallar.md, 3. bölüm.
-- Bütün öğrenciler, dersler ve notlar uydurmadır (NFR-03).
-- İlişkiler kodla yazılır. Kod yanlışsa LEFT JOIN boş id verir ve NOT NULL kısıtı yüklemeyi durdurur.

INSERT INTO donem (kod, yil, tip, ad, durum) VALUES
  ('2023-GUZ', 2023, 'GUZ', '2023-2024 Güz', 'gecmis'),
  ('2024-BAHAR', 2024, 'BAHAR', '2023-2024 Bahar', 'gecmis'),
  ('2024-GUZ', 2024, 'GUZ', '2024-2025 Güz', 'gecmis'),
  ('2025-BAHAR', 2025, 'BAHAR', '2024-2025 Bahar', 'gecmis'),
  ('2025-GUZ', 2025, 'GUZ', '2025-2026 Güz', 'gecmis'),
  ('2026-BAHAR', 2026, 'BAHAR', '2025-2026 Bahar', 'gecmis'),
  ('2026-GUZ', 2026, 'GUZ', '2026-2027 Güz', 'aktif'),
  ('2027-BAHAR', 2027, 'BAHAR', '2026-2027 Bahar', 'gelecek');

-- YAZ201 ile YAZ202'nin saatleri bilerek çakışır (KR-06). BIT401'in saati yoktur (V-09).
INSERT INTO ders (kod, ad, akts, donem_tipi, kategori, gun, baslangic, bitis) VALUES
  ('YAZ101', 'Programlamaya Giriş', 6, 'GUZ', 'cekirdek', 'PZT', '09:00', '12:00'),
  ('MAT101', 'Matematik I', 6, 'GUZ', 'cekirdek', 'SAL', '09:00', '12:00'),
  ('TEM101', 'Bilgisayar Bilimlerine Giriş', 4, 'GUZ', 'cekirdek', 'CAR', '13:00', '15:00'),
  ('YAZ102', 'Nesne Yönelimli Programlama', 6, 'BAHAR', 'cekirdek', 'PZT', '09:00', '12:00'),
  ('MAT102', 'Ayrık Matematik', 5, 'BAHAR', 'cekirdek', 'CAR', '09:00', '11:00'),
  ('YAZ201', 'Veri Yapıları', 6, 'GUZ', 'cekirdek', 'SAL', '09:00', '12:00'),
  ('YAZ202', 'Web Programlama', 5, 'GUZ', 'cekirdek', 'SAL', '10:00', '12:00'),
  ('VER201', 'Veri Tabanı Sistemleri', 6, 'GUZ', 'cekirdek', 'CAR', '09:00', '12:00'),
  ('YAZ203', 'Bilgisayar Mimarisi', 5, 'GUZ', 'cekirdek', 'PER', '09:00', '11:00'),
  ('IST201', 'Olasılık ve İstatistik', 5, 'GUZ', 'cekirdek', 'CUM', '09:00', '11:00'),
  ('YAZ204', 'İşletim Sistemleri', 6, 'BAHAR', 'cekirdek', 'PER', '13:00', '16:00'),
  ('YAZ301', 'Algoritma Tasarımı ve Analizi', 6, 'GUZ', 'cekirdek', 'PZT', '13:00', '16:00'),
  ('YAZ302', 'Yazılım Mimarisi', 5, 'GUZ', 'cekirdek', 'CAR', '13:00', '15:00'),
  ('YAZ303', 'Yapay Zekâya Giriş', 5, 'GUZ', 'alan', 'PER', '13:00', '15:00'),
  ('SEC301', 'Bulut Bilişim', 5, 'IKISI', 'secmeli', 'CUM', '13:00', '15:00'),
  ('SEC302', 'Veri Madenciliği', 5, 'GUZ', 'secmeli', 'SAL', '13:00', '15:00'),
  ('SEC303', 'Doğal Dil İşlemeye Giriş', 5, 'BAHAR', 'secmeli', 'SAL', '13:00', '15:00'),
  ('BIT401', 'Bitirme Projesi', 10, 'IKISI', 'cekirdek', NULL, NULL, NULL);

WITH veri (ders, onkosul) AS (VALUES
  ('YAZ102', 'YAZ101'),
  ('MAT102', 'MAT101'),
  ('YAZ201', 'YAZ102'),
  ('YAZ202', 'YAZ102'),
  ('VER201', 'YAZ102'),
  ('VER201', 'MAT101'),
  ('YAZ203', 'TEM101'),
  ('IST201', 'MAT101'),
  ('YAZ204', 'YAZ201'),
  ('YAZ204', 'YAZ203'),
  ('YAZ301', 'YAZ201'),
  ('YAZ301', 'MAT102'),
  ('YAZ302', 'VER201'),
  ('YAZ302', 'YAZ201'),
  ('YAZ303', 'YAZ201'),
  ('YAZ303', 'IST201'),
  ('SEC301', 'YAZ202'),
  ('SEC302', 'VER201'),
  ('SEC302', 'IST201'),
  ('SEC303', 'YAZ303'),
  ('BIT401', 'YAZ301'),
  ('BIT401', 'YAZ302')
)
INSERT INTO ders_onkosul (ders_id, onkosul_ders_id)
SELECT d.id, o.id
FROM veri v
LEFT JOIN ders d ON d.kod = v.ders
LEFT JOIN ders o ON o.kod = v.onkosul;

WITH veri (ders, etiket) AS (VALUES
  ('YAZ101', 'yazilim'),
  ('MAT101', 'matematik'),
  ('TEM101', 'temel'),
  ('YAZ102', 'yazilim'),
  ('MAT102', 'matematik'),
  ('YAZ201', 'algoritma'),
  ('YAZ202', 'web'),
  ('VER201', 'veri'),
  ('YAZ203', 'sistem'),
  ('IST201', 'veri'),
  ('IST201', 'ai'),
  ('YAZ204', 'sistem'),
  ('YAZ301', 'algoritma'),
  ('YAZ302', 'yazilim'),
  ('YAZ303', 'ai'),
  ('SEC301', 'web'),
  ('SEC301', 'sistem'),
  ('SEC302', 'veri'),
  ('SEC302', 'ai'),
  ('SEC303', 'ai'),
  ('BIT401', 'bitirme')
)
INSERT INTO ders_etiket (ders_id, etiket)
SELECT d.id, v.etiket
FROM veri v
LEFT JOIN ders d ON d.kod = v.ders;

INSERT INTO ogrenci (ogrenci_kodu, takma_ad, seviye, hedef) VALUES
  ('STD-01', 'Ada', 2, 'Yapay zekâ ve veri bilimi alanında uzmanlaşmak'),
  ('STD-02', 'Deniz', 1, 'Temel yazılım geliştirme becerilerini güçlendirmek'),
  ('STD-03', 'Ege', 3, 'Web ve dağıtık sistemler alanında derinleşmek'),
  ('STD-04', 'Irmak', 2, 'Veri tabanı ve arka uç geliştirme odağı'),
  ('STD-05', 'Kuzey', 4, 'Mezuniyet öncesi kalan çekirdek ve seçmeli dersleri tamamlamak');

-- STD-02 (Deniz) yeni öğrencidir, ders kaydı yoktur.
WITH veri (ogrenci, ders, donem, durum, sonuc) AS (VALUES
  ('STD-01', 'YAZ101', '2025-GUZ', 'tamamlandi', 'AA'),
  ('STD-01', 'MAT101', '2025-GUZ', 'tamamlandi', 'BB'),
  ('STD-01', 'TEM101', '2025-GUZ', 'tamamlandi', 'BA'),
  ('STD-01', 'YAZ102', '2026-BAHAR', 'tamamlandi', 'CB'),
  ('STD-01', 'MAT102', '2026-BAHAR', 'tamamlandi', 'CC'),
  ('STD-03', 'YAZ101', '2024-GUZ', 'tamamlandi', 'BA'),
  ('STD-03', 'MAT101', '2024-GUZ', 'tamamlandi', 'BB'),
  ('STD-03', 'TEM101', '2024-GUZ', 'tamamlandi', 'AA'),
  ('STD-03', 'YAZ102', '2025-BAHAR', 'tamamlandi', 'AA'),
  ('STD-03', 'MAT102', '2025-BAHAR', 'tamamlandi', 'BB'),
  ('STD-03', 'YAZ201', '2025-GUZ', 'tamamlandi', 'BA'),
  ('STD-03', 'YAZ202', '2025-GUZ', 'tamamlandi', 'AA'),
  ('STD-03', 'VER201', '2025-GUZ', 'tamamlandi', 'CB'),
  ('STD-03', 'YAZ203', '2025-GUZ', 'tamamlandi', 'BB'),
  ('STD-03', 'IST201', '2025-GUZ', 'tamamlandi', 'DC'),
  ('STD-04', 'YAZ101', '2025-GUZ', 'tamamlandi', 'CC'),
  ('STD-04', 'MAT101', '2025-GUZ', 'tamamlandi', 'DD'),
  ('STD-04', 'TEM101', '2025-GUZ', 'tamamlandi', 'CB'),
  ('STD-04', 'YAZ102', '2026-BAHAR', 'basarisiz', 'FF'),
  ('STD-05', 'YAZ101', '2023-GUZ', 'tamamlandi', 'BB'),
  ('STD-05', 'MAT101', '2023-GUZ', 'tamamlandi', 'CB'),
  ('STD-05', 'TEM101', '2023-GUZ', 'tamamlandi', 'AA'),
  ('STD-05', 'YAZ102', '2024-BAHAR', 'tamamlandi', 'BA'),
  ('STD-05', 'MAT102', '2024-BAHAR', 'tamamlandi', 'BB'),
  ('STD-05', 'YAZ201', '2024-GUZ', 'tamamlandi', 'BB'),
  ('STD-05', 'YAZ202', '2024-GUZ', 'tamamlandi', 'BA'),
  ('STD-05', 'VER201', '2024-GUZ', 'tamamlandi', 'BB'),
  ('STD-05', 'YAZ203', '2024-GUZ', 'tamamlandi', 'CB'),
  ('STD-05', 'IST201', '2024-GUZ', 'tamamlandi', 'BB'),
  ('STD-05', 'YAZ301', '2025-GUZ', 'tamamlandi', 'CB'),
  ('STD-05', 'YAZ302', '2025-GUZ', 'tamamlandi', 'BB')
)
INSERT INTO ders_kaydi (ogrenci_id, ders_id, donem_id, durum, sonuc)
SELECT o.id, d.id, n.id, v.durum, v.sonuc
FROM veri v
LEFT JOIN ogrenci o ON o.ogrenci_kodu = v.ogrenci
LEFT JOIN ders d ON d.kod = v.ders
LEFT JOIN donem n ON n.kod = v.donem;
