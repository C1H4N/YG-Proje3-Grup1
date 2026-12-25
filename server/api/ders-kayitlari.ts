import { Router } from "express";
import type { VeriTabani } from "../db/baglanti.js";
import { demoKullaniciDenetimi } from "./demo-kullanici.js";
import {
  alanHatasi,
  bosOlabilir,
  bulunamadi,
  govdeOku,
  kimlikOku,
  kisitliYaz,
  metin,
  secenek,
  tamSayi,
} from "./istek.js";

const NOTLAR = {
  tamamlandi: ["AA", "BA", "BB", "CB", "CC", "DC", "DD"],
  basarisiz: ["FD", "FF", "DZ"],
  devam_ediyor: [],
} as const;

const DURUM_SEKLI = {
  durum: secenek("Durum", ["tamamlandi", "basarisiz", "devam_ediyor"]),
  sonuc: bosOlabilir(metin("Not", 2)),
};
const YENI_KAYIT_SEKLI = {
  ders_kodu: metin("Ders", 20),
  donem_id: tamSayi("Dönem", 1, Number.MAX_SAFE_INTEGER),
  ...DURUM_SEKLI,
};

const KAYIT_SORGUSU = `
  SELECT k.id, d.kod AS ders_kodu, d.ad AS ders_adi, d.akts, k.donem_id, n.kod AS donem_kodu, k.durum, k.sonuc
  FROM ders_kaydi k JOIN ders d ON d.id = k.ders_id JOIN donem n ON n.id = k.donem_id
  WHERE k.ogrenci_id = ?`;

/** Ders geçmişi (FR-03). Planlanan dersler burada değil, dönem planındadır. */
export function dersKaydiRotasi(db: VeriTabani): Router {
  const rota = Router();
  const adres = "/ogrenciler/:id/ders-kayitlari";
  const oku = (ogrenciId: number, id: number | bigint) => db.prepare(`${KAYIT_SORGUSU} AND k.id = ?`).get(ogrenciId, id);

  rota.get(adres, demoKullaniciDenetimi, (istek, yanit) => {
    const ogrenciId = ogrenciBul(db, istek.params.id);
    yanit.json(db.prepare(`${KAYIT_SORGUSU} ORDER BY n.yil, n.tip, d.kod`).all(ogrenciId));
  });

  rota.post(adres, demoKullaniciDenetimi, (istek, yanit) => {
    const ogrenciId = ogrenciBul(db, istek.params.id);
    const kayit = govdeOku(istek.body, YENI_KAYIT_SEKLI);
    notuDenetle(kayit);
    const dersId = db.prepare("SELECT id FROM ders WHERE kod = ?").pluck().get(kayit.ders_kodu);
    const donem = db.prepare("SELECT ad FROM donem WHERE id = ?").pluck().get(kayit.donem_id);
    if (dersId === undefined || donem === undefined) {
      throw alanHatasi({
        ...(dersId === undefined && { ders_kodu: `${kayit.ders_kodu} katalogda bulunamadı.` }),
        ...(donem === undefined && { donem_id: "Dönem bulunamadı." }),
      });
    }
    const { lastInsertRowid } = kisitliYaz(
      () =>
        db
          .prepare("INSERT INTO ders_kaydi (ogrenci_id, ders_id, donem_id, durum, sonuc) VALUES (?, ?, ?, ?, ?)")
          .run(ogrenciId, dersId, kayit.donem_id, kayit.durum, kayit.sonuc),
      { benzersiz: `${kayit.ders_kodu} için ${donem} döneminde zaten bir kayıt var.` },
    );
    yanit.status(201).json(oku(ogrenciId, lastInsertRowid));
  });

  rota.put(`${adres}/:kayit_id`, demoKullaniciDenetimi, (istek, yanit) => {
    const ogrenciId = ogrenciBul(db, istek.params.id);
    const kayitId = kimlikOku(istek.params.kayit_id, "Ders kaydı");
    const kayit = govdeOku(istek.body, DURUM_SEKLI);
    notuDenetle(kayit);
    const { changes } = db
      .prepare("UPDATE ders_kaydi SET durum = ?, sonuc = ? WHERE id = ? AND ogrenci_id = ?")
      .run(kayit.durum, kayit.sonuc, kayitId, ogrenciId);
    if (changes === 0) throw bulunamadi("Ders kaydı");
    yanit.json(oku(ogrenciId, kayitId));
  });

  rota.delete(`${adres}/:kayit_id`, demoKullaniciDenetimi, (istek, yanit) => {
    const ogrenciId = ogrenciBul(db, istek.params.id);
    const { changes } = db
      .prepare("DELETE FROM ders_kaydi WHERE id = ? AND ogrenci_id = ?")
      .run(kimlikOku(istek.params.kayit_id, "Ders kaydı"), ogrenciId);
    if (changes === 0) throw bulunamadi("Ders kaydı");
    yanit.status(204).end();
  });

  return rota;
}

export function ogrenciBul(db: VeriTabani, deger: unknown): number {
  const id = kimlikOku(deger, "Öğrenci");
  if (!db.prepare("SELECT 1 FROM ogrenci WHERE id = ?").get(id)) throw bulunamadi("Öğrenci");
  return id;
}

function notuDenetle({ durum, sonuc }: { durum: keyof typeof NOTLAR; sonuc: string | null }): void {
  const izinli: readonly string[] = NOTLAR[durum];
  if (izinli.length === 0 && sonuc !== null) throw alanHatasi({ sonuc: "Devam eden derste not boş olmalı." });
  if (izinli.length > 0 && !izinli.includes(sonuc ?? "")) {
    throw alanHatasi({ sonuc: `Bu durum için not şunlardan biri olmalı: ${izinli.join(", ")}.` });
  }
}
