// P3-07: şemadaki her kısıt en az bir hatalı kayıtla denenir (#8).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { beforeEach, describe, expect, test } from "vitest";
import type { VeriTabani } from "../server/db/baglanti.js";
import { MIGRASYON_KLASORU } from "../server/db/migrasyon.js";
import { testVeriTabani } from "./yardimci.js";

const TABLOLAR = ["ogrenci", "donem", "ders", "ders_onkosul", "ders_etiket", "ders_kaydi", "donem_plani", "donem_plani_detay"];

// 1 numaralı kayıtlar birbirine bağlıdır; 2 numaralı öğrenci, dönem ve ders hiçbir yerde kullanılmaz.
const GECERLI_VERI = `
  INSERT INTO ogrenci VALUES (1, 'T-01', 'Ada', 2, 'Veri bilimi'), (2, 'T-02', 'Deniz', 1, 'Yazılım');
  INSERT INTO donem VALUES (1, '2026-GUZ', 2026, 'GUZ', '2026-2027 Güz', 'aktif'),
                           (2, '2027-BAHAR', 2027, 'BAHAR', '2026-2027 Bahar', 'gelecek');
  INSERT INTO ders VALUES (1, 'YAZ201', 'Veri Yapıları', 6, 'GUZ', 'cekirdek', 'SAL', '09:00', '12:00'),
                          (2, 'BIT401', 'Bitirme Projesi', 10, 'IKISI', 'cekirdek', NULL, NULL, NULL),
                          (3, 'YAZ102', 'Nesne Yönelimli Programlama', 6, 'BAHAR', 'cekirdek', 'PZT', '09:00', '12:00');
  INSERT INTO ders_onkosul VALUES (1, 3);
  INSERT INTO ders_etiket VALUES (1, 'algoritma');
  INSERT INTO ders_kaydi VALUES (1, 1, 1, 1, 'tamamlandi', 'AA');
  INSERT INTO donem_plani (id, ogrenci_id, donem_id) VALUES (1, 1, 1);
  INSERT INTO donem_plani_detay VALUES (1, 1);
`;

let db: VeriTabani;
beforeEach(() => {
  db = testVeriTabani();
  db.exec(GECERLI_VERI);
});

const say = (tablo: string, kosul = "1") => db.prepare(`SELECT count(*) FROM ${tablo} WHERE ${kosul}`).pluck().get();

