// Deterministik kural doğrulayıcı (FR-05). AI, veri tabanı, saat ya da rastgelelik kullanmaz.
// Hem elle hazırlanan plan hem de AI önerisi bu işlevden geçer. Kurallar: docs/p3-03-akademik-kurallar.md

export const MAKSIMUM_DONEM_AKTS = 30;
export const MIN_ONERILEN_DONEM_AKTS = 15;
export const GECER_NOTLAR: readonly string[] = ["AA", "BA", "BB", "CB", "CC", "DC", "DD"];

const KURALLAR = ["KR-01", "KR-02", "KR-03", "KR-04", "KR-05", "KR-06", "KR-07", "KR-08"] as const;
export type KuralId = (typeof KURALLAR)[number];

export type DonemTipi = "GUZ" | "BAHAR";

/** Saatler "SS:DD" biçimindedir; bu biçimde metin sıralaması saat sıralamasıyla aynıdır. */
export interface ZamanSlotu {
  gun: string;
  baslangic: string;
  bitis: string;
}

export interface KatalogDersi {
  kod: string;
  akts: number;
  donem_tipi: DonemTipi | "IKISI";
  onkosul_kodlari: string[];
  /** Saati belli olmayan derste null; bu derste çakışma denetlenmez (V-09). */
  zaman: ZamanSlotu | null;
}

export interface DersKaydi {
  ders_kodu: string;
  durum: string;
  sonuc: string | null;
}

export interface DogrulamaGirdisi {
  donem: { kod: string; tip: DonemTipi };
  katalog: KatalogDersi[];
  gecmis: DersKaydi[];
  /** Seçilme sırasıyla ders kodları. Tekrar ve katalog dışı kod içerebilir. */
  secilen_ders_kodlari: string[];
}

export interface Bulgu {
  kural_id: KuralId;
  onem: "HATA" | "UYARI";
  ders_kodlari: string[];
  mesaj: string;
  /** Yalnızca KR-02 bulgusunda bulunur. */
  eksik_onkosul_kodlari?: string[];
}

export interface DogrulamaSonucu {
  gecerli: boolean;
  toplam_akts: number;
  maksimum_akts: number;
  hatalar: Bulgu[];
  uyarilar: Bulgu[];
  kontrol_edilen_kurallar: KuralId[];
}

