import type { VeriTabani } from "../db/baglanti.js";
import { oneriKaydet } from "../oneri/gecmis.js";
import { ciktiyiOku } from "./cikti.js";
import type { AiSaglayici } from "./gemini.js";
import { aiGirdisiOlustur } from "./girdi.js";
import { AiHatasi } from "./hata.js";

export const UYARI_METNI =
  "Bu öneri yapay zekâ tarafından oluşturulmuş bir tavsiyedir; resmi akademik danışmanlık kararının yerine geçmez. Ön koşul, AKTS ve kayıt kuralları sistemin deterministik kural doğrulayıcısı tarafından ayrıca denetlenir; nihai karar öğrenciye ve ilgili akademik danışmana aittir.";
const IHLAL_MESAJI =
  "AI önerisinde akademik kural ihlali tespit edildi (ayrıntılar aşağıdadır). İhlalli öneri otomatik olarak plana eklenmedi.";

/** Öğrenci başına dakikada en fazla 3 öneri (docs/risk-kaydi.md, R-10) */
const PENCERE_MS = 60_000;
const PENCEREDE_EN_COK = 3;

/**
 * Öneri isteme akışı: asgari girdi, AI çağrısı, şema denetimi, kural denetimi ve kayıt.
 * `saglayici` null ise anahtar tanımlı değildir. Hiçbir durumda öğrencinin planı değişmez.
 */
export function oneriServisi(db: VeriTabani, saglayici: AiSaglayici | null, simdi: () => number = Date.now) {
  const istekler = new Map<number, number[]>();
  const surenler = new Set<number>();

  function hakKullan(ogrenciId: number): void {
    const sonIstekler = (istekler.get(ogrenciId) ?? []).filter((zaman) => simdi() - zaman < PENCERE_MS);
    if (surenler.has(ogrenciId) || sonIstekler.length >= PENCEREDE_EN_COK) {
      throw new AiHatasi("AI_QUOTA_EXCEEDED", "öğrenci başına istek sınırı");
    }
    istekler.set(ogrenciId, [...sonIstekler, simdi()]);
  }

  /** Öğrenci ya da dönem yoksa null döndürür. */
  return async function oneriUret(ogrenciId: number, donemId: number) {
    const girdi = aiGirdisiOlustur(db, ogrenciId, donemId);
    if (!girdi) return null;
    if (!saglayici) throw new AiHatasi("AI_CONFIG_MISSING", "AI_API_KEY tanımlı değil");
    hakKullan(ogrenciId);

    surenler.add(ogrenciId);
    try {
      const { metin, modelSurumu } = await saglayici.uret(girdi);
      const cikti = ciktiyiOku(metin);
      const { oneri_id, dogrulama_sonucu } = oneriKaydet(db, {
        ogrenci_id: ogrenciId,
        donem_id: donemId,
        model_adi: saglayici.modelAdi,
        model_surumu: modelSurumu,
        ai_cikti: cikti,
      });
      return {
        oneri_id,
        durum: dogrulama_sonucu.gecerli ? "dogrulandi" : "kural_ihlali",
        kullanici_mesaji: dogrulama_sonucu.gecerli ? null : IHLAL_MESAJI,
        uyari_metni: UYARI_METNI,
        meta: {
          model_adi: saglayici.modelAdi,
          model_surumu: modelSurumu,
          uretim_zamani: new Date(simdi()).toISOString(),
        },
        ai_cikti: cikti,
        dogrulama_sonucu,
      };
    } finally {
      surenler.delete(ogrenciId);
    }
  };
}
