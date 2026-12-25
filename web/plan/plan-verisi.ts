import { api } from "@/api";
import type { Ders, DersKaydi, Donem, Plan } from "@/tipler";

export interface PlanVerisi {
  donem: Donem;
  dersler: Ders[];
  kayitlar: DersKaydi[];
  plan: Plan;
}

/** Öğrencinin aktif dönem planını, geçmişini ve kataloğu birlikte getirir. Aktif dönem yoksa null döndürür. */
export async function planVerisiGetir(ogrenciId: number): Promise<PlanVerisi | null> {
  const donem = (await api<Donem[]>("/donemler")).find(({ durum }) => durum === "aktif");
  if (!donem) return null;
  const [dersler, kayitlar, plan] = await Promise.all([
    api<Ders[]>("/dersler"),
    api<DersKaydi[]>(`/ogrenciler/${ogrenciId}/ders-kayitlari`),
    api<Plan>(`/ogrenciler/${ogrenciId}/planlar/${donem.id}`),
  ]);
  return { donem, dersler, kayitlar, plan };
}

export function aktsTopla(dersler: { akts: number }[]): number {
  return dersler.reduce((toplam, ders) => toplam + ders.akts, 0);
}
