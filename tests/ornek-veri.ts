// P3-03 belgesindeki sentetik veri seti. Testler, #8'deki seed dosyasından bağımsız olarak bunu kullanır.
import type { VeriTabani } from "../server/db/baglanti.js";

type Donem = [kod: string, yil: number, tip: "GUZ" | "BAHAR", ad: string, durum: string];
export const DONEMLER: Donem[] = [
  ["2023-GUZ", 2023, "GUZ", "2023-2024 Güz", "gecmis"],
  ["2024-BAHAR", 2024, "BAHAR", "2023-2024 Bahar", "gecmis"],
  ["2024-GUZ", 2024, "GUZ", "2024-2025 Güz", "gecmis"],
  ["2025-BAHAR", 2025, "BAHAR", "2024-2025 Bahar", "gecmis"],
  ["2025-GUZ", 2025, "GUZ", "2025-2026 Güz", "gecmis"],
  ["2026-BAHAR", 2026, "BAHAR", "2025-2026 Bahar", "gecmis"],
  ["2026-GUZ", 2026, "GUZ", "2026-2027 Güz", "aktif"],
  ["2027-BAHAR", 2027, "BAHAR", "2026-2027 Bahar", "gelecek"],
];

type Ders = [kod: string, ad: string, akts: number, donemTipi: "GUZ" | "BAHAR" | "IKISI", kategori: string, onkosullar: string[], zaman: string | null];
export const DERSLER: Ders[] = [
  ["YAZ101", "Programlamaya Giriş", 6, "GUZ", "cekirdek", [], "PZT 09:00-12:00"],
  ["MAT101", "Matematik I", 6, "GUZ", "cekirdek", [], "SAL 09:00-12:00"],
  ["TEM101", "Bilgisayar Bilimlerine Giriş", 4, "GUZ", "cekirdek", [], "CAR 13:00-15:00"],
  ["YAZ102", "Nesne Yönelimli Programlama", 6, "BAHAR", "cekirdek", ["YAZ101"], "PZT 09:00-12:00"],
  ["MAT102", "Ayrık Matematik", 5, "BAHAR", "cekirdek", ["MAT101"], "CAR 09:00-11:00"],
  ["YAZ201", "Veri Yapıları", 6, "GUZ", "cekirdek", ["YAZ102"], "SAL 09:00-12:00"],
  ["YAZ202", "Web Programlama", 5, "GUZ", "cekirdek", ["YAZ102"], "SAL 10:00-12:00"],
  ["VER201", "Veri Tabanı Sistemleri", 6, "GUZ", "cekirdek", ["YAZ102", "MAT101"], "CAR 09:00-12:00"],
  ["YAZ203", "Bilgisayar Mimarisi", 5, "GUZ", "cekirdek", ["TEM101"], "PER 09:00-11:00"],
  ["IST201", "Olasılık ve İstatistik", 5, "GUZ", "cekirdek", ["MAT101"], "CUM 09:00-11:00"],
  ["YAZ204", "İşletim Sistemleri", 6, "BAHAR", "cekirdek", ["YAZ201", "YAZ203"], "PER 13:00-16:00"],
  ["YAZ301", "Algoritma Tasarımı ve Analizi", 6, "GUZ", "cekirdek", ["YAZ201", "MAT102"], "PZT 13:00-16:00"],
  ["YAZ302", "Yazılım Mimarisi", 5, "GUZ", "cekirdek", ["VER201", "YAZ201"], "CAR 13:00-15:00"],
  ["YAZ303", "Yapay Zekâya Giriş", 5, "GUZ", "alan", ["YAZ201", "IST201"], "PER 13:00-15:00"],
  ["SEC301", "Bulut Bilişim", 5, "IKISI", "secmeli", ["YAZ202"], "CUM 13:00-15:00"],
  ["SEC302", "Veri Madenciliği", 5, "GUZ", "secmeli", ["VER201", "IST201"], "SAL 13:00-15:00"],
  ["SEC303", "Doğal Dil İşlemeye Giriş", 5, "BAHAR", "secmeli", ["YAZ303"], "SAL 13:00-15:00"],
  ["BIT401", "Bitirme Projesi", 10, "IKISI", "cekirdek", ["YAZ301", "YAZ302"], null],
];

