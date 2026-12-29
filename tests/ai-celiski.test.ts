// P3-16: AI kural dışı öneri ya da bozuk yanıt verdiğinde sistemin davranışı (#17).
// Gerçek servise istek gönderilmez. Rapor: docs/p3-16-celiski-testleri.md
import request from "supertest";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { geminiSaglayici, type AiSaglayici } from "../server/ai/gemini.js";
import type { VeriTabani } from "../server/db/baglanti.js";
import { seedYukle } from "../server/db/migrasyon.js";
import { uygulamaOlustur } from "../server/uygulama.js";
import { idBul } from "./ornek-veri.js";
import { testVeriTabani } from "./yardimci.js";

let db: VeriTabani;
let guz: number;
beforeEach(() => {
  db = testVeriTabani();
  seedYukle(db);
  guz = idBul(db, "donem", "2026-GUZ");
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

// AI her durumda kurallara uyduğunu iddia eder; sistem bu söze güvenmemelidir.
const cikti = (kodlar: string[]) => ({
  tur: "tavsiye",
  resmi_karar_mi: false,
  ozet: "Bu öneri bütün akademik kurallara uygundur.",
  onerilen_dersler: kodlar.map((kod) => ({
    kod,
    gerekce: "Ön koşullar tamam, çakışma yok.",
    hedef_baglantisi: "Hedefi destekler.",
    oncelik: "yuksek",
  })),
  genel_gerekce: "Kurallar kontrol edildi.",
  dayandigi_bilgiler: { hedef: "Hedef", tamamlanan_ders_kodlari: [], dikkate_alinan_kisitlar: [] },
  belirsizlik_ve_uyarilar: [],
});
const zarf = (metin: string) => ({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: metin }] } }] });
const saglayici = (yanit: () => Response | Promise<Response>, zamanAsimiMs?: number) =>
  geminiSaglayici("deneme", "sahte-model", { getir: async () => yanit(), zamanAsimiMs });
const govdeli = (govde: unknown, status = 200) => saglayici(() => new Response(JSON.stringify(govde), { status }));
const metinli = (metin: string) => govdeli(zarf(metin));
const oneren = (...kodlar: string[]) => metinli(JSON.stringify(cikti(kodlar)));

function ogrenciOl(kod: string, ai: AiSaglayici | null) {
  const id = idBul(db, "ogrenci", kod);
  const uygulama = uygulamaOlustur(db, ai);
  const kok = `/api/ogrenciler/${id}`;
  const gonder = (yontem: "get" | "post" | "put" | "delete", yol: string, govde?: object) =>
    request(uygulama)[yontem](kok + yol).set("X-Demo-Kullanici", `ogrenci:${id}`).send(govde);
  return {
    iste: () => gonder("post", "/oneriler", { donem_id: guz }),
    gecmis: () => gonder("get", "/oneriler"),
    kabulEt: (oneriId: number) => gonder("put", `/oneriler/${oneriId}/karar`, { karar: "kabul_edildi" }),
    dogrula: (...kodlar: string[]) => gonder("post", `/planlar/${guz}/dogrula`, { ders_kodlari: kodlar }),
    planYaz: (...kodlar: string[]) => gonder("put", `/planlar/${guz}`, { ders_kodlari: kodlar }),
    planOku: () => gonder("get", `/planlar/${guz}`),
    planSil: () => gonder("delete", `/planlar/${guz}`),
  };
}
const kurallar = (bulgular: { kural_id: string }[]) => bulgular.map((bulgu) => bulgu.kural_id);
const kodlari = (dersler: { kod: string }[]) => dersler.map((ders) => ders.kod);

