import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { VeriTabani } from "./baglanti.js";

export const MIGRASYON_KLASORU = join(import.meta.dirname, "migrations");
export const SEED_DOSYASI = join(import.meta.dirname, "seed.sql");

const AD_KALIBI = /^\d{3}_[a-z0-9_]+\.sql$/;

/** Henüz uygulanmamış migration dosyalarını ad sırasıyla uygular ve adlarını döndürür. */
export function migrasyonlariUygula(db: VeriTabani, klasor = MIGRASYON_KLASORU): string[] {
  db.exec(`CREATE TABLE IF NOT EXISTS sema_gecmisi (
    dosya TEXT PRIMARY KEY,
    uygulanma_zamani TEXT NOT NULL DEFAULT (datetime('now'))
  ) STRICT`);

  const uygulanmis = new Set(db.prepare("SELECT dosya FROM sema_gecmisi").pluck().all() as string[]);
  const dosyalar = readdirSync(klasor)
    .filter((ad) => ad.endsWith(".sql"))
    .sort();

  const hatali = dosyalar.find((ad) => !AD_KALIBI.test(ad));
  if (hatali) throw new Error(`Migration adı 001_konu.sql biçiminde olmalı: ${hatali}`);

  const yeni = dosyalar.filter((ad) => !uygulanmis.has(ad));
  for (const dosya of yeni) {
    // Her dosya tek işlemdir: içindeki bir komut hata verirse o dosyadan hiçbir iz kalmaz.
    db.transaction(() => {
      db.exec(readFileSync(join(klasor, dosya), "utf8"));
      db.prepare("INSERT INTO sema_gecmisi (dosya) VALUES (?)").run(dosya);
    })();
  }
  return yeni;
}

/** Örnek veriyi yükler. Dosya henüz yoksa false döndürür. */
export function seedYukle(db: VeriTabani, dosya = SEED_DOSYASI): boolean {
  if (!existsSync(dosya)) return false;
  db.transaction(() => db.exec(readFileSync(dosya, "utf8")))();
  return true;
}