type Ogrenci = [kod: string, takmaAd: string, seviye: number, hedef: string];
export const OGRENCILER: Ogrenci[] = [
  ["STD-01", "Ada", 2, "Yapay zekâ ve veri bilimi alanında uzmanlaşmak"],
  ["STD-02", "Deniz", 1, "Temel yazılım geliştirme becerilerini güçlendirmek"],
  ["STD-03", "Ege", 3, "Web ve dağıtık sistemler alanında derinleşmek"],
  ["STD-04", "Irmak", 2, "Veri tabanı ve arka uç geliştirme odağı"],
  ["STD-05", "Kuzey", 4, "Mezuniyet öncesi kalan çekirdek ve seçmeli dersleri tamamlamak"],
];

type Kayit = [ogrenci: string, ders: string, donem: string, durum: string, sonuc: string];
export const KAYITLAR: Kayit[] = [
  ["STD-01", "YAZ101", "2025-GUZ", "tamamlandi", "AA"],
  ["STD-01", "MAT101", "2025-GUZ", "tamamlandi", "BB"],
  ["STD-01", "TEM101", "2025-GUZ", "tamamlandi", "BA"],
  ["STD-01", "YAZ102", "2026-BAHAR", "tamamlandi", "CB"],
  ["STD-01", "MAT102", "2026-BAHAR", "tamamlandi", "CC"],
  ["STD-03", "YAZ101", "2024-GUZ", "tamamlandi", "BA"],
  ["STD-03", "MAT101", "2024-GUZ", "tamamlandi", "BB"],
  ["STD-03", "TEM101", "2024-GUZ", "tamamlandi", "AA"],
  ["STD-03", "YAZ102", "2025-BAHAR", "tamamlandi", "AA"],
  ["STD-03", "MAT102", "2025-BAHAR", "tamamlandi", "BB"],
  ["STD-03", "YAZ201", "2025-GUZ", "tamamlandi", "BA"],
  ["STD-03", "YAZ202", "2025-GUZ", "tamamlandi", "AA"],
  ["STD-03", "VER201", "2025-GUZ", "tamamlandi", "CB"],
  ["STD-03", "YAZ203", "2025-GUZ", "tamamlandi", "BB"],
  ["STD-03", "IST201", "2025-GUZ", "tamamlandi", "DC"],
  ["STD-04", "YAZ101", "2025-GUZ", "tamamlandi", "CC"],
  ["STD-04", "MAT101", "2025-GUZ", "tamamlandi", "DD"],
  ["STD-04", "TEM101", "2025-GUZ", "tamamlandi", "CB"],
  ["STD-04", "YAZ102", "2026-BAHAR", "basarisiz", "FF"],
  ["STD-05", "YAZ101", "2023-GUZ", "tamamlandi", "BB"],
  ["STD-05", "MAT101", "2023-GUZ", "tamamlandi", "CB"],
  ["STD-05", "TEM101", "2023-GUZ", "tamamlandi", "AA"],
  ["STD-05", "YAZ102", "2024-BAHAR", "tamamlandi", "BA"],
  ["STD-05", "MAT102", "2024-BAHAR", "tamamlandi", "BB"],
  ["STD-05", "YAZ201", "2024-GUZ", "tamamlandi", "BB"],
  ["STD-05", "YAZ202", "2024-GUZ", "tamamlandi", "BA"],
  ["STD-05", "VER201", "2024-GUZ", "tamamlandi", "BB"],
  ["STD-05", "YAZ203", "2024-GUZ", "tamamlandi", "CB"],
  ["STD-05", "IST201", "2024-GUZ", "tamamlandi", "BB"],
  ["STD-05", "YAZ301", "2025-GUZ", "tamamlandi", "CB"],
  ["STD-05", "YAZ302", "2025-GUZ", "tamamlandi", "BB"],
];