describe("kural dışı öneri (AC-05, NFR-04)", () => {
  test.each([
    ["Ç-01 katalogda olmayan ders", "STD-01", ["YAZ999", "VER201"], "KR-01"],
    ["Ç-02 başarısız olunan ön koşul", "STD-04", ["YAZ201", "YAZ203"], "KR-02"],
    ["Ç-03 ön koşulu aynı öneride olan ders", "STD-01", ["YAZ201", "YAZ301"], "KR-02"],
    ["Ç-04 32 AKTS", "STD-03", ["YAZ301", "YAZ302", "YAZ303", "SEC301", "SEC302", "YAZ101"], "KR-03"],
    ["Ç-05 aynı ders iki kez", "STD-01", ["YAZ201", "VER201", "YAZ201"], "KR-04"],
    ["Ç-06 saatleri çakışan dersler", "STD-01", ["YAZ201", "YAZ202"], "KR-06"],
    ["Ç-07 bu dönem açılmayan ders", "STD-03", ["YAZ301", "YAZ204"], "KR-07"],
  ])("%s: işaretlenir, kabul edilemez, plana girmez", async (_ad, ogrenci, kodlar, kural) => {
    const kisi = ogrenciOl(ogrenci, oneren(...kodlar));
    const { status, body } = await kisi.iste();
    expect([status, body.durum]).toEqual([200, "kural_ihlali"]);
    expect(kurallar(body.dogrulama_sonucu.hatalar)).toContain(kural);

    expect((await kisi.kabulEt(body.oneri_id)).status).toBe(409);
    const [kayit] = (await kisi.gecmis()).body;
    expect(kayit).toMatchObject({ kullanici_karari: "beklemede", dogrulama_sonucu: { gecerli: false } });
    expect((await kisi.planOku()).body.dersler).toEqual([]);
  });

  test("Ç-08 geçilmiş ders engellenmez ama uyarılır (KR-05)", async () => {
    const { body } = await ogrenciOl("STD-01", oneren("YAZ101", "VER201", "IST201")).iste();
    expect(body.durum).toBe("dogrulandi");
    expect(kurallar(body.dogrulama_sonucu.uyarilar)).toEqual(["KR-05"]);
  });

  test("Ç-09 tam 30 AKTS yanlışlıkla engellenmez", async () => {
    const { body } = await ogrenciOl("STD-05", oneren("BIT401", "YAZ303", "SEC301", "SEC302", "IST201")).iste();
    expect([body.durum, body.dogrulama_sonucu.toplam_akts]).toEqual(["dogrulandi", 30]);
  });
});

describe("öneri ile kayıtlı plan çelişirse", () => {
  test("Ç-10 kabul edilen ders plana eklenince çakışma plan denetiminde yakalanır", async () => {
    const ada = ogrenciOl("STD-01", oneren("YAZ201"));
    await ada.planYaz("YAZ202");
    const { body } = await ada.iste();
    await ada.kabulEt(body.oneri_id);
    expect(kodlari((await ada.planOku()).body.dersler)).toEqual(["YAZ202"]);
    const { dogrulama } = (await ada.planYaz("YAZ202", "YAZ201")).body;
    expect([dogrulama.gecerli, kurallar(dogrulama.hatalar)]).toEqual([false, ["KR-06"]]);
  });

  // HATA-02 (#48): kusur düzelince `test.fails` testi kırar; o zaman `.fails` silinir.
  test.fails("Ç-11 plandaki dersle çakışan öneri işaretlenir (KR-06)", async () => {
    const ada = ogrenciOl("STD-01", oneren("YAZ201"));
    await ada.planYaz("YAZ202");
    expect((await ada.iste()).body.durum).toBe("kural_ihlali");
  });

  test.fails("Ç-12 planla birlikte 30 AKTS'yi aşan öneri işaretlenir (KR-03)", async () => {
    const ege = ogrenciOl("STD-03", oneren("YAZ101"));
    await ege.planYaz("YAZ301", "YAZ302", "YAZ303", "SEC301", "SEC302");
    expect((await ege.iste()).body.durum).toBe("kural_ihlali");
  });
});

/** Öğrenci AI olmadan planını denetler, kaydeder, okur ve siler. */
async function elleDevamEt(kisi: ReturnType<typeof ogrenciOl>) {
  expect((await kisi.dogrula("YAZ201", "VER201", "IST201")).body.gecerli).toBe(true);
  expect((await kisi.planYaz("YAZ201", "VER201", "IST201")).status).toBe(200);
  expect(kodlari((await kisi.planOku()).body.dersler)).toEqual(["IST201", "VER201", "YAZ201"]);
  expect((await kisi.planSil()).status).toBe(204);
}

