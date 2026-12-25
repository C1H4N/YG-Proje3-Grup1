// API yanıtlarının tipleri ve veri tabanındaki kodların ekrandaki karşılıkları

export type DonemTipi = "GUZ" | "BAHAR";
export type Gun = "PZT" | "SAL" | "CAR" | "PER" | "CUM";

export interface Ders {
  id: number;
  kod: string;
  ad: string;
  akts: number;
  donem_tipi: DonemTipi | "IKISI";
  kategori: "cekirdek" | "alan" | "secmeli";
  gun: Gun | null;
  baslangic: string | null;
  bitis: string | null;
  onkosul_kodlari: string[];
  etiketler: string[];
}

export interface Donem {
  id: number;
  kod: string;
  yil: number;
  tip: DonemTipi;
  ad: string;
  durum: "gecmis" | "aktif" | "gelecek";
}

export interface Ogrenci {
  id: number;
  ogrenci_kodu: string;
  takma_ad: string;
  seviye: number;
  hedef: string;
}

export interface DersKaydi {
  id: number;
  ders_kodu: string;
  ders_adi: string;
  akts: number;
  donem_id: number;
  donem_kodu: string;
  durum: "tamamlandi" | "basarisiz" | "devam_ediyor";
  sonuc: string | null;
}

export interface Bulgu {
  kural_id: string;
  ders_kodlari: string[];
  mesaj: string;
}

export interface Dogrulama {
  gecerli: boolean;
  toplam_akts: number;
  maksimum_akts: number;
  hatalar: Bulgu[];
  uyarilar: Bulgu[];
}

export interface Plan {
  id: number | null;
  donem_id: number;
  dersler: { kod: string; ad: string; akts: number }[];
  dogrulama: Dogrulama;
}

export const GUN_ADI: Record<Gun, string> = {
  PZT: "Pazartesi",
  SAL: "Salı",
  CAR: "Çarşamba",
  PER: "Perşembe",
  CUM: "Cuma",
};
export const GUN_KISA: Record<Gun, string> = { PZT: "Pzt", SAL: "Sal", CAR: "Çar", PER: "Per", CUM: "Cum" };
export const DONEM_TIPI_ADI = { GUZ: "Güz", BAHAR: "Bahar", IKISI: "Güz ve bahar" };
export const KATEGORI_ADI = { cekirdek: "Çekirdek", alan: "Alan", secmeli: "Seçmeli" };
export const DONEM_DURUMU_ADI = { gecmis: "Geçmiş", aktif: "Aktif", gelecek: "Gelecek" };

/** "Salı 09:00-12:00"; saati olmayan derste "Saati belli değil" */
export function dersSaati(ders: Pick<Ders, "gun" | "baslangic" | "bitis">): string {
  return ders.gun ? `${GUN_ADI[ders.gun]} ${ders.baslangic}-${ders.bitis}` : "Saati belli değil";
}
