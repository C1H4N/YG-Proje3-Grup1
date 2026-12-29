import type { VeriTabani } from "../db/baglanti.js";
import { MAKSIMUM_DONEM_AKTS, MIN_ONERILEN_DONEM_AKTS } from "../kurallar/dogrulayici.js";
import { planiDenetle } from "../kurallar/plan-denetimi.js";

/** Dersin bu öğrenci için durumu. AI bunu kendisi çıkarmaz; kural doğrulayıcı hesaplar. */
export type DersDurumu = "alinabilir" | "on_kosulu_eksik" | "tamamlandi" | "planda" | "plandaki_dersle_cakisiyor";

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
    durum: DersDurumu;
    /** Saati bu dersle çakışan, alınabilir dersler. İkisi birlikte önerilmemelidir. */
    birlikte_alinamaz: string[];
  }[];
  plan_kisitlari: {
    maksimum_akts: number;
    min_onerilen_akts: number;
    mevcut_secili_ders_kodlari: string[];
    /** Plandaki derslerin AKTS toplamı ve üst sınıra kalan AKTS */
    plandaki_akts: number;
    kalan_akts: number;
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

  // Durumlar aynı kural doğrulayıcıyla hesaplanır; böylece AI'nın gördüğü bilgi ile denetim çelişmez.
  const bulgular = (kodlar: string[]) => {
    const sonuc = planiDenetle(db, ogrenciId, donemId, kodlar)!;
    return { akts: sonuc.toplam_akts, kurallar: new Set([...sonuc.hatalar, ...sonuc.uyarilar].map((b) => b.kural_id)) };
  };
  const durumBul = (kod: string): DersDurumu => {
    if (secili.includes(kod)) return "planda";
    const { kurallar } = bulgular([kod]);
    if (kurallar.has("KR-05")) return "tamamlandi";
    if (kurallar.has("KR-02")) return "on_kosulu_eksik";
    return secili.some((planli) => bulgular([planli, kod]).kurallar.has("KR-06")) ? "plandaki_dersle_cakisiyor" : "alinabilir";
  };
  const durumlar = new Map(katalog.map(({ kod }) => [kod, durumBul(kod)]));
  const alinabilirler = katalog.map(({ kod }) => kod).filter((kod) => durumlar.get(kod) === "alinabilir");
  const plandakiAkts = bulgular(secili).akts;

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
      durum: durumlar.get(ders.kod)!,
      birlikte_alinamaz:
        durumlar.get(ders.kod) === "alinabilir"
          ? alinabilirler.filter((kod) => kod !== ders.kod && bulgular([ders.kod, kod]).kurallar.has("KR-06"))
          : [],
    })),
    plan_kisitlari: {
      maksimum_akts: MAKSIMUM_DONEM_AKTS,
      min_onerilen_akts: MIN_ONERILEN_DONEM_AKTS,
      mevcut_secili_ders_kodlari: secili,
      plandaki_akts: plandakiAkts,
      kalan_akts: Math.max(0, MAKSIMUM_DONEM_AKTS - plandakiAkts),
      dil: "tr",
    },
  };
}