// [kısıt, hatalı komut, beklenen hata]. SQLite yalnızca CHECK hatasında kısıtın adını yazar.
const YABANCI_ANAHTAR = "FOREIGN KEY constraint failed";
const CHECK_KAPALI = "PRAGMA ignore_check_constraints = ON;";
const HATALI_KAYITLAR: [kisit: string, sql: string, hata?: string][] = [
  ["ogrenci_pk", "INSERT INTO ogrenci VALUES (1, 'T-03', 'Ege', 3, 'Web')", "UNIQUE constraint failed: ogrenci.id"],
  ["ogrenci_kodu_uk", "INSERT INTO ogrenci VALUES (3, 'T-01', 'Ege', 3, 'Web')", "UNIQUE constraint failed: ogrenci.ogrenci_kodu"],
  ["ogrenci_takma_ad_ck", "UPDATE ogrenci SET takma_ad = ' ' WHERE id = 1"],
  ["ogrenci_seviye_ck", "UPDATE ogrenci SET seviye = 0 WHERE id = 1"],
  ["ogrenci_seviye_ck", "UPDATE ogrenci SET seviye = 5 WHERE id = 1"],
  ["ogrenci_hedef_ck", "UPDATE ogrenci SET hedef = '  ' WHERE id = 1"],
  ["ogrenci_hedef_ck", `UPDATE ogrenci SET hedef = '${"x".repeat(301)}' WHERE id = 1`],

  ["donem_pk", "INSERT INTO donem VALUES (1, '2025-GUZ', 2025, 'GUZ', 'x', 'gecmis')", "UNIQUE constraint failed: donem.id"],
  // Kod, yıl ve tipten oluşur (donem_kod_ck). İki UNIQUE kısıtını ayrı ayrı denemek için CHECK burada kapatılır.
  ["donem_kod_uk", `${CHECK_KAPALI} UPDATE donem SET kod = '2026-GUZ' WHERE id = 2`, "UNIQUE constraint failed: donem.kod"],
  ["donem_yil_tip_uk", `${CHECK_KAPALI} UPDATE donem SET yil = 2026, tip = 'GUZ' WHERE id = 2`, "UNIQUE constraint failed: donem.yil, donem.tip"],
  ["donem_tip_ck", "UPDATE donem SET tip = 'YAZ', kod = '2027-YAZ' WHERE id = 2"],
  ["donem_kod_ck", "UPDATE donem SET kod = '2027-GUZ' WHERE id = 2"],
  ["donem_durum_ck", "UPDATE donem SET durum = 'kapali' WHERE id = 2"],
  ["donem_tek_aktif_uk", "UPDATE donem SET durum = 'aktif' WHERE id = 2", "UNIQUE constraint failed: donem.durum"],

  ["ders_pk", "INSERT INTO ders VALUES (1, 'MAT101', 'x', 6, 'GUZ', 'alan', NULL, NULL, NULL)", "UNIQUE constraint failed: ders.id"],
  ["ders_kod_uk", "UPDATE ders SET kod = 'YAZ201' WHERE id = 2", "UNIQUE constraint failed: ders.kod"],
  ["ders_akts_ck", "UPDATE ders SET akts = 0 WHERE id = 1"],
  ["ders_akts_ck", "UPDATE ders SET akts = -5 WHERE id = 1"],
  ["ders_donem_tipi_ck", "UPDATE ders SET donem_tipi = 'YAZ' WHERE id = 1"],
  ["ders_kategori_ck", "UPDATE ders SET kategori = 'Cekirdek' WHERE id = 1"],
  ["ders_gun_ck", "UPDATE ders SET gun = 'PAZ' WHERE id = 1"],
  ["ders_baslangic_ck", "UPDATE ders SET baslangic = '9:00', bitis = '9:30' WHERE id = 1"],
  ["ders_bitis_ck", "UPDATE ders SET bitis = '24:00' WHERE id = 1"],
  ["ders_bitis_ck", "UPDATE ders SET bitis = '12:60' WHERE id = 1"],
  ["ders_saat_sirasi_ck", "UPDATE ders SET bitis = '08:00' WHERE id = 1"],
  ["ders_saat_sirasi_ck", "UPDATE ders SET bitis = '09:00' WHERE id = 1"],
  ["ders_saat_butun_ck", "UPDATE ders SET gun = NULL WHERE id = 1"],
  ["ders_saat_butun_ck", "UPDATE ders SET baslangic = NULL WHERE id = 1"],
  ["ders_saat_butun_ck", "UPDATE ders SET bitis = NULL WHERE id = 1"],

  ["ders_onkosul_pk", "INSERT INTO ders_onkosul VALUES (1, 3)", "UNIQUE constraint failed: ders_onkosul"],
  ["ders_onkosul_ders_fk", "INSERT INTO ders_onkosul VALUES (99, 3)", YABANCI_ANAHTAR],
  ["ders_onkosul_onkosul_fk", "INSERT INTO ders_onkosul VALUES (1, 99)", YABANCI_ANAHTAR],
  ["ders_onkosul_kendisi_ck", "INSERT INTO ders_onkosul VALUES (1, 1)"],

  ["ders_etiket_pk", "INSERT INTO ders_etiket VALUES (1, 'algoritma')", "UNIQUE constraint failed: ders_etiket"],
  ["ders_etiket_ders_fk", "INSERT INTO ders_etiket VALUES (99, 'web')", YABANCI_ANAHTAR],

  ["ders_kaydi_pk", "INSERT INTO ders_kaydi VALUES (1, 2, 1, 1, 'devam_ediyor', NULL)", "UNIQUE constraint failed: ders_kaydi.id"],
  ["ders_kaydi_uk", "INSERT INTO ders_kaydi VALUES (2, 1, 1, 1, 'devam_ediyor', NULL)", "UNIQUE constraint failed: ders_kaydi.ogrenci_id"],
  ["ders_kaydi_ogrenci_fk", "INSERT INTO ders_kaydi VALUES (2, 99, 1, 1, 'devam_ediyor', NULL)", YABANCI_ANAHTAR],
  ["ders_kaydi_ders_fk", "INSERT INTO ders_kaydi VALUES (2, 1, 99, 1, 'devam_ediyor', NULL)", YABANCI_ANAHTAR],
  ["ders_kaydi_donem_fk", "INSERT INTO ders_kaydi VALUES (2, 1, 1, 99, 'devam_ediyor', NULL)", YABANCI_ANAHTAR],
  ["ders_kaydi_durum_ck", "UPDATE ders_kaydi SET durum = 'planlandi', sonuc = NULL"],
  ["ders_kaydi_sonuc_ck", "UPDATE ders_kaydi SET sonuc = 'FF'"],
  ["ders_kaydi_sonuc_ck", "UPDATE ders_kaydi SET sonuc = NULL"],
  ["ders_kaydi_sonuc_ck", "UPDATE ders_kaydi SET durum = 'basarisiz'"],
  ["ders_kaydi_sonuc_ck", "UPDATE ders_kaydi SET durum = 'basarisiz', sonuc = NULL"],
  ["ders_kaydi_sonuc_ck", "UPDATE ders_kaydi SET durum = 'devam_ediyor'"],

  ["donem_plani_pk", "INSERT INTO donem_plani (id, ogrenci_id, donem_id) VALUES (1, 2, 1)", "UNIQUE constraint failed: donem_plani.id"],
  ["donem_plani_uk", "INSERT INTO donem_plani (ogrenci_id, donem_id) VALUES (1, 1)", "UNIQUE constraint failed: donem_plani.ogrenci_id"],
  ["donem_plani_ogrenci_fk", "INSERT INTO donem_plani (ogrenci_id, donem_id) VALUES (99, 1)", YABANCI_ANAHTAR],
  ["donem_plani_donem_fk", "INSERT INTO donem_plani (ogrenci_id, donem_id) VALUES (1, 99)", YABANCI_ANAHTAR],

  ["donem_plani_detay_pk", "INSERT INTO donem_plani_detay VALUES (1, 1)", "UNIQUE constraint failed: donem_plani_detay"],
  ["donem_plani_detay_plan_fk", "INSERT INTO donem_plani_detay VALUES (99, 1)", YABANCI_ANAHTAR],
  ["donem_plani_detay_ders_fk", "INSERT INTO donem_plani_detay VALUES (1, 99)", YABANCI_ANAHTAR],
];

