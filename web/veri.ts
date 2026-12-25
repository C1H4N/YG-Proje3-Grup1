import { ref, shallowRef, watch, type Ref, type ShallowRef } from "vue";
import { hataMesaji } from "./api";

export interface Veri<T> {
  veri: ShallowRef<T | null>;
  hata: Ref<string>;
  yenile: () => Promise<void>;
}

/**
 * Sayfa açılınca ve `kaynak` değişince veriyi getirir. İlk yüklemede `veri` null'dır.
 * Kaynak değişirse önceki isteğin geç gelen yanıtı gösterilmez.
 */
export function veriGetir<T>(getir: () => Promise<T>, kaynak: () => unknown = () => null): Veri<T> {
  const veri = shallowRef<T | null>(null);
  const hata = ref("");
  let sonIstek = 0;

  async function yenile() {
    const istek = ++sonIstek;
    hata.value = "";
    try {
      const yanit = await getir();
      if (istek === sonIstek) veri.value = yanit;
    } catch (sorun) {
      if (istek === sonIstek) hata.value = hataMesaji(sorun);
    }
  }

  watch(
    kaynak,
    () => {
      veri.value = null;
      void yenile();
    },
    { immediate: true },
  );
  return { veri, hata, yenile };
}
