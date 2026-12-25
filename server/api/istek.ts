// İstek okuma ve hata yanıtı için ortak yardımcılar. Biçim: docs/p3-08-api.md, 1. bölüm

/** `uygulama.ts` bu hatayı `{ hata, alanlar }` yanıtına çevirir. */
export class ApiHatasi extends Error {
  readonly status: number;
  readonly alanlar?: Record<string, string>;

  constructor(status: number, mesaj: string, alanlar?: Record<string, string>) {
    super(mesaj);
    this.status = status;
    this.alanlar = alanlar;
  }
}

export function bulunamadi(ne: string): ApiHatasi {
  return new ApiHatasi(404, `${ne} bulunamadı.`);
}

export function alanHatasi(alanlar: Record<string, string>): ApiHatasi {
  return new ApiHatasi(400, "Bilgiler kaydedilemedi.", alanlar);
}

/** Adresteki kimliği okur. Sayı değilse öyle bir kayıt da olamayacağı için 404 döner. */
export function kimlikOku(deger: unknown, ne: string): number {
  if (typeof deger !== "string" || !/^[1-9]\d{0,14}$/.test(deger)) throw bulunamadi(ne);
  return Number(deger);
}

/** Alanı okur ve temizlenmiş değeri döndürür; geçersizse mesajı `Error` olarak atar. */
type Okuyucu<T> = (deger: unknown) => T;

/**
 * İstek gövdesini alan alan okur. Bütün hataları birlikte bildirir; eksik ve tanınmayan alan da hatadır.
 */
export function govdeOku<S extends Record<string, Okuyucu<unknown>>>(
  govde: unknown,
  sekil: S,
): { [Alan in keyof S]: ReturnType<S[Alan]> } {
  if (typeof govde !== "object" || govde === null || Array.isArray(govde)) {
    throw new ApiHatasi(400, "İstek gövdesi bir JSON nesnesi olmalı.");
  }
  const kaynak = govde as Record<string, unknown>;
  const sonuc: Record<string, unknown> = {};
  const hatalar: Record<string, string> = {};
  for (const [alan, oku] of Object.entries(sekil)) {
    try {
      if (!Object.hasOwn(kaynak, alan)) throw new Error("Bu alan zorunlu.");
      sonuc[alan] = oku(kaynak[alan]);
    } catch (hata) {
      hatalar[alan] = (hata as Error).message;
    }
  }
  for (const alan of Object.keys(kaynak)) {
    if (!Object.hasOwn(sekil, alan)) hatalar[alan] = "Tanınmayan alan.";
  }
  if (Object.keys(hatalar).length > 0) throw alanHatasi(hatalar);
  return sonuc as { [Alan in keyof S]: ReturnType<S[Alan]> };
}

export function metin(ad: string, enUzun: number): Okuyucu<string> {
  return (deger) => {
    const temiz = typeof deger === "string" ? deger.trim() : "";
    if (!temiz) throw new Error(`${ad} boş bırakılamaz.`);
    if (temiz.length > enUzun) throw new Error(`${ad} en fazla ${enUzun} karakter olabilir.`);
    return temiz;
  };
}

export function kalip(desen: RegExp, mesaj: string): Okuyucu<string> {
  return (deger) => {
    if (typeof deger !== "string" || !desen.test(deger)) throw new Error(mesaj);
    return deger;
  };
}

export function tamSayi(ad: string, enAz: number, enCok: number): Okuyucu<number> {
  return (deger) => {
    if (!Number.isInteger(deger) || (deger as number) < enAz || (deger as number) > enCok) {
      throw new Error(`${ad} ${enAz} ile ${enCok} arasında bir tam sayı olmalı.`);
    }
    return deger as number;
  };
}

export function secenek<const T extends string>(ad: string, secenekler: readonly T[]): Okuyucu<T> {
  return (deger) => {
    if (!secenekler.includes(deger as T)) throw new Error(`${ad} şunlardan biri olmalı: ${secenekler.join(", ")}.`);
    return deger as T;
  };
}

export function bosOlabilir<T>(oku: Okuyucu<T>): Okuyucu<T | null> {
  return (deger) => (deger === null ? null : oku(deger));
}

export function liste<T>(ad: string, enCok: number, oku: Okuyucu<T>): Okuyucu<T[]> {
  return (deger) => {
    if (!Array.isArray(deger)) throw new Error(`${ad} bir liste olmalı.`);
    if (deger.length > enCok) throw new Error(`${ad} en fazla ${enCok} öge içerebilir.`);
    return deger.map((oge) => oku(oge));
  };
}

/** Listede birden çok geçen ögeleri birer kez döndürür. */
export function tekrarlananlar(ogeler: string[]): string[] {
  return [...new Set(ogeler.filter((oge, sira) => ogeler.indexOf(oge) !== sira))];
}

/** Veri tabanı kısıtına takılan yazmayı 409 yanıtına çevirir; başka hatalara dokunmaz. */
export function kisitliYaz<T>(yaz: () => T, mesajlar: { benzersiz?: string; kullanimda?: string }): T {
  try {
    return yaz();
  } catch (hata) {
    const kod = (hata as { code?: string }).code;
    if (kod === "SQLITE_CONSTRAINT_UNIQUE" && mesajlar.benzersiz) throw new ApiHatasi(409, mesajlar.benzersiz);
    if (kod === "SQLITE_CONSTRAINT_FOREIGNKEY" && mesajlar.kullanimda) throw new ApiHatasi(409, mesajlar.kullanimda);
    throw hata;
  }
}
