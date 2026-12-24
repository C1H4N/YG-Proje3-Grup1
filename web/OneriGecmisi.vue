<script setup lang="ts">
// Öneri geçmişi (E7 ve E8'deki bölüm). Salt okunurdur; öğrenci ve danışman ekranı aynı bileşeni kullanır.
import { ref, watch } from "vue";

interface Bulgu {
  kural_id: string;
  mesaj: string;
}
interface Oneri {
  oneri_id: number;
  donem_adi: string;
  ozet: string;
  genel_gerekce: string;
  onerilen_dersler: { kod: string; ad: string | null; gerekce: string; hedef_baglantisi: string }[];
  dayandigi_bilgiler: { hedef?: string; tamamlanan_ders_kodlari?: string[]; dikkate_alinan_kisitlar?: string[] };
  belirsizlik_ve_uyarilar: string[];
  model_adi: string;
  model_surumu: string;
  dogrulama_sonucu: { gecerli: boolean; toplam_akts: number; hatalar: Bulgu[]; uyarilar: Bulgu[] };
  kullanici_karari: "beklemede" | "kabul_edildi" | "reddedildi" | "duzenlendi";
  kullanici_notu: string | null;
  olusturulma_zamani: string;
  karar_zamani: string | null;
}

/** demoKullanici: X-Demo-Kullanici başlığının değeri, "ogrenci:1" ya da "danisman" */
const props = defineProps<{ ogrenciId: number; demoKullanici: string }>();

const KARAR_METNI = {
  beklemede: "Karar bekliyor",
  kabul_edildi: "Kabul edildi",
  reddedildi: "Reddedildi",
  duzenlendi: "Düzenlendi",
};

const oneriler = ref<Oneri[]>([]);
const durum = ref<"yukleniyor" | "hazir" | "hata">("yukleniyor");

watch(
  [() => props.ogrenciId, () => props.demoKullanici],
  async ([ogrenciId, demoKullanici], _onceki, temizlikte) => {
    // Öğrenci değişirse önceki isteğin geç gelen yanıtı gösterilmez.
    const iptal = new AbortController();
    temizlikte(() => iptal.abort());
    durum.value = "yukleniyor";
    try {
      const yanit = await fetch(`/api/ogrenciler/${ogrenciId}/oneriler`, {
        headers: { "X-Demo-Kullanici": demoKullanici },
        signal: iptal.signal,
      });
      if (!yanit.ok) throw new Error(String(yanit.status));
      const veri: Oneri[] = await yanit.json();
      if (iptal.signal.aborted) return;
      oneriler.value = veri;
      durum.value = "hazir";
    } catch {
      if (!iptal.signal.aborted) durum.value = "hata";
    }
  },
  { immediate: true },
);

/** Sunucu zamanı UTC'dir: "2026-12-21 17:00:00" */
function tarih(zaman: string): string {
  return new Date(`${zaman.replace(" ", "T")}Z`).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" });
}
</script>

