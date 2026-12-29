// Öneriden plana ders aktarma (FR-07.5). tests/web.test.ts ile sınanır.

/** Plan ekranının adresi: "/plan?ekle=YAZ201,VER201". Dersler ancak öğrenci planı kaydedince yazılır. */
export function planaEkleAdresi(kodlar: string[]): string {
  return `/plan?ekle=${kodlar.map(encodeURIComponent).join(",")}`;
}

/** Adresteki derslerden katalogda bulunan ve henüz planda olmayanları birer kez döndürür. */
export function eklenecekDersler(ekle: unknown, secilen: string[], katalog: { kod: string }[]): string[] {
  if (typeof ekle !== "string") return [];
  return [...new Set(ekle.split(","))].filter(
    (kod) => !secilen.includes(kod) && katalog.some((ders) => ders.kod === kod),
  );
}
