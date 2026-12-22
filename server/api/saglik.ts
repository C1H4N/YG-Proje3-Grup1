import { Router } from "express";
import type { VeriTabani } from "../db/baglanti.js";

/** Sunucunun ayakta olduğunu ve veri tabanına ulaştığını bildirir. */
export function saglikRotasi(db: VeriTabani): Router {
  const rota = Router();
  rota.get("/saglik", (_istek, yanit) => {
    const migrasyonSayisi = db.prepare("SELECT count(*) FROM sema_gecmisi").pluck().get();
    yanit.json({ durum: "calisiyor", migrasyon_sayisi: migrasyonSayisi });
  });
  return rota;
}
