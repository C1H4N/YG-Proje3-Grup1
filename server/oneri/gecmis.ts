import type { VeriTabani } from "../db/baglanti.js";
import type { DogrulamaSonucu } from "../kurallar/dogrulayici.js";
import { planiDenetle } from "../kurallar/plan-denetimi.js";

export const KARARLAR = ["kabul_edildi", "reddedildi", "duzenlendi"] as const;
export type Karar = (typeof KARARLAR)[number];

export interface OnerilenDers {
  kod: string;
  gerekce: string;
  hedef_baglantisi: string;
  oncelik: "yuksek" | "orta" | "dusuk";
}

/** Şema doğrulamasından geçmiş AI çıktısının saklanan alanları (docs/p3-11-ai-tasarimi.md, 3. bölüm). */
export interface SaklanacakOneri {
  ozet: string;
  onerilen_dersler: OnerilenDers[];
  genel_gerekce: string;
  dayandigi_bilgiler: Record<string, unknown>;
  belirsizlik_ve_uyarilar: string[];
}

export interface YeniOneri {
  ogrenci_id: number;
  donem_id: number;
  model_adi: string;
  model_surumu: string;
  ai_cikti: SaklanacakOneri;
}

export interface GecmisOneri extends Omit<SaklanacakOneri, "onerilen_dersler"> {
  oneri_id: number;
  donem_kodu: string;
  donem_adi: string;
  /** Katalog dışı derste ad null'dır. */
  onerilen_dersler: (OnerilenDers & { ad: string | null })[];
  model_adi: string;
  model_surumu: string;
  dogrulama_sonucu: DogrulamaSonucu;
  kullanici_karari: Karar | "beklemede";
  kullanici_notu: string | null;
  olusturulma_zamani: string;
  karar_zamani: string | null;
}

/**
 * AI önerisini kural doğrulayıcıdan geçirip kaydeder. Denetim burada yapıldığı için
 * denetlenmemiş öneri saklanamaz (NFR-04). AI servisi (#14) bu işlevi çağırır.
 * Kabul edilen dersler plana eklendiği için öneri, kayıtlı plandaki derslerle birlikte denetlenir (FR-07.5, #48).
 */
