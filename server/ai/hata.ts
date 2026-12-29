// AI hataları ve kullanıcıya gösterilen metinler: docs/p3-11-ai-tasarimi.md, 4. bölüm (FR-09)

const HATALAR = {
  AI_TIMEOUT: [
    504,
    "AI öneri servisi zamanında yanıt veremedi. Lütfen biraz sonra tekrar deneyin veya dönem planınızı elle düzenlemeye devam edin.",
  ],
  AI_UNAVAILABLE: [
    503,
    "AI öneri servisine şu anda ulaşılamıyor. Ders planlama ve kural denetimi elle çalışmaya devam etmektedir.",
  ],
  AI_QUOTA_EXCEEDED: [
    429,
    "AI öneri limiti geçici olarak doldu. Planınızı elle oluşturup kural doğrulayıcıyla kontrol edebilirsiniz.",
  ],
  AI_INVALID_SCHEMA: [
    502,
    "AI yanıtı beklenen biçimde alınamadığı için gösterilmedi. Lütfen tekrar deneyin veya manuel planlamaya devam edin.",
  ],
  AI_CONFIG_MISSING: [
    503,
    "AI servisi bu ortamda yapılandırılmamış. Manuel ders planlama ve kural kontrolü kullanılabilir.",
  ],
} as const;
export type AiHataKodu = keyof typeof HATALAR;

/** `message` yalnızca sunucu günlüğü içindir; istemciye `aiHataYaniti` gider. */
export class AiHatasi extends Error {
  readonly kod: AiHataKodu;

  constructor(kod: AiHataKodu, ayrinti: string) {
    super(ayrinti);
    this.kod = kod;
  }

  get status(): number {
    return HATALAR[this.kod][0];
  }
}

export function aiHataYaniti({ kod }: AiHatasi) {
  const mesaj = HATALAR[kod][1];
  return {
    // `hata`, bütün uçlarda ortak olan alandır (docs/p3-08-api.md, 1. bölüm).
    hata: mesaj,
    durum: "hata",
    hata_kodu: kod,
    kullanici_mesaji: mesaj,
    manuel_planlama_kullanilabilir: true,
    teknik_ayrinti: null,
  };
}
