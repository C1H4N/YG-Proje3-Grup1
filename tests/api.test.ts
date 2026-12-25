// P3-08 uçlarının testleri. Beklenen davranış: docs/p3-08-api.md
import request from "supertest";
import { beforeEach, describe, expect, test } from "vitest";
import type { VeriTabani } from "../server/db/baglanti.js";
import { uygulamaOlustur } from "../server/uygulama.js";
import { DERSLER, idBul, ornekVeriyiYukle } from "./ornek-veri.js";
import { testVeriTabani } from "./yardimci.js";

let db: VeriTabani;
let ada: number;
let deniz: number;
let guz: number;
beforeEach(() => {
  db = testVeriTabani();
  ornekVeriyiYukle(db);
  ada = idBul(db, "ogrenci", "STD-01");
  deniz = idBul(db, "ogrenci", "STD-02");
  guz = idBul(db, "donem", "2026-GUZ");
});

type Yontem = "get" | "post" | "put" | "delete";
/** Öğrenci adreslerinde, başka biri verilmedikçe isteği o öğrenci gönderir. */
function iste(yontem: Yontem, adres: string, govde?: unknown, kullanici?: string) {
  const sahip = /^\/ogrenciler\/(\d+)/.exec(adres)?.[1];
  const istek = request(uygulamaOlustur(db))[yontem](`/api${adres}`);
  istek.set("X-Demo-Kullanici", kullanici ?? (sahip ? `ogrenci:${sahip}` : ""));
  return govde === undefined ? istek : istek.send(govde as object);
}
const sayi = (tablo: string) => db.prepare(`SELECT count(*) FROM ${tablo}`).pluck().get();

describe("öğrenci (FR-01)", () => {
  const yeni = { takma_ad: "Çınar", seviye: 1, hedef: "Mobil uygulama geliştirmek" };

  test("eklenir, okunur, güncellenir ve silinir", async () => {
    const eklenen = await iste("post", "/ogrenciler", { ...yeni, takma_ad: "  Çınar " });
    expect(eklenen.status).toBe(201);
    expect(eklenen.body).toEqual({ id: expect.any(Number), ogrenci_kodu: "STD-06", ...yeni });

    const adres = `/ogrenciler/${eklenen.body.id}`;
    expect((await iste("get", adres)).body).toEqual(eklenen.body);
    expect((await iste("put", adres, { ...yeni, seviye: 2 })).body.seviye).toBe(2);
    expect((await iste("get", adres)).body.seviye).toBe(2);
    expect((await iste("get", "/ogrenciler")).body).toHaveLength(6);

    expect((await iste("delete", adres)).status).toBe(204);
    expect((await iste("get", adres)).status).toBe(404);
  });

  test("boş veri tabanında ilk kod STD-01 olur", async () => {
    db.exec("DELETE FROM ogrenci");
    expect((await iste("post", "/ogrenciler", yeni)).body.ogrenci_kodu).toBe("STD-01");
  });

  test("hatalı profil alan alan bildirilir ve eski kayıt değişmez (FR-01.2)", async () => {
    const yanit = await iste("put", `/ogrenciler/${ada}`, { takma_ad: "Ada", seviye: 5, hedef: "  ", rol: "x" });
    expect(yanit.status).toBe(400);
    expect(yanit.body).toEqual({
      hata: "Bilgiler kaydedilemedi.",
      alanlar: {
        seviye: "Sınıf 1 ile 4 arasında bir tam sayı olmalı.",
        hedef: "Hedef boş bırakılamaz.",
        rol: "Tanınmayan alan.",
      },
    });
    expect((await iste("get", `/ogrenciler/${ada}`)).body).toMatchObject({ takma_ad: "Ada", seviye: 2 });
    expect((await iste("put", `/ogrenciler/${ada}`, { takma_ad: "Ada" })).body.alanlar.hedef).toBe("Bu alan zorunlu.");
    expect((await iste("post", "/ogrenciler", { ...yeni, hedef: "x".repeat(301) })).status).toBe(400);
    expect((await iste("post", "/ogrenciler", [])).status).toBe(400);
  });

  test("silinince kayıtları ve planları da silinir", async () => {
    await iste("put", `/ogrenciler/${ada}/planlar/${guz}`, { ders_kodlari: ["YAZ201"] });
    await iste("delete", `/ogrenciler/${ada}`);
    expect(db.prepare("SELECT count(*) FROM ders_kaydi WHERE ogrenci_id = ?").pluck().get(ada)).toBe(0);
    expect([sayi("donem_plani"), sayi("donem_plani_detay")]).toEqual([0, 0]);
  });
});

