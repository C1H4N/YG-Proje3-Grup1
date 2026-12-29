// AI çıktısının şeması ve denetimi: docs/p3-11-ai-tasarimi.md, 3. bölüm
import type { OnerilenDers } from "../oneri/gecmis.js";
import { AiHatasi } from "./hata.js";

export interface AiCiktisi {
  tur: "tavsiye";
  resmi_karar_mi: false;
  ozet: string;
  onerilen_dersler: OnerilenDers[];
  genel_gerekce: string;
  dayandigi_bilgiler: {
    hedef: string;
    tamamlanan_ders_kodlari: string[];
    dikkate_alinan_kisitlar: string[];
  };
  belirsizlik_ve_uyarilar: string[];
  alternatif_ogrenme_onerileri: string[];
}

const ONCELIKLER = ["yuksek", "orta", "dusuk"] as const;
const EN_COK_DERS = 10;
const EN_COK_MADDE = 20;
const EN_UZUN_METIN = 1000;

const metinListesi = { type: "array", items: { type: "string" } };

/** Modele gönderilen JSON Schema. Model buna uymayabileceği için yanıt ayrıca `ciktiyiOku` ile denetlenir. */
export const CIKTI_SEMASI = {
  type: "object",
  properties: {
    tur: { type: "string", enum: ["tavsiye"] },
    resmi_karar_mi: { type: "boolean", description: "Her zaman false" },
    ozet: { type: "string", description: "Bir ya da iki cümle" },
    onerilen_dersler: {
      type: "array",
      minItems: 1,
      maxItems: EN_COK_DERS,
      items: {
        type: "object",
        properties: {
          kod: { type: "string", description: "izinli_ders_katalogu içindeki ders kodu" },
          gerekce: { type: "string", description: "Bu dersin neden önerildiği, bir cümle" },
          hedef_baglantisi: { type: "string", description: "Dersin öğrencinin hedefiyle ilişkisi, bir cümle" },
          oncelik: { type: "string", enum: [...ONCELIKLER] },
        },
        required: ["kod", "gerekce", "hedef_baglantisi", "oncelik"],
      },
    },
    genel_gerekce: { type: "string", description: "Derslerin birlikte neden uygun olduğu, en fazla üç cümle" },
    dayandigi_bilgiler: {
      type: "object",
      properties: {
        hedef: { type: "string", description: "Girdideki hedef, değiştirilmeden" },
        tamamlanan_ders_kodlari: metinListesi,
        dikkate_alinan_kisitlar: metinListesi,
      },
      required: ["hedef", "tamamlanan_ders_kodlari", "dikkate_alinan_kisitlar"],
    },
    belirsizlik_ve_uyarilar: metinListesi,
    alternatif_ogrenme_onerileri: metinListesi,
  },
  required: [
    "tur",
    "resmi_karar_mi",
    "ozet",
    "onerilen_dersler",
    "genel_gerekce",
    "dayandigi_bilgiler",
    "belirsizlik_ve_uyarilar",
  ],
};

/** Modelin metnini okur. Bozuk, eksik ya da beklenmeyen yanıtta AI_INVALID_SCHEMA atar. */
export function ciktiyiOku(metin: string): AiCiktisi {
  let ham: unknown;
  try {
    ham = JSON.parse(metin);
  } catch {
    throw semaHatasi("yanıt JSON değil");
  }
  const cikti = nesne(ham, "yanıt");
  if (cikti.tur !== "tavsiye") throw semaHatasi("tur");
  if (cikti.resmi_karar_mi !== false) throw semaHatasi("resmi_karar_mi");
  const dayanak = nesne(cikti.dayandigi_bilgiler, "dayandigi_bilgiler");
  const dersler = dizi(cikti.onerilen_dersler, "onerilen_dersler", EN_COK_DERS);
  if (dersler.length === 0) throw semaHatasi("onerilen_dersler boş");

  // Alanlar tek tek alınır; modelin eklediği başka bir alan istemciye ya da veri tabanına geçmez.
  return {
    tur: "tavsiye",
    resmi_karar_mi: false,
    ozet: yazi(cikti.ozet, "ozet"),
    onerilen_dersler: dersler.map((oge) => {
      const ders = nesne(oge, "onerilen_dersler");
      const oncelik = ONCELIKLER.find((deger) => deger === ders.oncelik);
      if (!oncelik) throw semaHatasi("oncelik");
      return {
        kod: yazi(ders.kod, "kod", 20),
        gerekce: yazi(ders.gerekce, "gerekce"),
        hedef_baglantisi: yazi(ders.hedef_baglantisi, "hedef_baglantisi"),
        oncelik,
      };
    }),
    genel_gerekce: yazi(cikti.genel_gerekce, "genel_gerekce"),
    dayandigi_bilgiler: {
      hedef: yazi(dayanak.hedef, "dayandigi_bilgiler.hedef"),
      tamamlanan_ders_kodlari: yazilar(dayanak.tamamlanan_ders_kodlari, "tamamlanan_ders_kodlari"),
      dikkate_alinan_kisitlar: yazilar(dayanak.dikkate_alinan_kisitlar, "dikkate_alinan_kisitlar"),
    },
    belirsizlik_ve_uyarilar: yazilar(cikti.belirsizlik_ve_uyarilar, "belirsizlik_ve_uyarilar"),
    alternatif_ogrenme_onerileri: yazilar(cikti.alternatif_ogrenme_onerileri ?? [], "alternatif_ogrenme_onerileri"),
  };
}

function semaHatasi(neden: string): AiHatasi {
  return new AiHatasi("AI_INVALID_SCHEMA", `şemaya uymuyor: ${neden}`);
}

function nesne(deger: unknown, ad: string): Record<string, unknown> {
  if (typeof deger !== "object" || deger === null || Array.isArray(deger)) throw semaHatasi(ad);
  return deger as Record<string, unknown>;
}

function dizi(deger: unknown, ad: string, enCok = EN_COK_MADDE): unknown[] {
  if (!Array.isArray(deger) || deger.length > enCok) throw semaHatasi(ad);
  return deger;
}

function yazi(deger: unknown, ad: string, enUzun = EN_UZUN_METIN): string {
  const temiz = typeof deger === "string" ? deger.trim() : "";
  if (!temiz || temiz.length > enUzun) throw semaHatasi(ad);
  return temiz;
}

function yazilar(deger: unknown, ad: string): string[] {
  return dizi(deger, ad).map((oge) => yazi(oge, ad));
}
