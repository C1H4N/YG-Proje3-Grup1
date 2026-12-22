import { rmSync } from "node:fs";
import { ayarlar } from "../ayarlar.js";
import { baglan } from "./baglanti.js";
import { migrasyonlariUygula, seedYukle } from "./migrasyon.js";

const yol = ayarlar.veriTabaniYolu;

try {
  rmSync(yol, { force: true });
} catch (hata) {
  const kod = (hata as NodeJS.ErrnoException).code;
  if (kod !== "EBUSY" && kod !== "EPERM") throw hata;
  console.error(`${yol} kullanımda. Uygulamayı ve açık veri tabanı panelini kapatıp yeniden deneyin.`);
  process.exit(1);
}

const db = baglan(yol);
const uygulanan = migrasyonlariUygula(db);
const seed = seedYukle(db);
db.close();

console.log(`Veri tabanı yeniden oluşturuldu: ${yol}`);
console.log(`Migration: ${uygulanan.join(", ") || "henüz yok (#8)"}`);
console.log(`Örnek veri: ${seed ? "yüklendi" : "henüz yok (#8)"}`);
