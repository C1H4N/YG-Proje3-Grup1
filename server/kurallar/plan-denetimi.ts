import type { VeriTabani } from "../db/baglanti.js";
import {
  planiDogrula,
  type DersKaydi,
  type DogrulamaGirdisi,
  type DogrulamaSonucu,
  type KatalogDersi,
} from "./dogrulayici.js";

/**
 * Seçilen dersleri öğrencinin veri tabanındaki geçmişine ve ders kataloğuna göre denetler.
 * Öğrenci ya da dönem yoksa null döndürür.
 */
export function planiDenetle(
  db: VeriTabani,
  ogrenciId: number,
  donemId: number,
  dersKodlari: string[],
): DogrulamaSonucu | null {
  const ogrenci = db.prepare("SELECT id FROM ogrenci WHERE id = ?").get(ogrenciId);
  const donem = db.prepare("SELECT kod, tip FROM donem WHERE id = ?").get(donemId) as
    | DogrulamaGirdisi["donem"]
    | undefined;
  if (!ogrenci || !donem) return null;

  const gecmis = db
    .prepare(
      `SELECT d.kod AS ders_kodu, k.durum, k.sonuc
       FROM ders_kaydi k JOIN ders d ON d.id = k.ders_id
       WHERE k.ogrenci_id = ?`,
    )
    .all(ogrenciId) as DersKaydi[];

  return planiDogrula({ donem, katalog: kataloguOku(db), gecmis, secilen_ders_kodlari: dersKodlari });
}

interface DersSatiri {
  id: number;
  kod: string;
  akts: number;
  donem_tipi: KatalogDersi["donem_tipi"];
  gun: string | null;
  baslangic: string | null;
  bitis: string | null;
}

function kataloguOku(db: VeriTabani): KatalogDersi[] {
  const onkosullar = new Map<number, string[]>();
  const satirlar = db
    .prepare(
      `SELECT o.ders_id, d.kod
       FROM ders_onkosul o JOIN ders d ON d.id = o.onkosul_ders_id
       ORDER BY o.ders_id, d.kod`,
    )
    .all() as { ders_id: number; kod: string }[];
  for (const { ders_id, kod } of satirlar) {
    onkosullar.set(ders_id, [...(onkosullar.get(ders_id) ?? []), kod]);
  }

  const dersler = db
    .prepare("SELECT id, kod, akts, donem_tipi, gun, baslangic, bitis FROM ders")
    .all() as DersSatiri[];
  return dersler.map(({ id, kod, akts, donem_tipi, gun, baslangic, bitis }) => ({
    kod,
    akts,
    donem_tipi,
    onkosul_kodlari: onkosullar.get(id) ?? [],
    zaman: gun && baslangic && bitis ? { gun, baslangic, bitis } : null,
  }));
}
