import express, { type ErrorRequestHandler, type Express } from "express";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { oneriRotasi } from "./api/oneriler.js";
import { saglikRotasi } from "./api/saglik.js";
import type { VeriTabani } from "./db/baglanti.js";

const WEB_CIKTISI = join(import.meta.dirname, "..", "dist");

// Ayrıntı yalnızca sunucu günlüğüne yazılır; istemciye yığın izi ya da iç bilgi gitmez.
const hataYakala: ErrorRequestHandler = (hata, _istek, yanit, sonraki) => {
  if (yanit.headersSent) return sonraki(hata);
  const kod = typeof hata?.status === "number" ? hata.status : 500;
  if (kod >= 500) console.error(hata);
  yanit.status(kod).json({ hata: kod >= 500 ? "Beklenmeyen bir hata oluştu." : "İstek geçersiz." });
};

export function uygulamaOlustur(db: VeriTabani): Express {
  const uygulama = express();
  uygulama.disable("x-powered-by");
  uygulama.use(express.json());

  uygulama.use("/api", saglikRotasi(db));
  uygulama.use("/api", oneriRotasi(db));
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
