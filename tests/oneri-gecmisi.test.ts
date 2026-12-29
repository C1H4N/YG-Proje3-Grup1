import request from "supertest";
import { beforeEach, expect, test } from "vitest";
import type { VeriTabani } from "../server/db/baglanti.js";
import { oneriKaydet, type YeniOneri } from "../server/oneri/gecmis.js";
import { uygulamaOlustur } from "../server/uygulama.js";
import { idBul, ornekVeriyiYukle } from "./ornek-veri.js";
import { testVeriTabani } from "./yardimci.js";

let db: VeriTabani;
let ada: number;
let deniz: number;
beforeEach(() => {
  db = testVeriTabani();
  ornekVeriyiYukle(db);
  ada = idBul(db, "ogrenci", "STD-01");
  deniz = idBul(db, "ogrenci", "STD-02");
});

const oneri = (kodlar: string[]): YeniOneri => ({
  ogrenci_id: ada,
  donem_id: idBul(db, "donem", "2026-GUZ"),
  model_adi: "gemini-3.5-flash-lite",
  model_surumu: "test",
  ai_cikti: {
    ozet: "Veri bilimi hedefine uygun dönem.",
    onerilen_dersler: kodlar.map((kod) => ({
      kod,
      gerekce: `${kod} gerekçesi`,
      hedef_baglantisi: "Veri bilimi temeli",
      oncelik: "yuksek",
    })),
    genel_gerekce: "Dersler hedefe katkı sağlar.",
    dayandigi_bilgiler: { hedef: "Veri bilimi", tamamlanan_ders_kodlari: ["YAZ102"] },
    belirsizlik_ve_uyarilar: ["Örnek kataloğa dayanır."],
  },
});
const gecmis = (ogrenciId: number | string, kullanici = `ogrenci:${ogrenciId}`) =>
  request(uygulamaOlustur(db)).get(`/api/ogrenciler/${ogrenciId}/oneriler`).set("X-Demo-Kullanici", kullanici);
const kararVer = (oneriId: number, govde: object, ogrenciId = ada, kullanici = `ogrenci:${ogrenciId}`) =>
  request(uygulamaOlustur(db))
    .put(`/api/ogrenciler/${ogrenciId}/oneriler/${oneriId}/karar`)
    .set("X-Demo-Kullanici", kullanici)
    .send(govde);
const sayi = (tablo: string) => db.prepare(`SELECT count(*) FROM ${tablo}`).pluck().get();

test("öneri ve karar veri tabanından eksiksiz okunur (AC-07, AC-07.1)", async () => {
  const { oneri_id } = oneriKaydet(db, oneri(["YAZ201", "VER201", "IST201"]));
  expect((await gecmis(ada)).body[0]).toMatchObject({ kullanici_karari: "beklemede", karar_zamani: null });

  const karar = await kararVer(oneri_id, { karar: "kabul_edildi", kullanici_notu: "  Uygun  " });
  expect(karar.status).toBe(200);

  const { body } = await gecmis(ada);
  expect(body).toHaveLength(1);
  expect(body[0]).toMatchObject({
    oneri_id,
    donem_kodu: "2026-GUZ",
    donem_adi: "2026-2027 Güz",
    genel_gerekce: "Dersler hedefe katkı sağlar.",
    dayandigi_bilgiler: { hedef: "Veri bilimi", tamamlanan_ders_kodlari: ["YAZ102"] },
    belirsizlik_ve_uyarilar: ["Örnek kataloğa dayanır."],
    model_adi: "gemini-3.5-flash-lite",
    model_surumu: "test",
    dogrulama_sonucu: { gecerli: true, toplam_akts: 17 },
    kullanici_karari: "kabul_edildi",
    kullanici_notu: "Uygun",
  });
  expect(body[0].onerilen_dersler.map((d: { kod: string; ad: string }) => [d.kod, d.ad])).toEqual([
    ["YAZ201", "Veri Yapıları"],
    ["VER201", "Veri Tabanı Sistemleri"],
    ["IST201", "Olasılık ve İstatistik"],
  ]);
  expect(body[0].karar_zamani).toMatch(/^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/);
});

test("katalog dışı ve tekrarlı öneri denetlenir ve kanıtıyla saklanır (AC-05)", async () => {
  const { dogrulama_sonucu } = oneriKaydet(db, oneri(["YAZ999", "YAZ201", "YAZ201"]));
  expect(dogrulama_sonucu.gecerli).toBe(false);
  expect(dogrulama_sonucu.hatalar.map((b) => b.kural_id)).toEqual(["KR-01", "KR-04"]);
  expect((await gecmis(ada)).body[0].onerilen_dersler).toMatchObject([
    { kod: "YAZ999", ad: null },
    { kod: "YAZ201" },
    { kod: "YAZ201" },
  ]);
});

test("kural ihlali olan öneri kabul edilemez ama düzenlenebilir (NFR-04.1)", async () => {
  const { oneri_id } = oneriKaydet(db, oneri(["YAZ201", "YAZ202"]));
  expect((await kararVer(oneri_id, { karar: "kabul_edildi" })).status).toBe(409);
  expect((await gecmis(ada)).body[0].kullanici_karari).toBe("beklemede");
  expect(() =>
    db.prepare("UPDATE ai_oneri SET kullanici_karari = 'kabul_edildi', karar_zamani = 'x' WHERE id = ?").run(oneri_id),
  ).toThrow("CHECK");
  expect((await kararVer(oneri_id, { karar: "duzenlendi" })).status).toBe(200);
});

