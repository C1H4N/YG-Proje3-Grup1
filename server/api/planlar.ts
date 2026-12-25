import { Router, type Request } from "express";
import type { VeriTabani } from "../db/baglanti.js";
import { planiDenetle } from "../kurallar/plan-denetimi.js";
import { demoKullaniciDenetimi } from "./demo-kullanici.js";
import { ogrenciBul } from "./ders-kayitlari.js";
import { alanHatasi, bulunamadi, govdeOku, kimlikOku, liste, metin, tekrarlananlar } from "./istek.js";

const SEKIL = { ders_kodlari: liste("Dersler", 50, metin("Ders kodu", 20)) };

interface PlanSatiri {
  id: number;
  guncellenme_zamani: string;
}
interface PlanDersi {
  kod: string;
  ad: string;
  akts: number;
}

/** Dönem planı (FR-04) ve kural denetimi (FR-05). Kural hatası olan plan da kaydedilir (FR-04.1). */
export function planRotasi(db: VeriTabani): Router {
  const rota = Router();
  const adres = "/ogrenciler/:id/planlar/:donem_id";

  rota.get(adres, demoKullaniciDenetimi, (istek, yanit) => {
    const { ogrenciId, donemId } = kimlikler(db, istek);
    yanit.json(planiOku(db, ogrenciId, donemId));
  });

  rota.put(adres, demoKullaniciDenetimi, (istek, yanit) => {
    const { ogrenciId, donemId } = kimlikler(db, istek);
    planiYaz(db, ogrenciId, donemId, govdeOku(istek.body, SEKIL).ders_kodlari);
    yanit.json(planiOku(db, ogrenciId, donemId));
  });

  rota.delete(adres, demoKullaniciDenetimi, (istek, yanit) => {
    const { ogrenciId, donemId } = kimlikler(db, istek);
    const { changes } = db
      .prepare("DELETE FROM donem_plani WHERE ogrenci_id = ? AND donem_id = ?")
      .run(ogrenciId, donemId);
    if (changes === 0) throw bulunamadi("Plan");
    yanit.status(204).end();
  });

  // Kaydetmeden denetler. Katalog dışı ve tekrarlı ders burada hata değil, KR-01 ve KR-04 bulgusudur.
  rota.post(`${adres}/dogrula`, demoKullaniciDenetimi, (istek, yanit) => {
    const { ogrenciId, donemId } = kimlikler(db, istek);
    yanit.json(planiDenetle(db, ogrenciId, donemId, govdeOku(istek.body, SEKIL).ders_kodlari));
  });

  return rota;
}

function kimlikler(db: VeriTabani, istek: Request): { ogrenciId: number; donemId: number } {
  const ogrenciId = ogrenciBul(db, istek.params.id);
  const donemId = kimlikOku(istek.params.donem_id, "Dönem");
  if (!db.prepare("SELECT 1 FROM donem WHERE id = ?").get(donemId)) throw bulunamadi("Dönem");
  return { ogrenciId, donemId };
}

function planiOku(db: VeriTabani, ogrenciId: number, donemId: number) {
  const plan = db
    .prepare("SELECT id, guncellenme_zamani FROM donem_plani WHERE ogrenci_id = ? AND donem_id = ?")
    .get(ogrenciId, donemId) as PlanSatiri | undefined;
  const dersler = db
    .prepare(
      `SELECT d.kod, d.ad, d.akts FROM donem_plani_detay p JOIN ders d ON d.id = p.ders_id
       WHERE p.plan_id = ? ORDER BY d.kod`,
    )
    .all(plan?.id ?? null) as PlanDersi[];
  return {
    id: plan?.id ?? null,
    ogrenci_id: ogrenciId,
    donem_id: donemId,
    guncellenme_zamani: plan?.guncellenme_zamani ?? null,
    dersler,
    dogrulama: planiDenetle(
      db,
      ogrenciId,
      donemId,
      dersler.map((ders) => ders.kod),
    ),
  };
}

function planiYaz(db: VeriTabani, ogrenciId: number, donemId: number, dersKodlari: string[]): void {
  const tekrar = tekrarlananlar(dersKodlari);
  if (tekrar.length > 0) throw alanHatasi({ ders_kodlari: `Birden çok kez seçilmiş: ${tekrar.join(", ")}.` });

  db.transaction(() => {
    const idBul = db.prepare("SELECT id FROM ders WHERE kod = ?").pluck();
    const dersler = dersKodlari.map((kod) => ({ kod, id: idBul.get(kod) }));
    const olmayan = dersler.filter(({ id }) => id === undefined).map(({ kod }) => kod);
    if (olmayan.length > 0) throw alanHatasi({ ders_kodlari: `Katalogda bulunamadı: ${olmayan.join(", ")}.` });

    const planId = db
      .prepare(
        `INSERT INTO donem_plani (ogrenci_id, donem_id) VALUES (?, ?)
         ON CONFLICT (ogrenci_id, donem_id) DO UPDATE SET guncellenme_zamani = datetime('now')
         RETURNING id`,
      )
      .pluck()
      .get(ogrenciId, donemId);
    db.prepare("DELETE FROM donem_plani_detay WHERE plan_id = ?").run(planId);
    const ekle = db.prepare("INSERT INTO donem_plani_detay (plan_id, ders_id) VALUES (?, ?)");
    for (const { id } of dersler) ekle.run(planId, id);
  })();
}