describe("hatalı kayıt reddedilir", () => {
  test.each(HATALI_KAYITLAR)("%s: %s", (kisit, sql, hata = `CHECK constraint failed: ${kisit}`) => {
    expect(() => db.exec(sql)).toThrow(hata);
  });

  test("şemadaki her adlandırılmış kısıt denenmiştir", () => {
    const sql = readFileSync(join(MIGRASYON_KLASORU, "001_sema.sql"), "utf8");
    const kisitlar = [...sql.matchAll(/(?:CONSTRAINT|UNIQUE INDEX) (\w+)/g)].map(([, ad]) => ad);
    const denenen = new Set(HATALI_KAYITLAR.map(([kisit]) => kisit));
    expect(kisitlar.length).toBeGreaterThan(0);
    expect([...denenen].sort()).toEqual([...kisitlar].sort());
  });

  test("tür uyuşmazlığı reddedilir (STRICT)", () => {
    expect(() => db.exec("UPDATE ders SET akts = 'altı' WHERE id = 1")).toThrow("cannot store TEXT value in INTEGER column");
  });
});

test("boş bırakılabilen alanlar veri sözlüğüyle aynıdır", () => {
  const bosOlabilen: string[] = [];
  for (const tablo of TABLOLAR) {
    const sutunlar = db.prepare("SELECT name, [notnull] AS zorunlu, pk FROM pragma_table_info(?)").all(tablo) as {
      name: string;
      zorunlu: number;
      pk: number;
    }[];
    for (const { name, zorunlu, pk } of sutunlar) {
      if (zorunlu) {
        expect(() => db.exec(`UPDATE ${tablo} SET ${name} = NULL`)).toThrow(`NOT NULL constraint failed: ${tablo}.${name}`);
      } else if (!pk) {
        bosOlabilen.push(`${tablo}.${name}`);
      }
    }
  }
  expect(bosOlabilen).toEqual(["ders.gun", "ders.baslangic", "ders.bitis", "ders_kaydi.sonuc"]);
});

