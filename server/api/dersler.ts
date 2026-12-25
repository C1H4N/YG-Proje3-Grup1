import { Router } from "express";
import type { VeriTabani } from "../db/baglanti.js";
import {
  alanHatasi,
  bosOlabilir,
  bulunamadi,
  govdeOku,
  kalip,
  kimlikOku,
  kisitliYaz,
  liste,
  metin,
  secenek,
  tamSayi,
  tekrarlananlar,
} from "./istek.js";

const SAAT = kalip(/^([01]\d|2[0-3]):[0-5]\d$/, "Saat 09:00 biçiminde olmalı.");
const SEKIL = {
  kod: kalip(/^[A-Z]{2,5}\d{3}$/, "Ders kodu YAZ201 gibi büyük harf ve üç rakamdan oluşmalı."),
  ad: metin("Ders adı", 100),
  akts: tamSayi("AKTS", 1, 30),
  donem_tipi: secenek("Dönem tipi", ["GUZ", "BAHAR", "IKISI"]),
  kategori: secenek("Kategori", ["cekirdek", "alan", "secmeli"]),
  gun: bosOlabilir(secenek("Gün", ["PZT", "SAL", "CAR", "PER", "CUM"])),
  baslangic: bosOlabilir(SAAT),
  bitis: bosOlabilir(SAAT),
  onkosul_kodlari: liste("Ön koşullar", 10, metin("Ön koşul kodu", 20)),
  etiketler: liste("Etiketler", 10, metin("Etiket", 30)),
};
type DersGirdisi = ReturnType<typeof dersOku>;

const DERS_SORGUSU = `
  SELECT id, kod, ad, akts, donem_tipi, kategori, gun, baslangic, bitis,
    (SELECT json_group_array(o.kod ORDER BY o.kod)
     FROM ders_onkosul k JOIN ders o ON o.id = k.onkosul_ders_id WHERE k.ders_id = ders.id) AS onkosul_kodlari,
    (SELECT json_group_array(e.etiket ORDER BY e.etiket) FROM ders_etiket e WHERE e.ders_id = ders.id) AS etiketler
  FROM ders`;

/** Ders kataloğu (FR-02) */
export function dersRotasi(db: VeriTabani): Router {
  const rota = Router();
  const dersGetir = (id: number | bigint) => {
    const satir = db.prepare(`${DERS_SORGUSU} WHERE id = ?`).get(id);
    if (!satir) throw bulunamadi("Ders");
    return satiriCevir(satir);
  };
  const benzersiz = (kod: string) => ({ benzersiz: `${kod} kodlu ders zaten var.` });

  rota.get("/dersler", (_istek, yanit) => {
    yanit.json(db.prepare(`${DERS_SORGUSU} ORDER BY kod`).all().map(satiriCevir));
  });

  rota.post("/dersler", (istek, yanit) => {
    const ders = dersOku(istek.body);
    const id = db.transaction(() => {
      const { lastInsertRowid } = kisitliYaz(
        () =>
          db
            .prepare(
              `INSERT INTO ders (kod, ad, akts, donem_tipi, kategori, gun, baslangic, bitis)
               VALUES (@kod, @ad, @akts, @donem_tipi, @kategori, @gun, @baslangic, @bitis)`,
            )
            .run(sutunlar(ders)),
        benzersiz(ders.kod),
      );
      baglantilariYaz(db, Number(lastInsertRowid), ders);
      return lastInsertRowid;
    })();
    yanit.status(201).json(dersGetir(id));
  });

  rota.get("/dersler/:id", (istek, yanit) => {
    yanit.json(dersGetir(kimlikOku(istek.params.id, "Ders")));
  });

  rota.put("/dersler/:id", (istek, yanit) => {
    const id = kimlikOku(istek.params.id, "Ders");
    const ders = dersOku(istek.body);
    db.transaction(() => {
      const { changes } = kisitliYaz(
        () =>
          db
            .prepare(
              `UPDATE ders SET kod = @kod, ad = @ad, akts = @akts, donem_tipi = @donem_tipi, kategori = @kategori,
                 gun = @gun, baslangic = @baslangic, bitis = @bitis
               WHERE id = @id`,
            )
            .run({ ...sutunlar(ders), id }),
        benzersiz(ders.kod),
      );
      if (changes === 0) throw bulunamadi("Ders");
      baglantilariYaz(db, id, ders);
    })();
    yanit.json(dersGetir(id));
  });

  rota.delete("/dersler/:id", (istek, yanit) => {
    const id = kimlikOku(istek.params.id, "Ders");
    const { changes } = kisitliYaz(() => db.prepare("DELETE FROM ders WHERE id = ?").run(id), {
      kullanimda: "Bu ders bir kayıtta, planda, öneride ya da başka bir dersin ön koşulunda kullanıldığı için silinemez.",
    });
    if (changes === 0) throw bulunamadi("Ders");
    yanit.status(204).end();
  });

  return rota;
}