describe("ders (FR-02)", () => {
  const yeni = {
    kod: "SEC304",
    ad: "Bilgi Güvenliği",
    akts: 5,
    donem_tipi: "GUZ",
    kategori: "secmeli",
    gun: "PER",
    baslangic: "15:00",
    bitis: "17:00",
    onkosul_kodlari: ["YAZ102", "TEM101"],
    etiketler: ["sistem", "güvenlik"],
  };
  const dersId = (kod: string) => idBul(db, "ders", kod);
  /** Dersin şu anki hâlini PUT gövdesi olarak verir. */
  const govde = async (kod: string, degisen: object) => {
    const { body } = await iste("get", `/dersler/${dersId(kod)}`);
    delete body.id;
    return { ...body, ...degisen };
  };

  test("eklenir, okunur, güncellenir ve silinir", async () => {
    const eklenen = await iste("post", "/dersler", yeni);
    expect(eklenen.status).toBe(201);
    const beklenen = { ...yeni, id: eklenen.body.id, onkosul_kodlari: ["TEM101", "YAZ102"], etiketler: ["güvenlik", "sistem"] };
    expect(eklenen.body).toEqual(beklenen);

    const adres = `/dersler/${eklenen.body.id}`;
    expect((await iste("get", adres)).body).toEqual(beklenen);
    const degisen = { ...yeni, akts: 4, gun: null, baslangic: null, bitis: null, onkosul_kodlari: [], etiketler: [] };
    expect((await iste("put", adres, degisen)).body).toEqual({ ...degisen, id: eklenen.body.id });

    expect((await iste("delete", adres)).status).toBe(204);
    expect((await iste("get", adres)).status).toBe(404);
  });

  test("liste bütün kataloğu ön koşullarıyla döndürür (FR-02.1)", async () => {
    const { body } = await iste("get", "/dersler");
    expect(body).toHaveLength(DERSLER.length);
    expect(body.find((ders: { kod: string }) => ders.kod === "VER201")).toMatchObject({
      akts: 6,
      donem_tipi: "GUZ",
      onkosul_kodlari: ["MAT101", "YAZ102"],
    });
  });

  test.each([
    ["küçük harfli kod", { kod: "sec304" }, "kod"],
    ["sıfır AKTS", { akts: 0 }, "akts"],
    ["metin AKTS", { akts: "5" }, "akts"],
    ["tanınmayan dönem tipi", { donem_tipi: "YAZ" }, "donem_tipi"],
    ["yarım saat bilgisi", { bitis: null }, "gun"],
    ["ters saat", { bitis: "14:00" }, "bitis"],
    ["olmayan saat", { baslangic: "25:00" }, "baslangic"],
    ["katalogda olmayan ön koşul (FR-02.2)", { onkosul_kodlari: ["YAZ999"] }, "onkosul_kodlari"],
    ["tekrarlı ön koşul", { onkosul_kodlari: ["YAZ102", "YAZ102"] }, "onkosul_kodlari"],
    ["liste olmayan etiket", { etiketler: "web" }, "etiketler"],
  ])("%s 400 döndürür ve iz bırakmaz", async (_ad, degisen, alan) => {
    const yanit = await iste("post", "/dersler", { ...yeni, ...degisen });
    expect(yanit.status).toBe(400);
    expect(Object.keys(yanit.body.alanlar)).toEqual([alan]);
    expect(sayi("ders")).toBe(DERSLER.length);
  });

  test("ön koşul döngüsü her uzunlukta reddedilir", async () => {
    // Örnek zincir: YAZ101 → YAZ102 → YAZ201 → YAZ301
    for (const onkosul of ["YAZ101", "YAZ102", "YAZ301"]) {
      const yanit = await iste("put", `/dersler/${dersId("YAZ101")}`, await govde("YAZ101", { onkosul_kodlari: [onkosul] }));
      expect(yanit.status).toBe(400);
      expect(yanit.body.alanlar.onkosul_kodlari).toMatch(/döngü|kendisinin/);
    }
    expect((await iste("get", `/dersler/${dersId("YAZ101")}`)).body.onkosul_kodlari).toEqual([]);
  });

  test("aynı kod 409, kullanılan dersi silmek 409, olmayan ders 404 döndürür", async () => {
    expect((await iste("post", "/dersler", { ...yeni, kod: "YAZ201" })).status).toBe(409);
    expect((await iste("put", `/dersler/${dersId("YAZ202")}`, await govde("YAZ202", { kod: "YAZ201" }))).status).toBe(409);
    expect((await iste("delete", `/dersler/${dersId("YAZ301")}`)).status).toBe(409);
    expect((await iste("put", "/dersler/9999", yeni)).status).toBe(404);
    expect((await iste("delete", "/dersler/9999")).status).toBe(404);
    expect((await iste("get", "/dersler/abc")).status).toBe(404);
  });
});

