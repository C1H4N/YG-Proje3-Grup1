import type { VeriTabani } from "../db/baglanti.js";
import { MAKSIMUM_DONEM_AKTS, MIN_ONERILEN_DONEM_AKTS } from "../kurallar/dogrulayici.js";

/** AI'ya gönderilen bütün alanlar. Yeni alan eklemek için önce docs/p3-11-ai-tasarimi.md değişmelidir. */
export interface AiGirdisi {
  hedef: string;
  seviye: string;
  hedef_donem: { kod: string; tip: string };
  tamamlanan_dersler: { kod: string; ad: string }[];
  basarisiz_ders_kodlari: string[];
  izinli_ders_katalogu: {
    kod: string;
    ad: string;
    akts: number;
    onkosul_kodlari: string[];
    zaman_slotu: string | null;
    etiketler: string[];
  }[];
  plan_kisitlari: {
    maksimum_akts: number;
    min_onerilen_akts: number;
    mevcut_secili_ders_kodlari: string[];
    dil: "tr";
  };
}

/**
 * Asgari girdiyi veri tabanından kurar (NFR-03). Takma ad, öğrenci kodu, notlar ve iç kimlikler alınmaz.
 * Öğrenci ya da dönem yoksa null döndürür.
 */
export function aiGirdisiOlustur(db: VeriTabani, ogrenciId: number, donemId: number): AiGirdisi | null {
  const ogrenci = db.prepare("SELECT hedef, seviye FROM ogrenci WHERE id = ?").get(ogrenciId) as
    | { hedef: string; seviye: number }
    | undefined;
  const donem = db.prepare("SELECT kod, tip FROM donem WHERE id = ?").get(donemId) as
    | AiGirdisi["hedef_donem"]
    | undefined;
  if (!ogrenci || !donem) return null;

  const tamamlanan = db
    .prepare(
      `SELECT DISTINCT d.kod, d.ad FROM ders_kaydi k JOIN ders d ON d.id = k.ders_id
       WHERE k.ogrenci_id = ? AND k.durum = 'tamamlandi' ORDER BY d.kod`,
    )
    .all(ogrenciId) as AiGirdisi["tamamlanan_dersler"];
  // Sonradan geçilen ders başarısız sayılmaz.
  const basarisiz = db
    .prepare(
      `SELECT DISTINCT d.kod FROM ders_kaydi k JOIN ders d ON d.id = k.ders_id
       WHERE k.ogrenci_id = ? AND k.durum = 'basarisiz' ORDER BY d.kod`,
    )
    .pluck()
    .all(ogrenciId) as string[];
  const secili = db
    .prepare(
      `SELECT d.kod FROM donem_plani p JOIN donem_plani_detay pd ON pd.plan_id = p.id JOIN ders d ON d.id = pd.ders_id
       WHERE p.ogrenci_id = ? AND p.donem_id = ? ORDER BY d.kod`,
    )
    .pluck()
    .all(ogrenciId, donemId) as string[];
  const katalog = db
    .prepare(
      `SELECT kod, ad, akts, kategori,
         CASE WHEN gun IS NOT NULL THEN gun || ' ' || baslangic || '-' || bitis END AS zaman_slotu,
         (SELECT json_group_array(o.kod ORDER BY o.kod)
          FROM ders_onkosul k JOIN ders o ON o.id = k.onkosul_ders_id WHERE k.ders_id = ders.id) AS onkosullar,
         (SELECT json_group_array(e.etiket ORDER BY e.etiket) FROM ders_etiket e WHERE e.ders_id = ders.id) AS etiketler
       FROM ders WHERE donem_tipi IN (?, 'IKISI') ORDER BY kod`,
    )
    .all(donem.tip) as {
    kod: string;
    ad: string;
    akts: number;
    kategori: string;
    zaman_slotu: string | null;
    onkosullar: string;
    etiketler: string;
  }[];

  return {
    hedef: ogrenci.hedef,
    seviye: `${ogrenci.seviye}. sınıf`,
    hedef_donem: donem,
    tamamlanan_dersler: tamamlanan,
    basarisiz_ders_kodlari: basarisiz.filter((kod) => !tamamlanan.some((ders) => ders.kod === kod)),
    izinli_ders_katalogu: katalog.map((ders) => ({
      kod: ders.kod,
      ad: ders.ad,
      akts: ders.akts,
      onkosul_kodlari: JSON.parse(ders.onkosullar),
      zaman_slotu: ders.zaman_slotu,
      etiketler: [ders.kategori, ...JSON.parse(ders.etiketler)],
    })),
    plan_kisitlari: {
      maksimum_akts: MAKSIMUM_DONEM_AKTS,
      min_onerilen_akts: MIN_ONERILEN_DONEM_AKTS,
      mevcut_secili_ders_kodlari: secili,
      dil: "tr",
    },
  };
}
