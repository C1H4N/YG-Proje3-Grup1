import { ayarlar } from "./ayarlar.js";
import { baglan } from "./db/baglanti.js";
import { migrasyonlariUygula } from "./db/migrasyon.js";
import { uygulamaOlustur } from "./uygulama.js";

const db = baglan(ayarlar.veriTabaniYolu);
migrasyonlariUygula(db);

uygulamaOlustur(db).listen(ayarlar.port, "127.0.0.1", (hata) => {
  if (hata) throw hata;
  console.log(`Sunucu hazır: http://127.0.0.1:${ayarlar.port}`);
});