describe("dönem (FR-02)", () => {
  const yeni = { yil: 2027, tip: "GUZ", ad: "2027-2028 Güz", durum: "gelecek" };

  test("eklenir, okunur, güncellenir ve silinir", async () => {
    const eklenen = await iste("post", "/donemler", yeni);
    expect(eklenen.status).toBe(201);
    expect(eklenen.body).toEqual({ id: expect.any(Number), kod: "2027-GUZ", ...yeni });

    const adres = `/donemler/${eklenen.body.id}`;
    expect((await iste("put", adres, { ...yeni, yil: 2028, tip: "BAHAR" })).body.kod).toBe("2028-BAHAR");
    expect((await iste("get", adres)).body.kod).toBe("2028-BAHAR");
    expect((await iste("delete", adres)).status).toBe(204);
    expect((await iste("get", adres)).status).toBe(404);
  });

  test("eskiden yeniye sıralanır", async () => {
    const { body } = await iste("get", "/donemler");
    const kodlar = body.map((donem: { kod: string }) => donem.kod);
    expect(kodlar.slice(0, 3)).toEqual(["2023-GUZ", "2024-BAHAR", "2024-GUZ"]);
    expect(kodlar.at(-1)).toBe("2027-BAHAR");
  });

  test("ikinci aktif, aynı dönem ve kullanılan dönemi silmek 409 döndürür", async () => {
    const ikinciAktif = await iste("post", "/donemler", { ...yeni, durum: "aktif" });
    expect(ikinciAktif.status).toBe(409);
    expect(ikinciAktif.body.hata).toContain("2026-2027 Güz");
    expect((await iste("post", "/donemler", { ...yeni, yil: 2026 })).status).toBe(409);
    expect((await iste("delete", `/donemler/${idBul(db, "donem", "2025-GUZ")}`)).status).toBe(409);
  });

  test("aktif dönem kendisi olarak güncellenebilir; hatalı ve olmayan dönem reddedilir", async () => {
    const aktif = { yil: 2026, tip: "GUZ", ad: "2026-2027 Güz Dönemi", durum: "aktif" };
    expect((await iste("put", `/donemler/${guz}`, aktif)).body.ad).toBe("2026-2027 Güz Dönemi");
    expect((await iste("post", "/donemler", { ...yeni, kod: "X" })).body.alanlar).toEqual({ kod: "Tanınmayan alan." });
    expect((await iste("put", "/donemler/9999", { ...yeni, durum: "aktif" })).status).toBe(404);
    expect((await iste("delete", "/donemler/9999")).status).toBe(404);
  });
});

