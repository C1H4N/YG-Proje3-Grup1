import { ref, type Ref } from "vue";
import { ApiHatasi, hataMesaji } from "./api";

/** Form kaydetmenin ortak kısmı: çift tıklamayı önler, alan hatalarını ve genel hatayı tutar. */
export function formKaydi(): {
  hatalar: Ref<Record<string, string>>;
  genelHata: Ref<string>;
  kaydediliyor: Ref<boolean>;
  kaydet: (islem: () => Promise<void>) => Promise<void>;
} {
  const hatalar = ref<Record<string, string>>({});
  const genelHata = ref("");
  const kaydediliyor = ref(false);

  async function kaydet(islem: () => Promise<void>) {
    if (kaydediliyor.value) return;
    kaydediliyor.value = true;
    hatalar.value = {};
    genelHata.value = "";
    try {
      await islem();
    } catch (hata) {
      if (hata instanceof ApiHatasi) hatalar.value = hata.alanlar;
      genelHata.value = hataMesaji(hata);
    } finally {
      kaydediliyor.value = false;
    }
  }
  return { hatalar, genelHata, kaydediliyor, kaydet };
}
