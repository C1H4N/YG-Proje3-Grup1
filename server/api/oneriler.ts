import { Router } from "express";
import type { VeriTabani } from "../db/baglanti.js";
import { KARARLAR, kararKaydet, oneriGecmisi, type Karar } from "../oneri/gecmis.js";
import { demoKullaniciDenetimi } from "./demo-kullanici.js";

const EN_UZUN_NOT = 500;

export function oneriRotasi(db: VeriTabani): Router {
  const rota = Router();

  // Öğrenci ve danışman görünümü aynı salt okunur geçmişi kullanır (FR-10).
  rota.get("/ogrenciler/:id/oneriler", demoKullaniciDenetimi, (istek, yanit) => {
    const gecmis = oneriGecmisi(db, Number(istek.params.id));
    if (!gecmis) {
      yanit.status(404).json({ hata: "Öğrenci bulunamadı." });
      return;
    }
    yanit.json(gecmis);
  });

  rota.put("/ogrenciler/:id/oneriler/:oneri_id/karar", demoKullaniciDenetimi, (istek, yanit) => {
    const { karar, kullanici_notu = null, ...taninmayan } = istek.body ?? {};
    if (!kararMi(karar) || !notMu(kullanici_notu) || Object.keys(taninmayan).length > 0) {
      yanit.status(400).json({
        hata: `Karar ${KARARLAR.join(", ")} değerlerinden biri olmalı; not en fazla ${EN_UZUN_NOT} karakter olabilir.`,
      });
      return;
    }
    const sonuc = kararKaydet(
      db,
      Number(istek.params.oneri_id),
      Number(istek.params.id),
      karar,
      kullanici_notu?.trim() || null,
    );
    switch (sonuc) {
      case "bulunamadi":
        yanit.status(404).json({ hata: "Bu öğrenciye ait öneri bulunamadı." });
        return;
      case "zaten_verilmis":
        yanit.status(409).json({ hata: "Bu öneri için karar daha önce verilmiş." });
        return;
      case "kural_ihlali":
        yanit.status(409).json({ hata: "Kural ihlali olan öneri doğrudan kabul edilemez. Düzenleyin ya da reddedin." });
        return;
      case "kaydedildi":
        yanit.json({ oneri_id: Number(istek.params.oneri_id), kullanici_karari: karar });
    }
  });

  return rota;
}

function kararMi(deger: unknown): deger is Karar {
  return KARARLAR.includes(deger as Karar);
}

function notMu(deger: unknown): deger is string | null {
  return deger === null || (typeof deger === "string" && deger.length <= EN_UZUN_NOT);
}
