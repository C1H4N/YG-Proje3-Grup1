import { Router } from "express";
import type { VeriTabani } from "../db/baglanti.js";
import { ApiHatasi, bulunamadi, govdeOku, kimlikOku, kisitliYaz, metin, secenek, tamSayi } from "./istek.js";

const SEKIL = {
  yil: tamSayi("Yıl", 2000, 2100),
  tip: secenek("Dönem tipi", ["GUZ", "BAHAR"]),
  ad: metin("Dönem adı", 50),
  durum: secenek("Durum", ["gecmis", "aktif", "gelecek"]),
};
const DONEM_SORGUSU = "SELECT id, kod, yil, tip, ad, durum FROM donem";

/** Dönemler (FR-02) */
export function donemRotasi(db: VeriTabani): Router {
  const rota = Router();
  const oku = (id: number | bigint) => db.prepare(`${DONEM_SORGUSU} WHERE id = ?`).get(id);

  // Aynı yılda BAHAR, GUZ'den önce gelir; alfabetik sıra bunu sağlar.
  rota.get("/donemler", (_istek, yanit) => {
    yanit.json(db.prepare(`${DONEM_SORGUSU} ORDER BY yil, tip`).all());
  });

  rota.post("/donemler", (istek, yanit) => {
    const donem = donemOku(istek.body);
    const { lastInsertRowid } = donemYaz(db, donem, null, () =>
      db.prepare("INSERT INTO donem (kod, yil, tip, ad, durum) VALUES (@kod, @yil, @tip, @ad, @durum)").run(donem),
    );
    yanit.status(201).json(oku(lastInsertRowid));
  });

  rota.get("/donemler/:id", (istek, yanit) => {
    const donem = oku(kimlikOku(istek.params.id, "Dönem"));
    if (!donem) throw bulunamadi("Dönem");
    yanit.json(donem);
  });

  rota.put("/donemler/:id", (istek, yanit) => {
    const id = kimlikOku(istek.params.id, "Dönem");
    const donem = donemOku(istek.body);
    const { changes } = donemYaz(db, donem, id, () =>
      db
        .prepare("UPDATE donem SET kod = @kod, yil = @yil, tip = @tip, ad = @ad, durum = @durum WHERE id = @id")
        .run({ ...donem, id }),
    );
    if (changes === 0) throw bulunamadi("Dönem");
    yanit.json(oku(id));
  });

  rota.delete("/donemler/:id", (istek, yanit) => {
    const id = kimlikOku(istek.params.id, "Dönem");
    const { changes } = kisitliYaz(() => db.prepare("DELETE FROM donem WHERE id = ?").run(id), {
      kullanimda: "Bu dönem bir ders kaydında, planda ya da öneride kullanıldığı için silinemez.",
    });
    if (changes === 0) throw bulunamadi("Dönem");
    yanit.status(204).end();
  });

  return rota;
}

function donemOku(govde: unknown) {
  const donem = govdeOku(govde, SEKIL);
  return { ...donem, kod: `${donem.yil}-${donem.tip}` };
}

/** İkinci aktif dönemi ve aynı dönemin ikinci kez eklenmesini anlaşılır mesajla reddeder. */
function donemYaz<T>(db: VeriTabani, donem: ReturnType<typeof donemOku>, id: number | null, yaz: () => T): T {
  return db.transaction(() => {
    if (id !== null && !db.prepare("SELECT 1 FROM donem WHERE id = ?").get(id)) throw bulunamadi("Dönem");
    const aktif = db.prepare("SELECT ad FROM donem WHERE durum = 'aktif' AND id IS NOT ?").pluck().get(id);
    if (donem.durum === "aktif" && aktif) {
      throw new ApiHatasi(409, `Aynı anda tek dönem aktif olabilir. Şu an aktif olan: ${aktif}.`);
    }
    return kisitliYaz(yaz, { benzersiz: `${donem.kod} dönemi zaten var.` });
  })();
}