export function oneriKaydet(
  db: VeriTabani,
  oneri: YeniOneri,
): { oneri_id: number; dogrulama_sonucu: DogrulamaSonucu } {
  const { ai_cikti: cikti } = oneri;
  if (cikti.onerilen_dersler.length === 0) throw new Error("Öneride en az bir ders bulunmalı (AC-04).");

  return db.transaction(() => {
    const kodlar = cikti.onerilen_dersler.map((ders) => ders.kod);
    const plandakiler = db
      .prepare(
        `SELECT d.kod FROM donem_plani p JOIN donem_plani_detay pd ON pd.plan_id = p.id JOIN ders d ON d.id = pd.ders_id
         WHERE p.ogrenci_id = ? AND p.donem_id = ? ORDER BY d.kod`,
      )
      .pluck()
      .all(oneri.ogrenci_id, oneri.donem_id) as string[];
    // Zaten planda olan ders ikinci kez eklenmeyeceği için tekrar sayılmaz.
    const birlikte = [...plandakiler, ...kodlar.filter((kod) => !plandakiler.includes(kod))];
    const dogrulama = planiDenetle(db, oneri.ogrenci_id, oneri.donem_id, birlikte);
    if (!dogrulama) throw new Error("Öğrenci ya da dönem bulunamadı.");

    const oneriId = db
      .prepare(
        `INSERT INTO ai_oneri (ogrenci_id, donem_id, ozet, genel_gerekce, dayandigi_bilgiler_json,
           belirsizlik_uyari_json, model_adi, model_surumu, dogrulama_gecerli, dogrulama_sonucu_json)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`,
      )
      .pluck()
      .get(
        oneri.ogrenci_id,
        oneri.donem_id,
        cikti.ozet,
        cikti.genel_gerekce,
        JSON.stringify(cikti.dayandigi_bilgiler),
        JSON.stringify(cikti.belirsizlik_ve_uyarilar),
        oneri.model_adi,
        oneri.model_surumu,
        dogrulama.gecerli ? 1 : 0,
        JSON.stringify(dogrulama),
      ) as number;

    const dersBul = db.prepare("SELECT id FROM ders WHERE kod = ?").pluck();
    const dersEkle = db.prepare(
      `INSERT INTO ai_oneri_ders (oneri_id, sira, ders_id, katalog_disi_kod, gerekce, hedef_baglantisi, oncelik)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );
    cikti.onerilen_dersler.forEach((ders, sira) => {
      const dersId = (dersBul.get(ders.kod) as number | undefined) ?? null;
      const katalogDisiKod = dersId === null ? ders.kod : null;
      dersEkle.run(oneriId, sira + 1, dersId, katalogDisiKod, ders.gerekce, ders.hedef_baglantisi, ders.oncelik);
    });
    return { oneri_id: oneriId, dogrulama_sonucu: dogrulama };
  })();
}

interface OneriSatiri
  extends Omit<GecmisOneri, "onerilen_dersler" | "dayandigi_bilgiler" | "belirsizlik_ve_uyarilar" | "dogrulama_sonucu"> {
  dayandigi_bilgiler_json: string;
  belirsizlik_uyari_json: string;
  dogrulama_sonucu_json: string;
}

/** Öğrencinin önerilerini yeniden eskiye sıralar. Öğrenci yoksa null döndürür. */
export function oneriGecmisi(db: VeriTabani, ogrenciId: number): GecmisOneri[] | null {
  if (!db.prepare("SELECT id FROM ogrenci WHERE id = ?").get(ogrenciId)) return null;

  const satirlar = db
    .prepare(
      `SELECT o.id AS oneri_id, d.kod AS donem_kodu, d.ad AS donem_adi, o.ozet, o.genel_gerekce, o.dayandigi_bilgiler_json,
              o.belirsizlik_uyari_json, o.model_adi, o.model_surumu, o.dogrulama_sonucu_json,
              o.kullanici_karari, o.kullanici_notu, o.olusturulma_zamani, o.karar_zamani
       FROM ai_oneri o JOIN donem d ON d.id = o.donem_id
       WHERE o.ogrenci_id = ?
       ORDER BY o.olusturulma_zamani DESC, o.id DESC`,
    )
    .all(ogrenciId) as OneriSatiri[];

  const dersler = db.prepare(
    `SELECT coalesce(d.kod, od.katalog_disi_kod) AS kod, d.ad, od.gerekce, od.hedef_baglantisi, od.oncelik
     FROM ai_oneri_ders od LEFT JOIN ders d ON d.id = od.ders_id
     WHERE od.oneri_id = ?
     ORDER BY od.sira`,
  );

  return satirlar.map(({ dayandigi_bilgiler_json, belirsizlik_uyari_json, dogrulama_sonucu_json, ...satir }) => ({
    ...satir,
    onerilen_dersler: dersler.all(satir.oneri_id) as GecmisOneri["onerilen_dersler"],
    dayandigi_bilgiler: JSON.parse(dayandigi_bilgiler_json),
    belirsizlik_ve_uyarilar: JSON.parse(belirsizlik_uyari_json),
    dogrulama_sonucu: JSON.parse(dogrulama_sonucu_json),
  }));
}

export type KararSonucu = "kaydedildi" | "bulunamadi" | "zaten_verilmis" | "kural_ihlali";

/**
 * Öğrencinin kararını yazar; planı değiştirmez. Karar bir kez verilir. Başka öğrencinin önerisi
 * "bulunamadi" sayılır (KK-03). Kural ihlali olan öneri düzenlenebilir ama doğrudan kabul edilemez.
 */
export function kararKaydet(
  db: VeriTabani,
  oneriId: number,
  ogrenciId: number,
  karar: Karar,
  not: string | null,
): KararSonucu {
  const oneri = db
    .prepare("SELECT kullanici_karari, dogrulama_gecerli FROM ai_oneri WHERE id = ? AND ogrenci_id = ?")
    .get(oneriId, ogrenciId) as { kullanici_karari: string; dogrulama_gecerli: number } | undefined;
  if (!oneri) return "bulunamadi";
  if (oneri.kullanici_karari !== "beklemede") return "zaten_verilmis";
  if (karar === "kabul_edildi" && !oneri.dogrulama_gecerli) return "kural_ihlali";

  db.prepare(
    "UPDATE ai_oneri SET kullanici_karari = ?, kullanici_notu = ?, karar_zamani = datetime('now') WHERE id = ?",
  ).run(karar, not, oneriId);
  return "kaydedildi";
}