/** Planı bütün kurallara göre denetler. Yalnızca UYARI varsa plan geçerlidir. */
export function planiDogrula(girdi: DogrulamaGirdisi): DogrulamaSonucu {
  const { donem, secilen_ders_kodlari: secilen } = girdi;
  const katalog = new Map(girdi.katalog.map((ders) => [ders.kod, ders]));
  const tamamlanan = new Set(girdi.gecmis.filter(tamamlandiMi).map((kayit) => kayit.ders_kodu));

  const kodlar = [...new Set(secilen)];
  const dersler = kodlar.flatMap((kod) => katalog.get(kod) ?? []);
  const dersKodlari = dersler.map((ders) => ders.kod);
  const toplamAkts = dersler.reduce((toplam, ders) => toplam + ders.akts, 0);

  const hatalar: Bulgu[] = [];
  const uyarilar: Bulgu[] = [];
  const hata = (kural_id: KuralId, ders_kodlari: string[], mesaj: string, ek?: Partial<Bulgu>) =>
    hatalar.push({ kural_id, onem: "HATA", ders_kodlari, mesaj, ...ek });
  const uyari = (kural_id: KuralId, ders_kodlari: string[], mesaj: string) =>
    uyarilar.push({ kural_id, onem: "UYARI", ders_kodlari, mesaj });

  // KR-01: ders katalogda bulunmalı
  for (const kod of kodlar) {
    if (!katalog.has(kod)) hata("KR-01", [kod], `${kod} kodlu ders örnek ders kataloğunda bulunamadı.`);
  }

  // KR-02: ön koşullar daha önce tamamlanmış olmalı; aynı planda seçilmiş olmaları yetmez
  for (const ders of dersler) {
    const eksik = ders.onkosul_kodlari.filter((kod) => !tamamlanan.has(kod));
    if (eksik.length > 0) {
      hata("KR-02", [ders.kod], `${ders.kod} için ön koşul olan ${listele(eksik)} tamamlanmamış.`, {
        eksik_onkosul_kodlari: eksik,
      });
    }
  }

  // KR-03: dönem AKTS üst sınırı; tekrarlı ders bir kez, katalog dışı ders hiç sayılmaz
  if (toplamAkts > MAKSIMUM_DONEM_AKTS) {
    const fark = toplamAkts - MAKSIMUM_DONEM_AKTS;
    hata(
      "KR-03",
      dersKodlari,
      `Dönem toplamı ${toplamAkts} AKTS; örnek maksimum sınır olan ${MAKSIMUM_DONEM_AKTS} AKTS ${fark} AKTS aşıldı.`,
    );
  }

  // KR-04: aynı ders planda bir kez bulunabilir
  for (const kod of kodlar) {
    const sayi = secilen.filter((secilenKod) => secilenKod === kod).length;
    if (sayi > 1) hata("KR-04", [kod], `${kod} dersi aynı dönem planında ${sayi} kez seçilmiş.`);
  }

  // KR-05: daha önce tamamlanan dersin tekrar seçilmesi engellenmez, bildirilir
  for (const kod of dersKodlari) {
    if (tamamlanan.has(kod)) {
      uyari("KR-05", [kod], `${kod} dersi daha önce başarıyla tamamlanmış; not yükseltme amacıyla mı seçildi?`);
    }
  }

  // KR-06: haftalık zaman çakışması
  dersler.forEach((a, sira) => {
    for (const b of dersler.slice(sira + 1)) {
      const ortak = ortakZaman(a.zaman, b.zaman);
      if (ortak) hata("KR-06", [a.kod, b.kod], `${a.kod} ve ${b.kod} dersleri ${ortak} aralığında çakışıyor.`);
    }
  });

  // KR-07: ders hedef dönemde açılmalı
  for (const ders of dersler) {
    if (ders.donem_tipi !== "IKISI" && ders.donem_tipi !== donem.tip) {
      hata(
        "KR-07",
        [ders.kod],
        `${ders.kod} dersi yalnızca ${ders.donem_tipi} döneminde açılır; ${donem.kod} planına eklenemez.`,
      );
    }
  }

  // KR-08: düşük dönem yükü bildirimi
  if (toplamAkts > 0 && toplamAkts < MIN_ONERILEN_DONEM_AKTS) {
    uyari(
      "KR-08",
      dersKodlari,
      `Dönem yükü ${toplamAkts} AKTS; önerilen alt sınır olan ${MIN_ONERILEN_DONEM_AKTS} AKTS'nin altındadır.`,
    );
  }

  return {
    gecerli: hatalar.length === 0,
    toplam_akts: toplamAkts,
    maksimum_akts: MAKSIMUM_DONEM_AKTS,
    hatalar,
    uyarilar,
    kontrol_edilen_kurallar: [...KURALLAR],
  };
}

function tamamlandiMi(kayit: DersKaydi): boolean {
  return kayit.durum === "tamamlandi" && kayit.sonuc !== null && GECER_NOTLAR.includes(kayit.sonuc);
}

/** İki slotun kesişimini "SAL 10:00-12:00" biçiminde döndürür. Bitiş saati aralığa dâhil değildir. */
function ortakZaman(a: ZamanSlotu | null, b: ZamanSlotu | null): string | null {
  if (!a || !b || a.gun !== b.gun) return null;
  const baslangic = a.baslangic > b.baslangic ? a.baslangic : b.baslangic;
  const bitis = a.bitis < b.bitis ? a.bitis : b.bitis;
  return baslangic < bitis ? `${a.gun} ${baslangic}-${bitis}` : null;
}

function listele(kodlar: string[]): string {
  return kodlar.length < 2 ? kodlar.join("") : `${kodlar.slice(0, -1).join(", ")} ve ${kodlar.at(-1)}`;
}
