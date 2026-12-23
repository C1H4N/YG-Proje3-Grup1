import { beforeEach, expect, test } from "vitest";
import type { VeriTabani } from "../server/db/baglanti.js";
import { planiDenetle } from "../server/kurallar/plan-denetimi.js";
import { idBul, ornekVeriyiYukle } from "./ornek-veri.js";
import { testVeriTabani } from "./yardimci.js";

let db: VeriTabani;
beforeEach(() => {
  db = testVeriTabani();
  ornekVeriyiYukle(db);
});

const denetle = (ogrenci: string, dersler: string[]) =>
  planiDenetle(db, idBul(db, "ogrenci", ogrenci), idBul(db, "donem", "2026-GUZ"), dersler);

test("geçerli plan veri tabanındaki geçmişe göre onaylanır (TV-01)", () => {
  expect(denetle("STD-01", ["YAZ201", "VER201", "YAZ203", "IST201"])).toMatchObject({
    gecerli: true,
    toplam_akts: 22,
    hatalar: [],
    uyarilar: [],
  });
});

test("başarısız olunan ön koşul yakalanır (TV-03)", () => {
  expect(denetle("STD-04", ["YAZ201", "YAZ203"])).toMatchObject({
    gecerli: false,
    hatalar: [{ kural_id: "KR-02", ders_kodlari: ["YAZ201"], eksik_onkosul_kodlari: ["YAZ102"] }],
  });
});

test("saat çakışması ve saatsiz ders veri tabanından doğru okunur (TV-10, TV-12)", () => {
  expect(denetle("STD-01", ["YAZ201", "YAZ202", "VER201"])?.hatalar).toMatchObject([
    { kural_id: "KR-06", ders_kodlari: ["YAZ201", "YAZ202"] },
  ]);
  expect(denetle("STD-05", ["BIT401"])?.gecerli).toBe(true);
});

test("olmayan öğrenci ya da dönemde null döner", () => {
  expect(planiDenetle(db, 9999, idBul(db, "donem", "2026-GUZ"), [])).toBeNull();
  expect(planiDenetle(db, idBul(db, "ogrenci", "STD-01"), 9999, [])).toBeNull();
});
