import { expect, test } from "vitest";
import { dersAra } from "../web/ders-arama.js";
import { tamamlananOzeti } from "../web/ogrenci/gecmis.js";
import { eklenecekDersler, planaEkleAdresi } from "../web/oneri/plana-ekle.js";
import { dersBulgulari } from "../web/plan/ders-bulgulari.js";
import { gunuYerlestir, saatAraligi } from "../web/plan/pano-yerlesimi.js";

const ders = (kod: string, gun: string | null, baslangic: string | null = null, bitis: string | null = null) => ({
  kod,
  gun,
  baslangic,
  bitis,
});
const ozet = (dersler: ReturnType<typeof ders>[], gun = "SAL") =>
  gunuYerlestir(dersler, gun).map((yer) => [yer.ders.kod, yer.sutun, yer.sutunSayisi]);

test("çakışan dersler yan yana, çakışmayanlar tam genişlikte durur (KR-06)", () => {
  const dersler = [
    ders("YAZ202", "SAL", "10:00", "12:00"),
    ders("YAZ201", "SAL", "09:00", "12:00"),
    ders("SEC302", "SAL", "13:00", "15:00"),
    ders("VER201", "CAR", "09:00", "12:00"),
    ders("BIT401", null),
  ];
  expect(ozet(dersler)).toEqual([
    ["YAZ201", 0, 2],
    ["YAZ202", 1, 2],
    ["SEC302", 0, 1],
  ]);
  expect(ozet(dersler, "PZT")).toEqual([]);
});

test("biri biterken başlayan ders çakışmış sayılmaz, boşalan sütun yeniden kullanılır", () => {
  expect(ozet([ders("A", "SAL", "09:00", "10:00"), ders("B", "SAL", "10:00", "11:00")])).toEqual([
    ["A", 0, 1],
    ["B", 0, 1],
  ]);
  expect(
    ozet([ders("A", "SAL", "09:00", "10:00"), ders("B", "SAL", "09:30", "12:00"), ders("C", "SAL", "10:00", "11:00")]),
  ).toEqual([
    ["A", 0, 2],
    ["B", 1, 2],
    ["C", 0, 2],
  ]);
});

test("pano en az 09-16 arasını gösterir, gerekirse genişler", () => {
  expect(saatAraligi([ders("BIT401", null)])).toEqual({ ilk: 9, son: 16 });
  expect(saatAraligi([ders("A", "PZT", "08:30", "10:00"), ders("B", "CUM", "17:00", "18:15")])).toEqual({ ilk: 8, son: 19 });
});

test("ders araması büyük harf ve Türkçe karakter farkına bakmaz", () => {
  const dersler = [
    { kod: "YAZ204", ad: "İşletim Sistemleri" },
    { kod: "IST201", ad: "Olasılık ve İstatistik" },
  ];
  const ara = (metin: string) => dersAra(dersler, metin).map(({ kod }) => kod);
  expect(ara("isletim")).toEqual(["YAZ204"]);
  expect(ara(" OLASILIK ")).toEqual(["IST201"]);
  expect(ara("ist201")).toEqual(["IST201"]);
  expect(ara("")).toHaveLength(2);
  expect(ara("fizik")).toEqual([]);
});

test("tamamlanan AKTS yalnızca geçilen dersleri, tekrar alınanı bir kez sayar (FR-03.2)", () => {
  const kayit = (ders_kodu: string, akts: number, durum: string) => ({ ders_kodu, akts, durum });
  const ozeti = tamamlananOzeti([
    kayit("YAZ101", 6, "tamamlandi"),
    kayit("YAZ101", 6, "tamamlandi"),
    kayit("MAT101", 6, "basarisiz"),
    kayit("TEM101", 4, "tamamlandi"),
    kayit("YAZ102", 6, "devam_ediyor"),
  ]);
  expect(ozeti).toMatchObject({ akts: 10, dersSayisi: 2 });
});

test("kural mesajı ilgili dersin satırında, AKTS aşımı yalnızca son eklenende gösterilir (#44)", () => {
  const bulgu = (kural_id: string, ...ders_kodlari: string[]) => ({ kural_id, ders_kodlari, mesaj: kural_id });
  const dogrulama = {
    hatalar: [bulgu("KR-02", "YAZ301"), bulgu("KR-03", "YAZ101", "YAZ301", "VER201")],
    uyarilar: [bulgu("KR-05", "YAZ101"), bulgu("KR-08", "YAZ101", "YAZ301", "VER201")],
  };
  const kurallar = (kod: string) => {
    const { hatalar, uyarilar } = dersBulgulari(kod, ["YAZ101", "YAZ301", "VER201"], dogrulama);
    return [...hatalar, ...uyarilar].map(({ kural_id }) => kural_id);
  };
  expect(kurallar("YAZ101")).toEqual(["KR-05"]);
  expect(kurallar("YAZ301")).toEqual(["KR-02"]);
  expect(kurallar("VER201")).toEqual(["KR-03"]);
  expect(kurallar("SEC301")).toEqual([]);
});

test("öneriden gelen dersler plana birer kez eklenir, plandaki ve katalog dışı ders atlanır (FR-07.5)", () => {
  const katalog = [{ kod: "YAZ201" }, { kod: "VER201" }, { kod: "IST201" }];
  const adres = planaEkleAdresi(["YAZ201", "YAZ999", "VER201", "VER201"]);
  expect(adres).toBe("/plan?ekle=YAZ201,YAZ999,VER201,VER201");
  const ekle = new URL(adres, "http://localhost").searchParams.get("ekle");
  expect(eklenecekDersler(ekle, ["YAZ201"], katalog)).toEqual(["VER201"]);
  expect(eklenecekDersler(undefined, [], katalog)).toEqual([]);
  expect(eklenecekDersler(["YAZ201"], [], katalog)).toEqual([]);
});