describe("geçerli kayıt kabul edilir", () => {
  test.each([
    ["300 karakterlik hedef", `UPDATE ogrenci SET hedef = '${"ğ".repeat(300)}' WHERE id = 1`],
    ["başarısız ders", "UPDATE ders_kaydi SET durum = 'basarisiz', sonuc = 'FF'"],
    ["notu olmayan devam eden ders", "UPDATE ders_kaydi SET durum = 'devam_ediyor', sonuc = NULL"],
    ["dersin başka dönemde tekrar alınması", "INSERT INTO ders_kaydi VALUES (2, 1, 1, 2, 'devam_ediyor', NULL)"],
    ["aynı dönemde başka öğrencinin planı", "INSERT INTO donem_plani (ogrenci_id, donem_id) VALUES (2, 1)"],
    ["aktif dönemin değişmesi", "UPDATE donem SET durum = 'gecmis' WHERE id = 1; UPDATE donem SET durum = 'aktif' WHERE id = 2"],
  ])("%s", (_ad, sql) => {
    expect(() => db.exec(sql)).not.toThrow();
  });

  test("plan zamanları UTC ve YYYY-MM-DD HH:MM:SS biçiminde dolar", () => {
    const plan = db.prepare("SELECT olusturulma_zamani, guncellenme_zamani FROM donem_plani").raw().get() as string[];
    for (const zaman of plan) expect(zaman).toMatch(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/);
  });
});

describe("silme kuralları", () => {
  test("öğrenci silinince ders kayıtları ve planları da silinir", () => {
    db.exec("DELETE FROM ogrenci WHERE id = 1");
    expect([say("ders_kaydi"), say("donem_plani"), say("donem_plani_detay")]).toEqual([0, 0, 0]);
    expect(say("ders")).toBe(3);
  });

  test("ders silinince kendi etiketleri ve ön koşul satırları da silinir", () => {
    db.exec("DELETE FROM ders_kaydi; DELETE FROM donem_plani; DELETE FROM ders WHERE id = 1");
    expect([say("ders_etiket"), say("ders_onkosul")]).toEqual([0, 0]);
    expect(say("ders", "id = 3")).toBe(1);
  });

  test.each([
    ["ders kaydında kullanılan ders", "DELETE FROM donem_plani; DELETE FROM ders WHERE id = 1"],
    ["planda kullanılan ders", "DELETE FROM ders_kaydi; DELETE FROM ders WHERE id = 1"],
    ["başka dersin ön koşulu olan ders", "DELETE FROM ders WHERE id = 3"],
    ["ders kaydında kullanılan dönem", "DELETE FROM donem_plani; DELETE FROM donem WHERE id = 1"],
    ["planda kullanılan dönem", "DELETE FROM ders_kaydi; DELETE FROM donem WHERE id = 1"],
  ])("%s silinemez", (_ad, sql) => {
    expect(() => db.exec(sql)).toThrow(YABANCI_ANAHTAR);
  });

  test("kullanılmayan ders ve dönem silinebilir", () => {
    db.exec("DELETE FROM ders WHERE id = 2; DELETE FROM donem WHERE id = 2");
    expect([say("ders", "id = 2"), say("donem", "id = 2")]).toEqual([0, 0]);
  });
});
