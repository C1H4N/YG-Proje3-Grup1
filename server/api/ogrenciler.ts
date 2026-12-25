import { Router } from "express";
import type { VeriTabani } from "../db/baglanti.js";
import { demoKullaniciDenetimi } from "./demo-kullanici.js";
import { bulunamadi, govdeOku, kimlikOku, metin, tamSayi } from "./istek.js";

const SEKIL = {
  takma_ad: metin("Takma ad", 40),
  seviye: tamSayi("Sınıf", 1, 4),
  hedef: metin("Hedef", 300),
};

const OGRENCI_SORGUSU = "SELECT id, ogrenci_kodu, takma_ad, seviye, hedef FROM ogrenci";

/** Öğrenci profili (FR-01). Liste ve yeni demo öğrenci, kullanıcı seçilmeden de açıktır. */
export function ogrenciRotasi(db: VeriTabani): Router {
  const rota = Router();
  const oku = (id: number | bigint) => db.prepare(`${OGRENCI_SORGUSU} WHERE id = ?`).get(id);

  rota.get("/ogrenciler", (_istek, yanit) => {
    yanit.json(db.prepare(`${OGRENCI_SORGUSU} ORDER BY id`).all());
  });

  rota.post("/ogrenciler", (istek, yanit) => {
    const yeni = govdeOku(istek.body, SEKIL);
    const ogrenci = db.transaction(() => {
      const { lastInsertRowid } = db
        .prepare("INSERT INTO ogrenci (ogrenci_kodu, takma_ad, seviye, hedef) VALUES (?, ?, ?, ?)")
        .run(siradakiKod(db), yeni.takma_ad, yeni.seviye, yeni.hedef);
      return oku(lastInsertRowid);
    })();
    yanit.status(201).json(ogrenci);
  });

  rota.get("/ogrenciler/:id", demoKullaniciDenetimi, (istek, yanit) => {
    const ogrenci = oku(kimlikOku(istek.params.id, "Öğrenci"));
    if (!ogrenci) throw bulunamadi("Öğrenci");
    yanit.json(ogrenci);
  });

  rota.put("/ogrenciler/:id", demoKullaniciDenetimi, (istek, yanit) => {
    const id = kimlikOku(istek.params.id, "Öğrenci");
    const { takma_ad, seviye, hedef } = govdeOku(istek.body, SEKIL);
    const { changes } = db
      .prepare("UPDATE ogrenci SET takma_ad = ?, seviye = ?, hedef = ? WHERE id = ?")
      .run(takma_ad, seviye, hedef, id);
    if (changes === 0) throw bulunamadi("Öğrenci");
    yanit.json(oku(id));
  });

  // Ders kayıtları, planlar ve öneriler ON DELETE CASCADE ile birlikte silinir.
  rota.delete("/ogrenciler/:id", demoKullaniciDenetimi, (istek, yanit) => {
    const { changes } = db.prepare("DELETE FROM ogrenci WHERE id = ?").run(kimlikOku(istek.params.id, "Öğrenci"));
    if (changes === 0) throw bulunamadi("Öğrenci");
    yanit.status(204).end();
  });

  return rota;
}

/** STD-01, STD-02 … dizisindeki sıradaki kod */
function siradakiKod(db: VeriTabani): string {
  const enBuyuk = db
    .prepare("SELECT max(CAST(substr(ogrenci_kodu, 5) AS INTEGER)) FROM ogrenci WHERE ogrenci_kodu GLOB 'STD-[0-9]*'")
    .pluck()
    .get() as number | null;
  return `STD-${String((enBuyuk ?? 0) + 1).padStart(2, "0")}`;
}
