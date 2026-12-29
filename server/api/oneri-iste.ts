import { Router } from "express";
import type { AiSaglayici } from "../ai/gemini.js";
import { AiHatasi, aiHataYaniti } from "../ai/hata.js";
import { oneriServisi } from "../ai/servis.js";
import type { VeriTabani } from "../db/baglanti.js";
import { demoKullaniciDenetimi } from "./demo-kullanici.js";
import { alanHatasi, govdeOku, tamSayi } from "./istek.js";
import { ogrenciBul } from "./ders-kayitlari.js";

const SEKIL = { donem_id: tamSayi("Dönem", 1, Number.MAX_SAFE_INTEGER) };

/** AI önerisi isteme (FR-06, FR-09). Geçmiş ve karar uçları `oneriler.ts` dosyasındadır. */
export function oneriIstemeRotasi(db: VeriTabani, saglayici: AiSaglayici | null): Router {
  const rota = Router();
  const oneriUret = oneriServisi(db, saglayici);

  rota.post("/ogrenciler/:id/oneriler", demoKullaniciDenetimi, async (istek, yanit) => {
    const ogrenciId = ogrenciBul(db, istek.params.id);
    const { donem_id } = govdeOku(istek.body, SEKIL);
    try {
      const oneri = await oneriUret(ogrenciId, donem_id);
      if (!oneri) throw alanHatasi({ donem_id: "Dönem bulunamadı." });
      yanit.json(oneri);
    } catch (hata) {
      if (!(hata instanceof AiHatasi)) throw hata;
      console.warn(`AI önerisi alınamadı: ${hata.kod} (${hata.message})`);
      yanit.status(hata.status).json(aiHataYaniti(hata));
    }
  });

  return rota;
}
