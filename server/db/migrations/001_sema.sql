-- P3-07: temel şema (#8). Sütunlar ve kurallar: docs/p3-04-er-ve-veri-sozlugu.md
-- AI önerisi tabloları 002_oneri_gecmisi.sql dosyasındadır (#16).
-- Kısıt adları: tablo_konu_tür. Türler: pk, uk (UNIQUE), fk, ck (CHECK).

CREATE TABLE ogrenci (
  id INTEGER CONSTRAINT ogrenci_pk PRIMARY KEY,
  ogrenci_kodu TEXT NOT NULL,
  takma_ad TEXT NOT NULL,
  seviye INTEGER NOT NULL,
  hedef TEXT NOT NULL,
  CONSTRAINT ogrenci_kodu_uk UNIQUE (ogrenci_kodu),
  CONSTRAINT ogrenci_takma_ad_ck CHECK (trim(takma_ad) <> ''),
  CONSTRAINT ogrenci_seviye_ck CHECK (seviye BETWEEN 1 AND 4),
  CONSTRAINT ogrenci_hedef_ck CHECK (trim(hedef) <> '' AND length(hedef) <= 300)
) STRICT;

CREATE TABLE donem (
  id INTEGER CONSTRAINT donem_pk PRIMARY KEY,
  kod TEXT NOT NULL,
  yil INTEGER NOT NULL,
  tip TEXT NOT NULL,
  ad TEXT NOT NULL,
  durum TEXT NOT NULL,
  CONSTRAINT donem_kod_uk UNIQUE (kod),
  CONSTRAINT donem_yil_tip_uk UNIQUE (yil, tip),
  CONSTRAINT donem_tip_ck CHECK (tip IN ('GUZ', 'BAHAR')),
  CONSTRAINT donem_kod_ck CHECK (kod = yil || '-' || tip),
  CONSTRAINT donem_durum_ck CHECK (durum IN ('gecmis', 'aktif', 'gelecek'))
) STRICT;

-- Aynı anda en fazla bir dönem aktif olabilir.
CREATE UNIQUE INDEX donem_tek_aktif_uk ON donem (durum) WHERE durum = 'aktif';

CREATE TABLE ders (
  id INTEGER CONSTRAINT ders_pk PRIMARY KEY,
  kod TEXT NOT NULL,
  ad TEXT NOT NULL,
  akts INTEGER NOT NULL,
  donem_tipi TEXT NOT NULL,
  kategori TEXT NOT NULL,
  gun TEXT,
  baslangic TEXT,
  bitis TEXT,
  CONSTRAINT ders_kod_uk UNIQUE (kod),
  CONSTRAINT ders_akts_ck CHECK (akts > 0),
  CONSTRAINT ders_donem_tipi_ck CHECK (donem_tipi IN ('GUZ', 'BAHAR', 'IKISI')),
  CONSTRAINT ders_kategori_ck CHECK (kategori IN ('cekirdek', 'alan', 'secmeli')),
  CONSTRAINT ders_gun_ck CHECK (gun IN ('PZT', 'SAL', 'CAR', 'PER', 'CUM')),
  CONSTRAINT ders_baslangic_ck CHECK (baslangic GLOB '[0-2][0-9]:[0-5][0-9]' AND baslangic < '24:00'),
  CONSTRAINT ders_bitis_ck CHECK (bitis GLOB '[0-2][0-9]:[0-5][0-9]' AND bitis < '24:00'),
  CONSTRAINT ders_saat_sirasi_ck CHECK (bitis > baslangic),
  -- Saat bilgisi ya tamdır ya hiç yoktur (V-09).
  CONSTRAINT ders_saat_butun_ck CHECK ((gun IS NULL) = (baslangic IS NULL) AND (gun IS NULL) = (bitis IS NULL))
) STRICT;

CREATE TABLE ders_onkosul (
  ders_id INTEGER NOT NULL,
  onkosul_ders_id INTEGER NOT NULL,
  CONSTRAINT ders_onkosul_pk PRIMARY KEY (ders_id, onkosul_ders_id),
  CONSTRAINT ders_onkosul_ders_fk FOREIGN KEY (ders_id) REFERENCES ders (id) ON DELETE CASCADE,
  CONSTRAINT ders_onkosul_onkosul_fk FOREIGN KEY (onkosul_ders_id) REFERENCES ders (id),
  CONSTRAINT ders_onkosul_kendisi_ck CHECK (ders_id <> onkosul_ders_id)
) STRICT;

CREATE TABLE ders_etiket (
  ders_id INTEGER NOT NULL,
  etiket TEXT NOT NULL,
  CONSTRAINT ders_etiket_pk PRIMARY KEY (ders_id, etiket),
  CONSTRAINT ders_etiket_ders_fk FOREIGN KEY (ders_id) REFERENCES ders (id) ON DELETE CASCADE
) STRICT;

CREATE TABLE ders_kaydi (
  id INTEGER CONSTRAINT ders_kaydi_pk PRIMARY KEY,
  ogrenci_id INTEGER NOT NULL,
  ders_id INTEGER NOT NULL,
  donem_id INTEGER NOT NULL,
  durum TEXT NOT NULL,
  sonuc TEXT,
  CONSTRAINT ders_kaydi_uk UNIQUE (ogrenci_id, ders_id, donem_id),
  CONSTRAINT ders_kaydi_ogrenci_fk FOREIGN KEY (ogrenci_id) REFERENCES ogrenci (id) ON DELETE CASCADE,
  CONSTRAINT ders_kaydi_ders_fk FOREIGN KEY (ders_id) REFERENCES ders (id),
  CONSTRAINT ders_kaydi_donem_fk FOREIGN KEY (donem_id) REFERENCES donem (id),
  CONSTRAINT ders_kaydi_durum_ck CHECK (durum IN ('tamamlandi', 'basarisiz', 'devam_ediyor')),
  -- CHECK, NULL sonucu kabul eder; bu yüzden not zorunluysa IS NOT NULL ayrıca yazılır.
  CONSTRAINT ders_kaydi_sonuc_ck CHECK (
    CASE durum
      WHEN 'tamamlandi' THEN sonuc IS NOT NULL AND sonuc IN ('AA', 'BA', 'BB', 'CB', 'CC', 'DC', 'DD')
      WHEN 'basarisiz' THEN sonuc IS NOT NULL AND sonuc IN ('FD', 'FF', 'DZ')
      ELSE sonuc IS NULL
    END
  )
) STRICT;

CREATE TABLE donem_plani (
  id INTEGER CONSTRAINT donem_plani_pk PRIMARY KEY,
  ogrenci_id INTEGER NOT NULL,
  donem_id INTEGER NOT NULL,
  olusturulma_zamani TEXT NOT NULL DEFAULT (datetime('now')),
  guncellenme_zamani TEXT NOT NULL DEFAULT (datetime('now')),
  -- Öğrencinin dönem başına tek planı olur (V-05).
  CONSTRAINT donem_plani_uk UNIQUE (ogrenci_id, donem_id),
  CONSTRAINT donem_plani_ogrenci_fk FOREIGN KEY (ogrenci_id) REFERENCES ogrenci (id) ON DELETE CASCADE,
  CONSTRAINT donem_plani_donem_fk FOREIGN KEY (donem_id) REFERENCES donem (id)
) STRICT;

CREATE TABLE donem_plani_detay (
  plan_id INTEGER NOT NULL,
  ders_id INTEGER NOT NULL,
  -- Aynı ders bir plana iki kez girmez (KR-04).
  CONSTRAINT donem_plani_detay_pk PRIMARY KEY (plan_id, ders_id),
  CONSTRAINT donem_plani_detay_plan_fk FOREIGN KEY (plan_id) REFERENCES donem_plani (id) ON DELETE CASCADE,
  CONSTRAINT donem_plani_detay_ders_fk FOREIGN KEY (ders_id) REFERENCES ders (id)
) STRICT;
