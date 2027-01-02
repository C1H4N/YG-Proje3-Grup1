// P3-19: uçtan uca kabul akışı (#20). Profil, plan, kural uyarısı, AI önerisi, karar ve geçmiş tek seferde denenir.
// Gerçek servise istek gönderilmez. Rapor: docs/p3-19-kabul-testi-matrisi.md
import request from "supertest";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { geminiSaglayici } from "../server/ai/gemini.js";
import type { VeriTabani } from "../server/db/baglanti.js";
import { seedYukle } from "../server/db/migrasyon.js";
import { uygulamaOlustur } from "../server/uygulama.js";
import { idBul } from "./ornek-veri.js";
import { testVeriTabani } from "./yardimci.js";

let db: VeriTabani;
beforeEach(() => {
  db = testVeriTabani();
  seedYukle(db);
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

const yanit = (hedef: string, kodlar: string[]) => {
  const cikti = {
    tur: "tavsiye",
    resmi_karar_mi: false,
    ozet: "Hedefe uygun dersler.",
    onerilen_dersler: kodlar.map((kod) => ({
      kod,
      gerekce: `${kod} temel oluşturur.`,
      hedef_baglantisi: "Hedefi destekler.",
      oncelik: "yuksek",
    })),
    genel_gerekce: "Dersler birlikte hedefe hazırlar.",
    dayandigi_bilgiler: { hedef, tamamlanan_ders_kodlari: ["YAZ102"], dikkate_alinan_kisitlar: ["30 AKTS"] },
    belirsizlik_ve_uyarilar: [],
  };
  const parca = { text: JSON.stringify(cikti) };
  return new Response(JSON.stringify({ candidates: [{ finishReason: "STOP", content: { parts: [parca] } }] }));
};

test("profil, plan, kural uyarısı, AI önerisi, karar ve geçmiş birlikte çalışır (AC-01–AC-07)", async () => {
  const hedef = "Veri bilimi";
  let aiYaniti = () => yanit(hedef, ["VER201", "IST201"]);
  const ai = geminiSaglayici("deneme", "sahte-model", { getir: async () => aiYaniti() });
  const uygulama = uygulamaOlustur(db, ai);
  const ada = idBul(db, "ogrenci", "STD-01");
  const guz = idBul(db, "donem", "2026-GUZ");
  const gonder = (kim: string, yontem: "get" | "put" | "post", yol: string, govde?: object) =>
    request(uygulama)[yontem](`/api/ogrenciler/${ada}${yol}`).set("X-Demo-Kullanici", kim).send(govde);
  const ben = `ogrenci:${ada}`;
  const plan = `/planlar/${guz}`;
  const planKodlari = async (kim = ben) =>
    (await gonder(kim, "get", plan).expect(200)).body.dersler.map(({ kod }: { kod: string }) => kod).sort();
  const kurallar = ({ hatalar }: { hatalar: { kural_id: string }[] }) => hatalar.map(({ kural_id }) => kural_id);

  // Profil (FR-01)
  await gonder(ben, "put", "", { takma_ad: "Ada", seviye: 2, hedef }).expect(200);
  expect((await gonder(ben, "get", "")).body.hedef).toBe(hedef);

  // Kural uyarısı ve plan (AC-01–AC-03)
  const denetle = async (...ders_kodlari: string[]) =>
    kurallar((await gonder(ben, "post", `${plan}/dogrula`, { ders_kodlari }).expect(200)).body);
  expect(await denetle("YAZ301")).toContain("KR-02");
  expect(await denetle("YAZ201", "VER201", "YAZ203", "IST201", "BIT401")).toContain("KR-03");
  await gonder(ben, "put", plan, { ders_kodlari: ["YAZ201"] }).expect(200);
  expect(await planKodlari()).toEqual(["YAZ201"]);

  // Uygun öneri kabul edilir; plan ancak öğrenci kaydedince değişir (AC-04, FR-07.5)
  const uygun = (await gonder(ben, "post", "/oneriler", { donem_id: guz }).expect(200)).body;
  expect(uygun).toMatchObject({ durum: "dogrulandi", dogrulama_sonucu: { gecerli: true, toplam_akts: 17 } });
  await gonder(ben, "put", `/oneriler/${uygun.oneri_id}/karar`, { karar: "kabul_edildi" }).expect(200);
  expect(await planKodlari()).toEqual(["YAZ201"]);
  await gonder(ben, "put", plan, { ders_kodlari: ["YAZ201", "VER201", "IST201"] }).expect(200);

  // Kural dışı öneri kabul edilemez, reddedilebilir (AC-05)
  aiYaniti = () => yanit(hedef, ["YAZ301"]);
  const ihlalli = (await gonder(ben, "post", "/oneriler", { donem_id: guz }).expect(200)).body;
  expect(ihlalli.durum).toBe("kural_ihlali");
  expect(kurallar(ihlalli.dogrulama_sonucu)).toContain("KR-02");
  await gonder(ben, "put", `/oneriler/${ihlalli.oneri_id}/karar`, { karar: "kabul_edildi" }).expect(409);
  await gonder(ben, "put", `/oneriler/${ihlalli.oneri_id}/karar`, { karar: "reddedildi" }).expect(200);

  // AI kapanınca elle planlama sürer (AC-06)
  aiYaniti = () => new Response("{}", { status: 503 });
  await gonder(ben, "post", "/oneriler", { donem_id: guz }).expect(503);
  await gonder(ben, "put", plan, { ders_kodlari: ["YAZ201", "VER201"] }).expect(200);

  // Danışman aynı planı ve kararları görür, değiştiremez (AC-07, FR-10)
  expect(await planKodlari("danisman")).toEqual(["VER201", "YAZ201"]);
  const gecmis = (await gonder("danisman", "get", "/oneriler").expect(200)).body;
  expect(gecmis.map(({ kullanici_karari }: { kullanici_karari: string }) => kullanici_karari)).toEqual([
    "reddedildi",
    "kabul_edildi",
  ]);
  await gonder("danisman", "put", plan, { ders_kodlari: [] }).expect(403);
});