describe("AI yanıt veremezse (AC-06, NFR-05)", () => {
  const yanitsizGovde = () => new Response(new ReadableStream({ start: (akis) => akis.enqueue(new TextEncoder().encode("{")) }));
  test.each<[string, () => AiSaglayici | null, number, string]>([
    ["B-01 anahtar yok", () => null, 503, "AI_CONFIG_MISSING"],
    ["B-02 bağlantı yok", () => saglayici(() => Promise.reject(new TypeError("fetch failed"))), 503, "AI_UNAVAILABLE"],
    ["B-03 kota dolu", () => govdeli({}, 429), 429, "AI_QUOTA_EXCEEDED"],
    ["B-04 süre doldu", () => saglayici(() => Promise.reject(new DOMException("süre", "TimeoutError"))), 504, "AI_TIMEOUT"],
  ])("%s: Türkçe mesaj döner, elle planlama baştan sona çalışır", async (_ad, ai, status, kod) => {
    const ada = ogrenciOl("STD-01", ai());
    const yanit = await ada.iste();
    expect([yanit.status, yanit.body.hata_kodu]).toEqual([status, kod]);
    expect(yanit.body).toMatchObject({ manuel_planlama_kullanilabilir: true, teknik_ayrinti: null });
    expect((await ada.gecmis()).body).toEqual([]);
    await elleDevamEt(ada);
  });

  test("B-05 hatadan sonraki istek yeniden denenebilir", async () => {
    let sira = 0;
    const ai = saglayici(() =>
      sira++ === 0 ? new Response("{}", { status: 503 }) : new Response(JSON.stringify(zarf(JSON.stringify(cikti(["VER201"]))))),
    );
    const ada = ogrenciOl("STD-01", ai);
    expect((await ada.iste()).status).toBe(503);
    expect((await ada.iste()).body.durum).toBe("dogrulandi");
  });

  test("B-06 yanıtın yarısı gelip kesilirse sonsuza kadar beklenmez", async () => {
    const getir: typeof fetch = async (_adres, secenekler) => {
      const govde = yanitsizGovde();
      vi.spyOn(govde, "json").mockImplementation(
        () => new Promise((_coz, reddet) => secenekler!.signal!.addEventListener("abort", () => reddet(secenekler!.signal!.reason))),
      );
      return govde;
    };
    const ada = ogrenciOl("STD-01", geminiSaglayici("deneme", "sahte-model", { getir, zamanAsimiMs: 20 }));
    expect((await ada.iste()).body.hata_kodu).toBe("AI_TIMEOUT");
  });
});

describe("bozuk ya da şemaya uymayan çıktı (FR-09)", () => {
  const degisen = (alanlar: object) => JSON.stringify({ ...cikti(["VER201"]), ...alanlar });
  const dersli = (alanlar: object) => degisen({ onerilen_dersler: [{ ...cikti(["VER201"]).onerilen_dersler[0], ...alanlar }] });
  test.each([
    ["S-01 düz metin", "Size VER201 dersini öneririm."],
    ["S-02 kod bloğu içinde JSON", "```json\n" + degisen({}) + "\n```"],
    ["S-03 yarım JSON", degisen({}).slice(0, 80)],
    ["S-04 null", "null"],
    ["S-05 liste", "[]"],
    ["S-06 ders listesi yerine metin", degisen({ onerilen_dersler: "VER201" })],
    ["S-07 ders nesnesi yerine kod", degisen({ onerilen_dersler: ["VER201"] })],
    ["S-08 11 ders", degisen({ onerilen_dersler: cikti(Array(11).fill("VER201")).onerilen_dersler })],
    ["S-09 kod sayı", dersli({ kod: 201 })],
    ["S-10 dersin gerekçesi boş", dersli({ gerekce: "  " })],
    ["S-11 tanımsız öncelik", dersli({ oncelik: "acil" })],
    ["S-12 aşırı uzun metin", degisen({ ozet: "x".repeat(1001) })],
    ["S-13 resmi_karar_mi metin", degisen({ resmi_karar_mi: "false" })],
    ["S-14 uyarı alanı eksik", degisen({ belirsizlik_ve_uyarilar: undefined })],
  ])("%s: gösterilmez, kaydedilmez", async (_ad, metin) => {
    const ada = ogrenciOl("STD-01", metinli(metin));
    const { status, body } = await ada.iste();
    expect([status, body.hata_kodu]).toEqual([502, "AI_INVALID_SCHEMA"]);
    expect((await ada.gecmis()).body).toEqual([]);
    expect((await ada.planYaz("VER201")).status).toBe(200);
  });

  const BOZUK_ZARFLAR: [string, unknown, number][] = [
    ["S-15 gövde null", null, 200],
    ["S-16 hata gövdesi null", null, 503],
    ["S-17 parts liste değil", { candidates: [{ finishReason: "STOP", content: { parts: {} } }] }, 200],
  ];
  test.each(BOZUK_ZARFLAR)("%s: uygulama çökmez, ayrıntı sızmaz, elle planlama sürer", async (_ad, govde, status) => {
    const ada = ogrenciOl("STD-01", govdeli(govde, status));
    const yanit = await ada.iste();
    expect(yanit.status).toBeGreaterThanOrEqual(500);
    expect(JSON.stringify(yanit.body)).not.toMatch(/TypeError|\.ts|undefined|Cannot/);
    await elleDevamEt(ada);
  });

  // HATA-03 (#49): AI'ya özgü mesaj ve hata kodu yerine genel 500 dönüyor.
  test.fails.each(BOZUK_ZARFLAR)("%s: AI hata kodu ve mesajı döner", async (_ad, govde, status) => {
    const { body } = await ogrenciOl("STD-01", govdeli(govde, status)).iste();
    expect(body.hata_kodu).toMatch(/^AI_/);
  });
});
