import type { Ogrenci } from "@/tipler";

export type ProfilFormu = Pick<Ogrenci, "takma_ad" | "seviye" | "hedef">;

export function profilFormu(ogrenci?: Ogrenci): ProfilFormu {
  return { takma_ad: ogrenci?.takma_ad ?? "", seviye: ogrenci?.seviye ?? 1, hedef: ogrenci?.hedef ?? "" };
}
