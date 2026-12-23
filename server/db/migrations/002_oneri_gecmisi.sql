-- P3-15: AI öneri geçmişi ve kullanıcı kararı (FR-08). Sütunlar: docs/p3-04-er-ve-veri-sozlugu.md
-- ogrenci, donem ve ders tabloları 001 numaralı şemadan gelir (#8).

CREATE TABLE ai_oneri (
  id INTEGER PRIMARY KEY,
  ogrenci_id INTEGER NOT NULL REFERENCES ogrenci (id) ON DELETE CASCADE,
  donem_id INTEGER NOT NULL REFERENCES donem (id),
  ozet TEXT NOT NULL,
  genel_gerekce TEXT NOT NULL CHECK (trim(genel_gerekce) <> ''),
  dayandigi_bilgiler_json TEXT NOT NULL CHECK (json_valid(dayandigi_bilgiler_json)),
  belirsizlik_uyari_json TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(belirsizlik_uyari_json)),
  model_adi TEXT NOT NULL,
  model_surumu TEXT NOT NULL,
  dogrulama_gecerli INTEGER NOT NULL CHECK (dogrulama_gecerli IN (0, 1)),
  dogrulama_sonucu_json TEXT NOT NULL CHECK (json_valid(dogrulama_sonucu_json)),
  kullanici_karari TEXT NOT NULL DEFAULT 'beklemede'
    CHECK (kullanici_karari IN ('beklemede', 'kabul_edildi', 'reddedildi', 'duzenlendi')),
  kullanici_notu TEXT,
  olusturulma_zamani TEXT NOT NULL DEFAULT (datetime('now')),
  karar_zamani TEXT,
  CHECK ((kullanici_karari = 'beklemede') = (karar_zamani IS NULL)),
  -- Kural ihlali olan öneri doğrudan kabul edilemez (NFR-04).
  CHECK (kullanici_karari <> 'kabul_edildi' OR dogrulama_gecerli = 1)
) STRICT;

CREATE INDEX ai_oneri_ogrenci ON ai_oneri (ogrenci_id);

CREATE TABLE ai_oneri_ders (
  oneri_id INTEGER NOT NULL REFERENCES ai_oneri (id) ON DELETE CASCADE,
  sira INTEGER NOT NULL CHECK (sira >= 1),
  ders_id INTEGER REFERENCES ders (id),
  katalog_disi_kod TEXT,
  gerekce TEXT NOT NULL CHECK (trim(gerekce) <> ''),
  hedef_baglantisi TEXT NOT NULL,
  oncelik TEXT NOT NULL CHECK (oncelik IN ('yuksek', 'orta', 'dusuk')),
  PRIMARY KEY (oneri_id, sira),
  CHECK ((ders_id IS NULL) <> (katalog_disi_kod IS NULL))
) STRICT;
