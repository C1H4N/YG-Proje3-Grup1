// Katalog satırında gösterilecek kural mesajları (#44). tests/web.test.ts ile sınanır.

interface Bulgu {
  kural_id: string;
  ders_kodlari: string[];
  mesaj: string;
}

/**
 * Seçili bir dersle ilgili hata ve uyarılar. AKTS aşımı (KR-03) bütün planla ilgilidir; her satırda
 * yinelenmemesi için yalnızca son eklenen derste gösterilir. Düşük yük (KR-08) yalnızca sayfanın üstünde yazar.
 */
export function dersBulgulari<T extends Bulgu>(
  kod: string,
  secilen: string[],
  { hatalar, uyarilar }: { hatalar: T[]; uyarilar: T[] },
): { hatalar: T[]; uyarilar: T[] } {
  if (!secilen.includes(kod)) return { hatalar: [], uyarilar: [] };
  const ilgili = (bulgu: T) =>
    bulgu.kural_id === "KR-03"
      ? secilen.at(-1) === kod
      : bulgu.kural_id !== "KR-08" && bulgu.ders_kodlari.includes(kod);
  return { hatalar: hatalar.filter(ilgili), uyarilar: uyarilar.filter(ilgili) };
}
