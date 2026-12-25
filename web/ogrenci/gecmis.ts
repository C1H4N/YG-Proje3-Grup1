// Ders geçmişinden hesaplanan değerler. tests/web.test.ts ile sınanır.

interface Kayit {
  ders_kodu: string;
  akts: number;
  durum: string;
}

/** Not yükseltmek için yeniden alınan ders bir kez sayılır. */
export function tamamlananOzeti(kayitlar: Kayit[]): { akts: number; dersSayisi: number; kodlar: Set<string> } {
  const dersler = new Map(
    kayitlar.filter(({ durum }) => durum === "tamamlandi").map(({ ders_kodu, akts }) => [ders_kodu, akts]),
  );
  return {
    akts: [...dersler.values()].reduce((toplam, akts) => toplam + akts, 0),
    dersSayisi: dersler.size,
    kodlar: new Set(dersler.keys()),
  };
}