<template>
  <section aria-labelledby="oneri-gecmisi-baslik" class="space-y-4">
    <h2 id="oneri-gecmisi-baslik" class="text-[22px]">Öneri geçmişi</h2>
    <p>Bu öneriler tavsiyedir; resmi akademik danışmanlık kararının yerine geçmez.</p>

    <p v-if="durum === 'yukleniyor'" role="status">Öneri geçmişi yükleniyor…</p>
    <p v-else-if="durum === 'hata'" role="alert" class="rounded-md bg-destructive-soft p-3 text-destructive">
      Hata: Öneri geçmişi alınamadı. Biraz sonra tekrar deneyin.
    </p>
    <p v-else-if="oneriler.length === 0">Henüz öneri yok.</p>

    <ol v-else class="space-y-4">
      <li v-for="oneri in oneriler" :key="oneri.oneri_id" class="space-y-3 rounded-lg bg-card p-5 break-words">
        <h3 class="text-base">{{ tarih(oneri.olusturulma_zamani) }} · {{ oneri.donem_adi }}</h3>
        <ul class="flex flex-wrap gap-2 text-sm font-semibold">
          <li class="rounded-sm bg-muted px-2 py-1">{{ KARAR_METNI[oneri.kullanici_karari] }}</li>
          <li
            class="rounded-sm px-2 py-1"
            :class="oneri.dogrulama_sonucu.gecerli ? 'bg-muted' : 'bg-destructive-soft text-destructive'"
          >
            Kural denetimi: {{ oneri.dogrulama_sonucu.gecerli ? "uygun" : "ihlal var" }}
          </li>
        </ul>
        <p>
          {{ oneri.onerilen_dersler.length }} ders önerildi:
          {{ oneri.onerilen_dersler.map((ders) => ders.kod).join(", ") }}
        </p>

        <details class="group">
          <summary class="flex min-h-11 cursor-pointer items-center gap-2 font-semibold">
            <span aria-hidden="true" class="group-open:rotate-90">▸</span>Ayrıntı
          </summary>
          <div class="space-y-4 pt-2">
            <div>
              <h4 class="font-semibold">Gerekçe</h4>
              <p>{{ oneri.ozet }}</p>
              <p>{{ oneri.genel_gerekce }}</p>
              <ul class="divide-y divide-border">
                <li v-for="(ders, sira) in oneri.onerilen_dersler" :key="sira" class="py-2">
                  <strong>{{ ders.kod }} {{ ders.ad ?? "(katalogda yok)" }}</strong>
                  <p>{{ ders.gerekce }}</p>
                  <p>{{ ders.hedef_baglantisi }}</p>
                </li>
              </ul>
            </div>

            <div class="space-y-2">
              <h4 class="font-semibold">Denetim sonucu ({{ oneri.dogrulama_sonucu.toplam_akts }} AKTS)</h4>
              <p v-if="oneri.dogrulama_sonucu.gecerli">Kural hatası yok.</p>
              <p
                v-for="(bulgu, sira) in oneri.dogrulama_sonucu.hatalar"
                :key="`hata-${sira}`"
                class="rounded-md bg-destructive-soft p-3 text-destructive"
              >
                Hata: {{ bulgu.mesaj }} ({{ bulgu.kural_id }})
              </p>
              <p
                v-for="(bulgu, sira) in oneri.dogrulama_sonucu.uyarilar"
                :key="`uyari-${sira}`"
                class="rounded-md bg-warning-soft p-3 text-warning"
              >
                Uyarı: {{ bulgu.mesaj }} ({{ bulgu.kural_id }})
              </p>
            </div>

            <div>
              <h4 class="font-semibold">Karar</h4>
              <p>
                {{ KARAR_METNI[oneri.kullanici_karari] }}
                <template v-if="oneri.karar_zamani">· {{ tarih(oneri.karar_zamani) }}</template>
              </p>
              <p v-if="oneri.kullanici_notu">Not: {{ oneri.kullanici_notu }}</p>
            </div>

            <div>
              <h4 class="font-semibold">Dayandığı bilgiler</h4>
              <p v-if="oneri.dayandigi_bilgiler.hedef">Hedef: {{ oneri.dayandigi_bilgiler.hedef }}</p>
              <p v-if="oneri.dayandigi_bilgiler.tamamlanan_ders_kodlari?.length">
                Tamamlanan dersler: {{ oneri.dayandigi_bilgiler.tamamlanan_ders_kodlari.join(", ") }}
              </p>
              <p v-if="oneri.dayandigi_bilgiler.dikkate_alinan_kisitlar?.length">
                Kısıtlar: {{ oneri.dayandigi_bilgiler.dikkate_alinan_kisitlar.join(", ") }}
              </p>
              <p v-for="(belirsizlik, sira) in oneri.belirsizlik_ve_uyarilar" :key="sira">
                Belirsizlik: {{ belirsizlik }}
              </p>
              <p class="text-sm text-muted-foreground">Model: {{ oneri.model_adi }} ({{ oneri.model_surumu }})</p>
            </div>
          </div>
        </details>
      </li>
    </ol>
  </section>
</template>