function dersOku(govde: unknown) {
  const ders = govdeOku(govde, SEKIL);
  const { gun, baslangic, bitis } = ders;
  const saatler = [gun, baslangic, bitis].filter((deger) => deger !== null).length;
  if (saatler !== 0 && saatler !== 3) {
    throw alanHatasi({ gun: "Gün, başlangıç ve bitiş birlikte doldurulmalı ya da birlikte boş kalmalı." });
  }
  if (baslangic && bitis && bitis <= baslangic) throw alanHatasi({ bitis: "Bitiş saati başlangıçtan sonra olmalı." });
  for (const alan of ["onkosul_kodlari", "etiketler"] as const) {
    const tekrar = tekrarlananlar(ders[alan]);
    if (tekrar.length > 0) throw alanHatasi({ [alan]: `Birden çok kez yazılmış: ${tekrar.join(", ")}.` });
  }
  return ders;
}

function sutunlar({ kod, ad, akts, donem_tipi, kategori, gun, baslangic, bitis }: DersGirdisi) {
  return { kod, ad, akts, donem_tipi, kategori, gun, baslangic, bitis };
}

/** Ön koşul ve etiketleri verilen listeyle değiştirir. Transaction içinde çağrılır. */
function baglantilariYaz(db: VeriTabani, dersId: number, ders: DersGirdisi): void {
  const idBul = db.prepare("SELECT id FROM ders WHERE kod = ?").pluck();
  const onkosullar = ders.onkosul_kodlari.map((kod) => ({ kod, id: idBul.get(kod) as number | undefined }));
  const olmayan = onkosullar.filter(({ id }) => id === undefined).map(({ kod }) => kod);
  if (olmayan.length > 0) throw alanHatasi({ onkosul_kodlari: `Katalogda bulunamadı: ${olmayan.join(", ")}.` });

  const dongu = onkosullar.find(({ id }) => id === dersId || zincirdeVarMi(db, id!, dersId));
  if (dongu) {
    throw alanHatasi({
      onkosul_kodlari:
        dongu.id === dersId
          ? "Ders kendisinin ön koşulu olamaz."
          : `${dongu.kod} doğrudan ya da dolaylı olarak ${ders.kod} dersini gerektiriyor; ön koşullar döngü oluşturamaz.`,
    });
  }

  db.prepare("DELETE FROM ders_onkosul WHERE ders_id = ?").run(dersId);
  db.prepare("DELETE FROM ders_etiket WHERE ders_id = ?").run(dersId);
  const onkosulEkle = db.prepare("INSERT INTO ders_onkosul (ders_id, onkosul_ders_id) VALUES (?, ?)");
  for (const { id } of onkosullar) onkosulEkle.run(dersId, id);
  const etiketEkle = db.prepare("INSERT INTO ders_etiket (ders_id, etiket) VALUES (?, ?)");
  for (const etiket of ders.etiketler) etiketEkle.run(dersId, etiket);
}

/** `aranan`, `dersId` dersinin ön koşul zincirinde herhangi bir uzaklıkta var mı? */
function zincirdeVarMi(db: VeriTabani, dersId: number, aranan: number): boolean {
  return (
    db
      .prepare(
        `WITH RECURSIVE zincir (id) AS (
           SELECT onkosul_ders_id FROM ders_onkosul WHERE ders_id = ?
           UNION
           SELECT o.onkosul_ders_id FROM ders_onkosul o JOIN zincir z ON o.ders_id = z.id
         )
         SELECT 1 FROM zincir WHERE id = ?`,
      )
      .get(dersId, aranan) !== undefined
  );
}

function satiriCevir(satir: unknown) {
  const { onkosul_kodlari, etiketler, ...ders } = satir as { onkosul_kodlari: string; etiketler: string };
  return {
    ...ders,
    onkosul_kodlari: JSON.parse(onkosul_kodlari) as string[],
    etiketler: JSON.parse(etiketler) as string[],
  };
}
