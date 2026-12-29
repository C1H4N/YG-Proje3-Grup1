import express, { type ErrorRequestHandler, type Express } from "express";
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { AiSaglayici } from "./ai/gemini.js";
import { dersKaydiRotasi } from "./api/ders-kayitlari.js";
import { dersRotasi } from "./api/dersler.js";
import { donemRotasi } from "./api/donemler.js";
import { ApiHatasi } from "./api/istek.js";
import { ogrenciRotasi } from "./api/ogrenciler.js";
import { oneriIstemeRotasi } from "./api/oneri-iste.js";
import { oneriRotasi } from "./api/oneriler.js";
import { planRotasi } from "./api/planlar.js";
import { saglikRotasi } from "./api/saglik.js";
import type { VeriTabani } from "./db/baglanti.js";

const WEB_CIKTISI = join(import.meta.dirname, "..", "dist");

// Ayrıntı yalnızca sunucu günlüğüne yazılır; istemciye yığın izi ya da iç bilgi gitmez.
const hataYakala: ErrorRequestHandler = (hata, _istek, yanit, sonraki) => {
  if (yanit.headersSent) return sonraki(hata);
  if (hata instanceof ApiHatasi) {
    yanit.status(hata.status).json({ hata: hata.message, alanlar: hata.alanlar });
    return;
  }
  const kod = typeof hata?.status === "number" ? hata.status : 500;
  if (kod >= 500) console.error(hata);
  yanit.status(kod).json({ hata: kod >= 500 ? "Beklenmeyen bir hata oluştu." : "İstek geçersiz." });
};

/** `ai` verilmezse öneri isteme kapalıdır; böylece testler gerçek servise hiç istek göndermez. */
export function uygulamaOlustur(db: VeriTabani, ai: AiSaglayici | null = null): Express {
  const uygulama = express();
  uygulama.disable("x-powered-by");
  uygulama.use(express.json());

  uygulama.use("/api", saglikRotasi(db));
  uygulama.use("/api", ogrenciRotasi(db));
  uygulama.use("/api", dersRotasi(db));
  uygulama.use("/api", donemRotasi(db));
  uygulama.use("/api", dersKaydiRotasi(db));
  uygulama.use("/api", planRotasi(db));
  uygulama.use("/api", oneriRotasi(db));
  uygulama.use("/api", oneriIstemeRotasi(db, ai));
  uygulama.use("/api", (_istek, yanit) => {
    yanit.status(404).json({ hata: "Uç bulunamadı." });
  });

  // `npm run build` sonrasında ekranları da aynı sunucu yayınlar.
  if (existsSync(WEB_CIKTISI)) {
    uygulama.use(express.static(WEB_CIKTISI));
    uygulama.get("/{*yol}", (_istek, yanit) => yanit.sendFile(join(WEB_CIKTISI, "index.html")));
  }

  uygulama.use(hataYakala);
  return uygulama;
}
