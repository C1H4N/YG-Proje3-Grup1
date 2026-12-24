-- P3-15: AI öneri geçmişi ve kullanıcı kararı (#16, FR-08). Sütunlar: docs/p3-04-er-ve-veri-sozlugu.md
-- ogrenci, donem ve ders tabloları 001_sema.sql dosyasındadır (#8). Kısıt adları da oradaki kurala uyar.

CREATE TABLE ai_oneri (
  id INTEGER CONSTRAINT ai_oneri_pk PRIMARY KEY,
  ogrenci_id INTEGER NOT NULL,
  donem_id INTEGER NOT NULL,
  ozet TEXT NOT NULL,
  genel_gerekce TEXT NOT NULL,
  dayandigi_bilgiler_json TEXT NOT NULL,
  belirsizlik_uyari_json TEXT NOT NULL DEFAULT '[]',
  model_adi TEXT NOT NULL,
  model_surumu TEXT NOT NULL,
  dogrulama_gecerli INTEGER NOT NULL,
  dogrulama_sonucu_json TEXT NOT NULL,
  kullanici_karari TEXT NOT NULL DEFAULT 'beklemede',
  kullanici_notu TEXT,
  olusturulma_zamani TEXT NOT NULL DEFAULT (datetime('now')),
  karar_zamani TEXT,
  CONSTRAINT ai_oneri_ogrenci_fk FOREIGN KEY (ogrenci_id) REFERENCES ogrenci (id) ON DELETE CASCADE,
  CONSTRAINT ai_oneri_donem_fk FOREIGN KEY (donem_id) REFERENCES donem (id),
  CONSTRAINT ai_oneri_genel_gerekce_ck CHECK (trim(genel_gerekce) <> ''),
  CONSTRAINT ai_oneri_dayandigi_bilgiler_ck CHECK (json_valid(dayandigi_bilgiler_json)),
  CONSTRAINT ai_oneri_belirsizlik_uyari_ck CHECK (json_valid(belirsizlik_uyari_json)),
  CONSTRAINT ai_oneri_dogrulama_gecerli_ck CHECK (dogrulama_gecerli IN (0, 1)),
  CONSTRAINT ai_oneri_dogrulama_sonucu_ck CHECK (json_valid(dogrulama_sonucu_json)),
  CONSTRAINT ai_oneri_kullanici_karari_ck
    CHECK (kullanici_karari IN ('beklemede', 'kabul_edildi', 'reddedildi', 'duzenlendi')),
  CONSTRAINT ai_oneri_karar_zamani_ck CHECK ((kullanici_karari = 'beklemede') = (karar_zamani IS NULL)),
  -- Kural ihlali olan öneri doğrudan kabul edilemez (NFR-04).
  CONSTRAINT ai_oneri_ihlalli_kabul_ck CHECK (kullanici_karari <> 'kabul_edildi' OR dogrulama_gecerli = 1)
) STRICT;

CREATE INDEX ai_oneri_ogrenci ON ai_oneri (ogrenci_id);

CREATE TABLE ai_oneri_ders (
  oneri_id INTEGER NOT NULL,
  sira INTEGER NOT NULL,
  ders_id INTEGER,
  katalog_disi_kod TEXT,
  gerekce TEXT NOT NULL,
  hedef_baglantisi TEXT NOT NULL,
  oncelik TEXT NOT NULL,
  CONSTRAINT ai_oneri_ders_pk PRIMARY KEY (oneri_id, sira),
  CONSTRAINT ai_oneri_ders_oneri_fk FOREIGN KEY (oneri_id) REFERENCES ai_oneri (id) ON DELETE CASCADE,
  CONSTRAINT ai_oneri_ders_ders_fk FOREIGN KEY (ders_id) REFERENCES ders (id),
  CONSTRAINT ai_oneri_ders_sira_ck CHECK (sira >= 1),
  CONSTRAINT ai_oneri_ders_gerekce_ck CHECK (trim(gerekce) <> ''),
  CONSTRAINT ai_oneri_ders_oncelik_ck CHECK (oncelik IN ('yuksek', 'orta', 'dusuk')),
  -- Ders katalogdaysa ders_id, değilse katalog_disi_kod dolar (KR-01).
  CONSTRAINT ai_oneri_ders_kaynak_ck CHECK ((ders_id IS NULL) <> (katalog_disi_kod IS NULL))
) STRICT;
