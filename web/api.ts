// Sunucu uçlarını çağıran tek yer. Uçlar ve hata biçimi: docs/p3-08-api.md

export class ApiHatasi extends Error {
  /** 0: sunucuya hiç ulaşılamadı */
  readonly status: number;
  /** Form hatalarında alan adına göre mesajlar */
  readonly alanlar: Record<string, string>;

  constructor(status: number, mesaj: string, alanlar: Record<string, string> = {}) {
    super(mesaj);
    this.status = status;
    this.alanlar = alanlar;
  }
}

export async function api<T>(adres: string, yontem = "GET", govde?: unknown): Promise<T> {
  let yanit: Response;
  try {
    yanit = await fetch(`/api${adres}`, {
      method: yontem,
      headers: govde === undefined ? {} : { "Content-Type": "application/json" },
      body: govde === undefined ? undefined : JSON.stringify(govde),
    });
  } catch {
    throw new ApiHatasi(0, "Sunucuya ulaşılamadı. Biraz sonra tekrar deneyin.");
  }
  if (yanit.status === 204) return undefined as T;
  const veri = await yanit.json().catch(() => null);
  if (!yanit.ok || veri === null) {
    throw new ApiHatasi(yanit.status, veri?.hata ?? "Sunucudan beklenmeyen bir yanıt geldi.", veri?.alanlar);
  }
  return veri as T;
}

export function hataMesaji(hata: unknown): string {
  return hata instanceof ApiHatasi ? hata.message : "Beklenmeyen bir hata oluştu.";
}
