import { describe, expect, test } from "vitest";
import { planiDogrula, type DogrulamaSonucu, type KatalogDersi } from "../server/kurallar/dogrulayici.js";
import { DERSLER, DONEMLER, KAYITLAR, zamaniAyir } from "./ornek-veri.js";

const KATALOG: KatalogDersi[] = DERSLER.map(([kod, , akts, donem_tipi, , onkosul_kodlari, zaman]) => ({
  kod,
  akts,
  donem_tipi,
  onkosul_kodlari,
  zaman: zamaniAyir(zaman),
}));

const GUZ = { kod: "2026-GUZ", tip: "GUZ" } as const;

function dogrula(ogrenci: string, dersler: string[], ek: Partial<Parameters<typeof planiDogrula>[0]> = {}) {
  const gecmis = KAYITLAR.filter(([kod]) => kod === ogrenci).map(([, ders_kodu, , durum, sonuc]) => ({
    ders_kodu,
    durum,
    sonuc,
  }));
  return planiDogrula({ donem: GUZ, katalog: KATALOG, gecmis, secilen_ders_kodlari: dersler, ...ek });
}

/** Bulguları "KR-02 YAZ201" biçimine indirger. */
const kisalt = (sonuc: DogrulamaSonucu) => ({
  hatalar: sonuc.hatalar.map((b) => [b.kural_id, ...b.ders_kodlari].join(" ")),
  uyarilar: sonuc.uyarilar.map((b) => [b.kural_id, ...b.ders_kodlari].join(" ")),
});

describe("P3-03 doğrulama vakaları", () => {
  // [vaka, öğrenci, seçilen dersler, toplam AKTS, hatalar, uyarılar]
  const EGE = "YAZ301 YAZ302 YAZ303 SEC301 SEC302";
  const vakalar: [string, string, string, number, string[], string[]][] = [
    ["TV-01", "STD-01", "YAZ201 VER201 YAZ203 IST201", 22, [], []],
    ["TV-02", "STD-01", "YAZ201 YAZ999", 6, ["KR-01 YAZ999"], ["KR-08 YAZ201"]],
    ["TV-03", "STD-04", "YAZ201 YAZ203", 11, ["KR-02 YAZ201"], ["KR-08 YAZ201 YAZ203"]],
    ["TV-04", "STD-02", "YAZ101 MAT101 TEM101", 16, [], []],
    ["TV-05", "STD-02", "VER201", 6, ["KR-02 VER201"], ["KR-08 VER201"]],
    ["TV-06", "STD-03", `${EGE} YAZ204`, 32, [`KR-03 ${EGE} YAZ204`, "KR-06 YAZ303 YAZ204", "KR-07 YAZ204"], []],
    ["TV-07", "STD-03", EGE, 26, [], []],
    ["TV-08", "STD-01", "YAZ201 VER201 YAZ201", 12, ["KR-04 YAZ201"], ["KR-08 YAZ201 VER201"]],
    ["TV-09", "STD-01", "YAZ101 VER201 IST201", 17, [], ["KR-05 YAZ101"]],
    ["TV-10", "STD-01", "YAZ201 YAZ202 VER201", 17, ["KR-06 YAZ201 YAZ202"], []],
    ["TV-11", "STD-01", "YAZ201 YAZ102 VER201", 18, ["KR-07 YAZ102"], ["KR-05 YAZ102"]],
    ["TV-12", "STD-05", "BIT401", 10, [], ["KR-08 BIT401"]],
    ["TV-13", "STD-03", `${EGE} YAZ101`, 32, [`KR-03 ${EGE} YAZ101`], ["KR-05 YAZ101"]],
    ["TV-14", "STD-05", "BIT401 YAZ303 SEC301 SEC302 IST201", 30, [], ["KR-05 IST201"]],
  ];

  test.each(vakalar)("%s", (_vaka, ogrenci, dersler, toplam, hatalar, uyarilar) => {
    const sonuc = dogrula(ogrenci, dersler.split(" "));
    expect(sonuc.toplam_akts).toBe(toplam);
    expect(kisalt(sonuc)).toEqual({ hatalar, uyarilar });
    expect(sonuc.gecerli).toBe(hatalar.length === 0);
  });
});

test("KR-02 bütün eksik ön koşulları bildirir (AC-02)", () => {
  expect(dogrula("STD-02", ["VER201"]).hatalar[0]).toEqual({
    kural_id: "KR-02",
    onem: "HATA",
    ders_kodlari: ["VER201"],
    mesaj: "VER201 için ön koşul olan YAZ102 ve MAT101 tamamlanmamış.",
    eksik_onkosul_kodlari: ["YAZ102", "MAT101"],
  });
});