describe("ders kaydı (FR-03)", () => {
  const adres = () => `/ogrenciler/${deniz}/ders-kayitlari`;
  const yeni = () => ({ ders_kodu: "YAZ101", donem_id: idBul(db, "donem", "2025-GUZ"), durum: "tamamlandi", sonuc: "BB" });

  test("eklenir, okunur, güncellenir ve silinir", async () => {
    const eklenen = await iste("post", adres(), yeni());
    expect(eklenen.status).toBe(201);
    const beklenen = { id: eklenen.body.id, ders_adi: "Programlamaya Giriş", akts: 6, donem_kodu: "2025-GUZ", ...yeni() };
    expect(eklenen.body).toEqual(beklenen);
    expect((await iste("get", adres())).body).toEqual([beklenen]);

    const kayit = `${adres()}/${eklenen.body.id}`;
    expect((await iste("put", kayit, { durum: "basarisiz", sonuc: "FF" })).body).toMatchObject({ durum: "basarisiz", sonuc: "FF" });
    expect((await iste("put", kayit, { durum: "devam_ediyor", sonuc: null })).body.sonuc).toBeNull();
    expect((await iste("delete", kayit)).status).toBe(204);
    expect((await iste("get", adres())).body).toEqual([]);
  });

  test("geçmiş döneme göre sıralanır", async () => {
    const { body } = await iste("get", `/ogrenciler/${ada}/ders-kayitlari`);
    expect(body.map((k: { ders_kodu: string }) => k.ders_kodu)).toEqual(["MAT101", "TEM101", "YAZ101", "MAT102", "YAZ102"]);
  });

  test.each([
    ["durumla uyuşmayan not", { sonuc: "FF" }, "sonuc"],
    ["notsuz tamamlanan ders", { sonuc: null }, "sonuc"],
    ["notlu devam eden ders", { durum: "devam_ediyor" }, "sonuc"],
    ["planlandı durumu", { durum: "planlandi" }, "durum"],
    ["katalogda olmayan ders", { ders_kodu: "YAZ999" }, "ders_kodu"],
    ["olmayan dönem", { donem_id: 9999 }, "donem_id"],
  ])("%s 400 döndürür", async (_ad, degisen, alan) => {
    const yanit = await iste("post", adres(), { ...yeni(), ...degisen });
    expect(yanit.status).toBe(400);
    expect(Object.keys(yanit.body.alanlar)).toEqual([alan]);
  });

  test("aynı dönemde ikinci kayıt 409, başka öğrencinin kaydı 404 döndürür", async () => {
    const { id } = (await iste("post", adres(), yeni())).body;
    expect((await iste("post", adres(), yeni())).status).toBe(409);
    const adaninAdresi = `/ogrenciler/${ada}/ders-kayitlari/${id}`;
    expect((await iste("put", adaninAdresi, { durum: "devam_ediyor", sonuc: null })).status).toBe(404);
    expect((await iste("delete", adaninAdresi)).status).toBe(404);
  });
});