// Sütunlar docs/p3-04-er-ve-veri-sozlugu.md ile aynıdır. Şema #8 ile migration olarak gelince
// IF NOT EXISTS sayesinde projenin kendi tabloları kullanılır.
const TABLOLAR = `
  CREATE TABLE IF NOT EXISTS ogrenci (
    id INTEGER PRIMARY KEY, ogrenci_kodu TEXT NOT NULL UNIQUE, takma_ad TEXT NOT NULL,
    seviye INTEGER NOT NULL, hedef TEXT NOT NULL
  ) STRICT;
  CREATE TABLE IF NOT EXISTS donem (
    id INTEGER PRIMARY KEY, kod TEXT NOT NULL UNIQUE, yil INTEGER NOT NULL, tip TEXT NOT NULL,
    ad TEXT NOT NULL, durum TEXT NOT NULL
  ) STRICT;
  CREATE TABLE IF NOT EXISTS ders (
    id INTEGER PRIMARY KEY, kod TEXT NOT NULL UNIQUE, ad TEXT NOT NULL, akts INTEGER NOT NULL,
    donem_tipi TEXT NOT NULL, kategori TEXT NOT NULL, gun TEXT, baslangic TEXT, bitis TEXT
  ) STRICT;
  CREATE TABLE IF NOT EXISTS ders_onkosul (
    ders_id INTEGER NOT NULL REFERENCES ders (id), onkosul_ders_id INTEGER NOT NULL REFERENCES ders (id),
    PRIMARY KEY (ders_id, onkosul_ders_id)
  ) STRICT;
  CREATE TABLE IF NOT EXISTS ders_kaydi (
    id INTEGER PRIMARY KEY, ogrenci_id INTEGER NOT NULL REFERENCES ogrenci (id),
    ders_id INTEGER NOT NULL REFERENCES ders (id), donem_id INTEGER NOT NULL REFERENCES donem (id),
    durum TEXT NOT NULL, sonuc TEXT
  ) STRICT;
`;

/** Örnek veriyi boş veri tabanına yükler. */
export function ornekVeriyiYukle(db: VeriTabani): void {
  db.exec(TABLOLAR);
  const donemEkle = db.prepare("INSERT INTO donem (kod, yil, tip, ad, durum) VALUES (?, ?, ?, ?, ?)");
  for (const donem of DONEMLER) donemEkle.run(...donem);

  const dersEkle = db.prepare(
    "INSERT INTO ders (kod, ad, akts, donem_tipi, kategori, gun, baslangic, bitis) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
  );
  for (const [kod, ad, akts, donemTipi, kategori, , zaman] of DERSLER) {
    const { gun, baslangic, bitis } = zamaniAyir(zaman) ?? { gun: null, baslangic: null, bitis: null };
    dersEkle.run(kod, ad, akts, donemTipi, kategori, gun, baslangic, bitis);
  }
  const onkosulEkle = db.prepare(
    `INSERT INTO ders_onkosul (ders_id, onkosul_ders_id)
     VALUES ((SELECT id FROM ders WHERE kod = ?), (SELECT id FROM ders WHERE kod = ?))`,
  );
  for (const [kod, , , , , onkosullar] of DERSLER) for (const onkosul of onkosullar) onkosulEkle.run(kod, onkosul);

  const ogrenciEkle = db.prepare("INSERT INTO ogrenci (ogrenci_kodu, takma_ad, seviye, hedef) VALUES (?, ?, ?, ?)");
  for (const ogrenci of OGRENCILER) ogrenciEkle.run(...ogrenci);

  const kayitEkle = db.prepare(
    `INSERT INTO ders_kaydi (ogrenci_id, ders_id, donem_id, durum, sonuc)
     VALUES ((SELECT id FROM ogrenci WHERE ogrenci_kodu = ?), (SELECT id FROM ders WHERE kod = ?),
             (SELECT id FROM donem WHERE kod = ?), ?, ?)`,
  );
  for (const kayit of KAYITLAR) kayitEkle.run(...kayit);
}

export function zamaniAyir(zaman: string | null): { gun: string; baslangic: string; bitis: string } | null {
  if (!zaman) return null;
  return { gun: zaman.slice(0, 3), baslangic: zaman.slice(4, 9), bitis: zaman.slice(10) };
}

/** Koddan id bulur: idBul(db, "ogrenci", "STD-01") */
export function idBul(db: VeriTabani, tablo: "ogrenci" | "donem" | "ders", kod: string): number {
  const sutun = tablo === "ogrenci" ? "ogrenci_kodu" : "kod";
  const id = db.prepare(`SELECT id FROM ${tablo} WHERE ${sutun} = ?`).pluck().get(kod);
  if (typeof id !== "number") throw new Error(`Örnek veride yok: ${kod}`);
  return id;
}
