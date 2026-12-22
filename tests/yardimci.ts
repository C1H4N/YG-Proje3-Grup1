import { baglan, type VeriTabani } from "../server/db/baglanti.js";
import { migrasyonlariUygula } from "../server/db/migrasyon.js";

/** Her test için bellekte, şeması kurulu ve boş bir veri tabanı açar. */
export function testVeriTabani(): VeriTabani {
  const db = baglan(":memory:");
  migrasyonlariUygula(db);
  return db;
}