describe("dönem planı (FR-04, FR-05)", () => {
  const adres = (ogrenci = ada) => `/ogrenciler/${ogrenci}/planlar/${guz}`;
  const kodlar = (govde: { dersler: { kod: string }[] }) => govde.dersler.map((ders) => ders.kod);

  test("plan yoksa boş plan döner", async () => {
    const { status, body } = await iste("get", adres());
    expect(status).toBe(200);
    expect(body).toMatchObject({ id: null, guncellenme_zamani: null, dersler: [], dogrulama: { gecerli: true, toplam_akts: 0 } });
    expect(sayi("donem_plani")).toBe(0);
  });

  test("kaydedilen plan yeniden okunur, değiştirilir ve silinir (AC-01, AC-01.1)", async () => {
    const kayit = await iste("put", adres(), { ders_kodlari: ["YAZ201", "VER201", "IST201"] });
    expect(kayit.status).toBe(200);
    expect(kayit.body.dersler).toContainEqual({ kod: "YAZ201", ad: "Veri Yapıları", akts: 6 });
    expect(kayit.body.dogrulama).toMatchObject({ gecerli: true, toplam_akts: 17 });
    expect((await iste("get", adres())).body).toEqual(kayit.body);

    const degisen = await iste("put", adres(), { ders_kodlari: ["VER201", "YAZ203"] });
    expect(degisen.body.id).toBe(kayit.body.id);
    expect(kodlar((await iste("get", adres())).body)).toEqual(["VER201", "YAZ203"]);
    expect(sayi("donem_plani_detay")).toBe(2);

    expect((await iste("delete", adres())).status).toBe(204);
    expect((await iste("get", adres())).body.id).toBeNull();
    expect((await iste("delete", adres())).status).toBe(404);
  });

  test("kural hatası olan plan kaydedilir ve işaretlenir (FR-04.1, AC-02)", async () => {
    const { status, body } = await iste("put", adres(deniz), { ders_kodlari: ["YAZ201", "YAZ202"] });
    expect(status).toBe(200);
    expect(body.dogrulama.gecerli).toBe(false);
    expect(body.dogrulama.hatalar.map((bulgu: { kural_id: string }) => bulgu.kural_id)).toEqual(["KR-02", "KR-02", "KR-06"]);
    expect(kodlar((await iste("get", adres(deniz))).body)).toEqual(["YAZ201", "YAZ202"]);
  });

  test("katalog dışı ya da tekrarlı ders kaydedilmez, eski plan durur", async () => {
    await iste("put", adres(), { ders_kodlari: ["YAZ201"] });
    for (const ders_kodlari of [["YAZ203", "YAZ999"], ["YAZ203", "YAZ203"], "YAZ203", [5]]) {
      expect((await iste("put", adres(), { ders_kodlari })).status).toBe(400);
    }
    expect(kodlar((await iste("get", adres())).body)).toEqual(["YAZ201"]);
  });

  test("dogrula kaydetmeden denetler", async () => {
    const { status, body } = await iste("post", `${adres()}/dogrula`, { ders_kodlari: ["YAZ999", "YAZ201", "YAZ201"] });
    expect(status).toBe(200);
    expect(body.hatalar.map((bulgu: { kural_id: string }) => bulgu.kural_id)).toEqual(["KR-01", "KR-04"]);
    expect(sayi("donem_plani")).toBe(0);
  });

  test("olmayan dönem 404 döndürür", async () => {
    expect((await iste("get", `/ogrenciler/${ada}/planlar/9999`)).status).toBe(404);
    expect((await iste("put", `/ogrenciler/${ada}/planlar/9999`, { ders_kodlari: [] })).status).toBe(404);
  });
});

describe("demo kullanıcı kuralı (KK-03, FR-10.2)", () => {
  /** Öğrenciye ait bütün uçlar: [yöntem, adres, geçerli gövde] */
  const uclar = (): [Yontem, string, unknown?][] => {
    const ogrenci = `/ogrenciler/${ada}`;
    const kayit = db.prepare("SELECT id FROM ders_kaydi WHERE ogrenci_id = ?").pluck().get(ada);
    const plan = `${ogrenci}/planlar/${guz}`;
    return [
      ["get", ogrenci],
      ["put", ogrenci, { takma_ad: "Başka", seviye: 1, hedef: "Başka" }],
      ["delete", ogrenci],
      ["get", `${ogrenci}/ders-kayitlari`],
      ["post", `${ogrenci}/ders-kayitlari`, { ders_kodu: "YAZ201", donem_id: guz, durum: "devam_ediyor", sonuc: null }],
      ["put", `${ogrenci}/ders-kayitlari/${kayit}`, { durum: "basarisiz", sonuc: "FF" }],
      ["delete", `${ogrenci}/ders-kayitlari/${kayit}`],
      ["get", plan],
      ["put", plan, { ders_kodlari: ["YAZ203"] }],
      ["post", `${plan}/dogrula`, { ders_kodlari: [] }],
      ["delete", plan],
    ];
  };
  const veri = () =>
    ["ogrenci", "ders_kaydi", "donem_plani", "donem_plani_detay"].map((tablo) => db.prepare(`SELECT * FROM ${tablo}`).all());

  test("başka öğrenci hiçbir uca erişemez, danışman yalnızca okur, veri değişmez", async () => {
    await iste("put", `/ogrenciler/${ada}/planlar/${guz}`, { ders_kodlari: ["YAZ201"] });
    const once = veri();
    for (const [yontem, adres, govde] of uclar()) {
      const uc = `${yontem} ${adres}`;
      expect([uc, (await iste(yontem, adres, govde, `ogrenci:${deniz}`)).status]).toEqual([uc, 403]);
      expect([uc, (await iste(yontem, adres, govde, "")).status]).toEqual([uc, 401]);
      expect([uc, (await iste(yontem, adres, govde, "danisman")).status]).toEqual([uc, yontem === "get" ? 200 : 403]);
    }
    expect(veri()).toEqual(once);
  });
});