test("KR-02 aynı planda seçilen ya da devam eden dersi tamamlanmış saymaz", () => {
  expect(kisalt(dogrula("STD-02", ["YAZ101", "YAZ102"], { donem: { kod: "2027-BAHAR", tip: "BAHAR" } })).hatalar).toContain(
    "KR-02 YAZ102",
  );
  const gecmis = [{ ders_kodu: "YAZ102", durum: "devam_ediyor", sonuc: null }];
  expect(kisalt(dogrula("STD-02", ["YAZ201"], { gecmis })).hatalar).toEqual(["KR-02 YAZ201"]);
});

test("KR-02 başarısız olunup sonra geçilen dersi tamamlanmış sayar", () => {
  const gecmis = [
    { ders_kodu: "YAZ102", durum: "basarisiz", sonuc: "FF" },
    { ders_kodu: "YAZ102", durum: "tamamlandi", sonuc: "DD" },
  ];
  expect(dogrula("STD-04", ["YAZ201"], { gecmis }).hatalar).toEqual([]);
});

test("KR-03 toplamı, sınırı ve aşan miktarı yazar (AC-03)", () => {
  const sonuc = dogrula("STD-03", ["YAZ301", "YAZ302", "YAZ303", "SEC301", "SEC302", "YAZ101"]);
  expect(sonuc.maksimum_akts).toBe(30);
  expect(sonuc.hatalar[0]?.mesaj).toBe("Dönem toplamı 32 AKTS; örnek maksimum sınır olan 30 AKTS 2 AKTS aşıldı.");
});

test("KR-06 ortak aralığı yazar, art arda dersleri çakışma saymaz", () => {
  expect(dogrula("STD-01", ["YAZ201", "YAZ202"]).hatalar[0]?.mesaj).toBe(
    "YAZ201 ve YAZ202 dersleri SAL 10:00-12:00 aralığında çakışıyor.",
  );
  const ders = (kod: string, baslangic: string, bitis: string): KatalogDersi => ({
    kod,
    akts: 8,
    donem_tipi: "GUZ",
    onkosul_kodlari: [],
    zaman: { gun: "SAL", baslangic, bitis },
  });
  const katalog = [ders("A", "10:00", "12:00"), ders("B", "12:00", "14:00")];
  expect(dogrula("STD-01", ["A", "B"], { katalog }).hatalar).toEqual([]);
});

test("KR-07 iki dönemde de açılan dersi her dönemde kabul eder", () => {
  const bahar = { donem: { kod: "2027-BAHAR", tip: "BAHAR" } } as const;
  expect(dogrula("STD-03", ["SEC301"], bahar).hatalar).toEqual([]);
  expect(kisalt(dogrula("STD-03", ["YAZ301"], bahar)).hatalar).toEqual(["KR-07 YAZ301"]);
});

test("KR-08 tam 15 AKTS'de uyarmaz", () => {
  expect(dogrula("STD-03", ["YAZ302", "YAZ303", "SEC302"])).toMatchObject({ toplam_akts: 15, uyarilar: [] });
});

test("boş plan bulgu üretmez", () => {
  expect(dogrula("STD-01", [])).toMatchObject({ gecerli: true, toplam_akts: 0, hatalar: [], uyarilar: [] });
});

test("aynı girdi her zaman aynı sonucu verir ve girdi değişmez (AC-05.2)", () => {
  const dersler = Object.freeze(["YAZ204", "YAZ999", "YAZ303", "YAZ999"]) as string[];
  const ilk = JSON.stringify(dogrula("STD-03", dersler));
  for (let i = 0; i < 20; i++) expect(JSON.stringify(dogrula("STD-03", dersler))).toBe(ilk);
});

test("örnek ders geçmişleri kurallarla tutarlıdır", () => {
  const donemSirasi = new Map(DONEMLER.map(([kod], sira) => [kod, sira]));
  const gruplar = new Set(KAYITLAR.map(([ogrenci, , donem]) => `${ogrenci} ${donem}`));
  for (const grup of gruplar) {
    const [ogrenci, donem] = grup.split(" ") as [string, string];
    const kayitlar = KAYITLAR.filter(([kod]) => kod === ogrenci);
    const sonuc = planiDogrula({
      donem: { kod: donem, tip: donem.endsWith("GUZ") ? "GUZ" : "BAHAR" },
      // Geçmiş dönemlerin haftalık programı bilinmediği için saatler denetlenmez.
      katalog: KATALOG.map((ders) => ({ ...ders, zaman: null })),
      gecmis: kayitlar
        .filter(([, , onceki]) => donemSirasi.get(onceki)! < donemSirasi.get(donem)!)
        .map(([, ders_kodu, , durum, sonuc]) => ({ ders_kodu, durum, sonuc })),
      secilen_ders_kodlari: kayitlar.filter(([, , kod]) => kod === donem).map(([, ders]) => ders),
    });
    expect({ grup, hatalar: sonuc.hatalar }).toEqual({ grup, hatalar: [] });
  }
});
