// Haftalık panonun yerleşim hesabı. Ekrandan bağımsızdır, tests/web.test.ts ile sınanır.

export interface SaatliDers {
  gun: string | null;
  baslangic: string | null;
  bitis: string | null;
}

export interface Yerlesim<T> {
  ders: T;
  /** Gün başından dakika olarak */
  baslangic: number;
  bitis: number;
  /** Çakışan dersler yan yana durur: kaçıncı sütun ve toplam kaç sütun */
  sutun: number;
  sutunSayisi: number;
}

export function dakika(saat: string): number {
  return Number(saat.slice(0, 2)) * 60 + Number(saat.slice(3, 5));
}

/** Bir günün derslerini saatine yerleştirir. Bitiş saatinde başlayan ders çakışmaz (KR-06). */
export function gunuYerlestir<T extends SaatliDers>(dersler: T[], gun: string): Yerlesim<T>[] {
  const gunluk = dersler
    .flatMap((ders) =>
      ders.gun === gun && ders.baslangic && ders.bitis
        ? [{ ders, baslangic: dakika(ders.baslangic), bitis: dakika(ders.bitis), sutun: 0, sutunSayisi: 1 }]
        : [],
    )
    .sort((a, b) => a.baslangic - b.baslangic || a.bitis - b.bitis);

  // Birbirine zincirleme değen dersler bir kümedir; kümedeki dersler aynı genişlikte olur.
  let kume: Yerlesim<T>[] = [];
  let kumeBitisi = 0;
  const kumeyiKapat = () => {
    const sutunSayisi = Math.max(...kume.map((yer) => yer.sutun + 1));
    for (const yer of kume) yer.sutunSayisi = sutunSayisi;
  };
  for (const yer of gunluk) {
    if (kume.length > 0 && yer.baslangic >= kumeBitisi) {
      kumeyiKapat();
      kume = [];
      kumeBitisi = 0;
    }
    const dolu = new Set(kume.filter((onceki) => onceki.bitis > yer.baslangic).map((onceki) => onceki.sutun));
    while (dolu.has(yer.sutun)) yer.sutun++;
    kume.push(yer);
    kumeBitisi = Math.max(kumeBitisi, yer.bitis);
  }
  if (kume.length > 0) kumeyiKapat();
  return gunluk;
}

/** Panoda gösterilecek saatler. En az 09-16 arası; daha erken ya da geç ders varsa genişler. */
export function saatAraligi(dersler: SaatliDers[]): { ilk: number; son: number } {
  const saatli = dersler.filter((ders) => ders.gun && ders.baslangic && ders.bitis);
  return {
    ilk: Math.min(9, ...saatli.map((ders) => Math.floor(dakika(ders.baslangic!) / 60))),
    son: Math.max(16, ...saatli.map((ders) => Math.ceil(dakika(ders.bitis!) / 60))),
  };
}