test("karar yalnızca bir kez verilir", async () => {
  const { oneri_id } = oneriKaydet(db, oneri(["YAZ201"]));
  expect((await kararVer(oneri_id, { karar: "reddedildi" })).status).toBe(200);
  expect((await kararVer(oneri_id, { karar: "kabul_edildi" })).status).toBe(409);
  expect((await gecmis(ada)).body[0].kullanici_karari).toBe("reddedildi");
});

test("başka öğrencinin önerisi görünmez ve değiştirilemez (KK-03)", async () => {
  const { oneri_id } = oneriKaydet(db, oneri(["YAZ201"]));
  expect((await kararVer(oneri_id, { karar: "reddedildi" }, ada, `ogrenci:${deniz}`)).status).toBe(403);
  expect((await kararVer(oneri_id, { karar: "reddedildi" }, deniz)).status).toBe(404);
  expect((await gecmis(ada, `ogrenci:${deniz}`)).status).toBe(403);
  expect((await gecmis(deniz)).body).toEqual([]);
  expect((await gecmis(ada)).body[0].kullanici_karari).toBe("beklemede");
});

test("geçersiz karar isteği 400, olmayan öğrenci 404 döndürür", async () => {
  const { oneri_id } = oneriKaydet(db, oneri(["YAZ201"]));
  for (const govde of [
    {},
    { karar: "beklemede" },
    { karar: "reddedildi", baska_alan: 1 },
    { karar: "reddedildi", kullanici_notu: "x".repeat(501) },
  ]) {
    expect((await kararVer(oneri_id, govde)).status).toBe(400);
  }
  expect((await gecmis(9999)).status).toBe(404);
  expect((await gecmis("abc", "danisman")).status).toBe(404);
});

test("danışman geçmişi okur ama karar veremez (FR-10.2)", async () => {
  const { oneri_id } = oneriKaydet(db, oneri(["YAZ201"]));
  expect((await gecmis(ada, "danisman")).body).toHaveLength(1);
  expect((await kararVer(oneri_id, { karar: "reddedildi" }, ada, "danisman")).status).toBe(403);
});

test("demo kullanıcı başlığı yoksa ya da bozuksa 401 döner", async () => {
  const adres = `/api/ogrenciler/${ada}/oneriler`;
  expect((await request(uygulamaOlustur(db)).get(adres)).status).toBe(401);
  expect((await gecmis(ada, "yonetici")).status).toBe(401);
});

test("yeni öneri başta listelenir", async () => {
  const ilk = oneriKaydet(db, oneri(["YAZ201"])).oneri_id;
  const ikinci = oneriKaydet(db, oneri(["VER201"])).oneri_id;
  expect((await gecmis(ada)).body.map((o: { oneri_id: number }) => o.oneri_id)).toEqual([ikinci, ilk]);
});

test("ders içermeyen ya da yarıda hata veren öneri iz bırakmaz", () => {
  expect(() => oneriKaydet(db, oneri([]))).toThrow("en az bir ders");
  const bozuk = oneri(["YAZ201", "VER201"]);
  bozuk.ai_cikti.onerilen_dersler[1]!.gerekce = " ";
  expect(() => oneriKaydet(db, bozuk)).toThrow("CHECK");
  expect([sayi("ai_oneri"), sayi("ai_oneri_ders")]).toEqual([0, 0]);
});

test("öğrenci silinince önerileri silinir, öneride kullanılan ders ve dönem silinemez", () => {
  // Deniz'in başka kaydı yoktur; SEC303 ve 2027-BAHAR da başka yerde kullanılmaz.
  const donem = idBul(db, "donem", "2027-BAHAR");
  oneriKaydet(db, { ...oneri(["SEC303"]), ogrenci_id: deniz, donem_id: donem });
  expect(() => db.prepare("DELETE FROM ders WHERE kod = 'SEC303'").run()).toThrow("FOREIGN KEY");
  expect(() => db.prepare("DELETE FROM donem WHERE id = ?").run(donem)).toThrow("FOREIGN KEY");

  db.prepare("DELETE FROM ogrenci WHERE id = ?").run(deniz);
  expect([sayi("ai_oneri"), sayi("ai_oneri_ders")]).toEqual([0, 0]);
});

test("öneri kayıtlı plandaki derslerle birlikte denetlenir (#48)", async () => {
  const guz = idBul(db, "donem", "2026-GUZ");
  const planla = (ogrenciId: number, ...kodlar: string[]) => {
    const planId = db.prepare("INSERT INTO donem_plani (ogrenci_id, donem_id) VALUES (?, ?)").run(ogrenciId, guz).lastInsertRowid;
    for (const kod of kodlar) db.prepare("INSERT INTO donem_plani_detay VALUES (?, ?)").run(planId, idBul(db, "ders", kod));
  };
  const kurallar = (o: YeniOneri) => oneriKaydet(db, o).dogrulama_sonucu.hatalar.map((bulgu) => bulgu.kural_id);

  planla(ada, "YAZ202", "VER201");
  expect(kurallar(oneri(["YAZ201"]))).toEqual(["KR-06"]);
  // Planda zaten olan ders tekrar sayılmaz; plan ile önerinin AKTS'si birlikte hesaplanır.
  expect(oneriKaydet(db, oneri(["VER201", "IST201"])).dogrulama_sonucu).toMatchObject({ gecerli: true, toplam_akts: 16 });

  const ege = idBul(db, "ogrenci", "STD-03");
  planla(ege, "YAZ301", "YAZ302", "YAZ303", "SEC301", "SEC302");
  expect(kurallar({ ...oneri(["YAZ101"]), ogrenci_id: ege })).toEqual(["KR-03"]);
});
