import type { Ders } from "./tipler";

/** Kod ya da adda arar. Büyük/küçük harf ve Türkçe karakter farkına bakmaz: "isletim" → İşletim Sistemleri */
export function dersAra<T extends Pick<Ders, "kod" | "ad">>(dersler: T[], arama: string): T[] {
  const aranan = sadelestir(arama.trim());
  return dersler.filter((ders) => sadelestir(`${ders.kod} ${ders.ad}`).includes(aranan));
}

function sadelestir(metin: string): string {
  return metin.toLocaleLowerCase("tr").replaceAll("ı", "i").normalize("NFD").replace(/\p{M}/gu, "");
}
