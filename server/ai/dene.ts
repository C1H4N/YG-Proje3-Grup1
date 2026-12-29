// Gerçek AI servisini örnek veriyle bir kez dener: npm run ai:dene -- STD-01
// Bellekteki geçici veri tabanını kullanır; yerel veriye dokunmaz. Çıktı kişisel bilgi ya da anahtar içermez.
import { ayarlar } from "../ayarlar.js";
import { baglan } from "../db/baglanti.js";
import { migrasyonlariUygula, seedYukle } from "../db/migrasyon.js";
import { geminiSaglayici } from "./gemini.js";
import { aiGirdisiOlustur } from "./girdi.js";
import { AiHatasi } from "./hata.js";
import { oneriServisi } from "./servis.js";

const ogrenciKodu = process.argv[2] ?? "STD-01";
const db = baglan(":memory:");
migrasyonlariUygula(db);
seedYukle(db);
const ogrenciId = db.prepare("SELECT id FROM ogrenci WHERE ogrenci_kodu = ?").pluck().get(ogrenciKodu) as number | undefined;
const donemId = db.prepare("SELECT id FROM donem WHERE durum = 'aktif'").pluck().get() as number;

if (ogrenciId === undefined) {
  console.error(`Örnek veride yok: ${ogrenciKodu}`);
  process.exit(1);
}
try {
  const ai = ayarlar.aiAnahtari ? geminiSaglayici(ayarlar.aiAnahtari, ayarlar.aiModeli) : null;
  const girdi = aiGirdisiOlustur(db, ogrenciId, donemId);
  const yanit = await oneriServisi(db, ai)(ogrenciId, donemId);
  console.log(JSON.stringify({ ai_girdi: girdi, yanit }, null, 2));
} catch (hata) {
  if (!(hata instanceof AiHatasi)) throw hata;
  console.error(`${hata.kod}: ${hata.message}`);
  process.exitCode = 1;
}
