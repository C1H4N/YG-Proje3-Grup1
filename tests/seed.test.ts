// P3-07: örnek veri eksiksiz yüklenir ve kendi akademik kurallarıyla çelişmez (#8).
import { beforeEach, expect, test } from "vitest";
import type { VeriTabani } from "../server/db/baglanti.js";
import { seedYukle } from "../server/db/migrasyon.js";
import { testVeriTabani } from "./yardimci.js";

let db: VeriTabani;
beforeEach(() => {
  db = testVeriTabani();
  expect(seedYukle(db)).toBe(true);
});

const liste = (sql: string) => db.prepare(sql).all();

test("P3-03 belgesindeki bütün kayıtlar yüklenir", () => {
  const say = (tablo: string) => db.prepare(`SELECT count(*) FROM ${tablo}`).pluck().get();
  expect([say("donem"), say("ders"), say("ogrenci"), say("ders_kaydi")]).toEqual([8, 18, 5, 31]);
});

test("planlama dönemi 2026-GUZ'dur", () => {
  expect(liste("SELECT kod FROM donem WHERE durum = 'aktif'")).toEqual([{ kod: "2026-GUZ" }]);
});

test("öğrenciler takma adlıdır (NFR-03)", () => {
  expect(db.prepare("SELECT takma_ad FROM ogrenci ORDER BY id").pluck().all()).toEqual(["Ada", "Deniz", "Ege", "Irmak", "Kuzey"]);
});

test("her dersin en az bir alan etiketi vardır", () => {
  expect(liste("SELECT kod FROM ders WHERE id NOT IN (SELECT ders_id FROM ders_etiket)")).toEqual([]);
});

test("geçmişte alınan her dersin ön koşulu daha önceki bir dönemde geçilmiştir (KR-02)", () => {
  // Aynı yıl içinde BAHAR, GUZ'dan önce gelir; alfabetik sıra da böyledir.
  const eksikler = liste(`
    SELECT k.ogrenci_id, k.ders_id, o.onkosul_ders_id
    FROM ders_kaydi k
    JOIN donem n ON n.id = k.donem_id
    JOIN ders_onkosul o ON o.ders_id = k.ders_id
    WHERE NOT EXISTS (
      SELECT 1 FROM ders_kaydi g JOIN donem gn ON gn.id = g.donem_id
      WHERE g.ogrenci_id = k.ogrenci_id AND g.ders_id = o.onkosul_ders_id
        AND g.durum = 'tamamlandi' AND (gn.yil, gn.tip) < (n.yil, n.tip)
    )`);
  expect(eksikler).toEqual([]);
});

test("geçmişte hiçbir dönem 30 AKTS'yi aşmaz (KR-03)", () => {
  const asanlar = liste(`
    SELECT k.ogrenci_id, k.donem_id, sum(d.akts) AS toplam
    FROM ders_kaydi k JOIN ders d ON d.id = k.ders_id
    GROUP BY k.ogrenci_id, k.donem_id HAVING toplam > 30`);
  expect(asanlar).toEqual([]);
});

test("dersler açıldıkları dönem tipinde alınmıştır (KR-07)", () => {
  const uyumsuzlar = liste(`
    SELECT k.id FROM ders_kaydi k JOIN ders d ON d.id = k.ders_id JOIN donem n ON n.id = k.donem_id
    WHERE d.donem_tipi NOT IN ('IKISI', n.tip)`);
  expect(uyumsuzlar).toEqual([]);
});
