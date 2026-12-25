<script setup lang="ts">
// E4: akademik geçmiş (FR-03). Planlanan dersler ders kaydından değil, aktif dönem planından gelir.
import { computed, ref } from "vue";
import { api } from "@/api";
import YuklemeDurumu from "@/components/YuklemeDurumu.vue";
import { buttonVariants } from "@/components/ui/button";
import { aktsTopla, planVerisiGetir } from "@/plan/plan-verisi";
import type { DersKaydi, Donem, Ogrenci } from "@/tipler";
import { veriGetir } from "@/veri";
import { tamamlananOzeti } from "./gecmis";

const DURUMLAR = {
  tamamlandi: { ad: "Tamamlanan", etiket: "Tamamlandı", sinif: "bg-muted" },
  basarisiz: { ad: "Başarısız", etiket: "Başarısız", sinif: "bg-destructive-soft text-destructive" },
  devam_ediyor: { ad: "Devam eden", etiket: "Devam ediyor", sinif: "bg-warning-soft text-warning" },
  planlandi: { ad: "Planlanan", etiket: "Planlandı", sinif: "bg-accent text-accent-foreground" },
};
type Durum = keyof typeof DURUMLAR;
interface Satir {
  anahtar: string;
  kod: string;
  ad: string;
  akts: number;
  durum: Durum;
  sonuc: string | null;
  donemId: number;
}

const props = defineProps<{ ogrenci: Ogrenci }>();
defineEmits<{ profilDegisti: [] }>();

const { veri, hata, yenile } = veriGetir(async () => {
  const [kayitlar, donemler, planVerisi] = await Promise.all([
    api<DersKaydi[]>(`/ogrenciler/${props.ogrenci.id}/ders-kayitlari`),
    api<Donem[]>("/donemler"),
    planVerisiGetir(props.ogrenci.id),
  ]);
  return { kayitlar, donemler, plan: planVerisi?.plan };
});

const satirlar = computed<Satir[]>(() => {
  if (!veri.value) return [];
  const { kayitlar, plan } = veri.value;
  return [
    ...kayitlar.map((kayit) => ({
      anahtar: `kayit-${kayit.id}`,
      kod: kayit.ders_kodu,
      ad: kayit.ders_adi,
      akts: kayit.akts,
      durum: kayit.durum,
      sonuc: kayit.sonuc,
      donemId: kayit.donem_id,
    })),
    ...(plan?.dersler ?? []).map((ders) => ({
      ...ders,
      anahtar: `plan-${ders.kod}`,
      durum: "planlandi" as const,
      sonuc: null,
      donemId: plan!.donem_id,
    })),
  ];
});

const suzgec = ref<Durum | "tumu">("tumu");
const suzgecler = computed(() => [
  { kod: "tumu" as const, ad: "Tümü", sayi: satirlar.value.length },
  ...(Object.keys(DURUMLAR) as Durum[]).map((kod) => ({
    kod,
    ad: DURUMLAR[kod].ad,
    sayi: satirlar.value.filter(({ durum }) => durum === kod).length,
  })),
]);
const gorunen = computed(() => satirlar.value.filter(({ durum }) => suzgec.value === "tumu" || durum === suzgec.value));
/** Dönemler eskiden yeniye gelir; dersi olmayan dönem gösterilmez. */
const gruplar = computed(() =>
  (veri.value?.donemler ?? [])
    .map((donem) => ({ donem, satirlar: gorunen.value.filter(({ donemId }) => donemId === donem.id) }))
    .filter((grup) => grup.satirlar.length > 0),
);
const tamamlananAkts = computed(() => tamamlananOzeti(veri.value?.kayitlar ?? []).akts);
const planlananAkts = computed(() => aktsTopla(veri.value?.plan?.dersler ?? []));
</script>

<template>
  <header>
    <h1 class="text-[30px] sm:text-[36px]">Akademik geçmiş</h1>
    <p v-if="veri">Tamamlanan: {{ tamamlananAkts }} AKTS · Planlanan: {{ planlananAkts }} AKTS</p>
  </header>

  <YuklemeDurumu v-if="!veri || hata" :hata="hata" @tekrar="yenile" />
  <template v-else>
    <div role="group" aria-label="Duruma göre süz" class="flex flex-wrap gap-2">
      <button
        v-for="{ kod, ad, sayi } in suzgecler"
        :key="kod"
        type="button"
        :aria-pressed="suzgec === kod"
        class="min-h-11 cursor-pointer rounded-full bg-card px-4 font-semibold transition-colors duration-[120ms] ease-out hover:bg-muted aria-pressed:bg-foreground aria-pressed:text-card"
        @click="suzgec = kod"
      >
        {{ ad }} ({{ sayi }})
      </button>
    </div>

    <p v-if="gruplar.length === 0" class="rounded-lg bg-card p-5">
      {{ satirlar.length === 0 ? "Henüz ders kaydı ya da planlanan ders yok." : "Bu durumda ders yok." }}
    </p>
    <div v-else class="gap-5 md:columns-2">
      <section
        v-for="{ donem, satirlar: dersler } in gruplar"
        :key="donem.id"
        :aria-labelledby="`donem-${donem.id}`"
        class="mb-5 break-inside-avoid rounded-lg bg-card p-5"
      >
        <h2 :id="`donem-${donem.id}`" class="text-[22px]">{{ donem.ad }}</h2>
        <ul class="divide-y divide-border">
          <li v-for="ders in dersler" :key="ders.anahtar" class="flex items-center justify-between gap-4 py-3">
            <div class="min-w-0">
              <p><strong>{{ ders.kod }}</strong> {{ ders.ad }}</p>
              <p class="text-sm text-muted-foreground">
                {{ ders.akts }} AKTS<template v-if="ders.sonuc"> · Not: {{ ders.sonuc }}</template>
              </p>
            </div>
            <span class="shrink-0 rounded-sm px-2 py-1 text-sm font-semibold" :class="DURUMLAR[ders.durum].sinif">
              {{ DURUMLAR[ders.durum].etiket }}
            </span>
          </li>
        </ul>
        <RouterLink
          v-if="dersler.some(({ durum }) => durum === 'planlandi')"
          to="/plan"
          :class="[buttonVariants({ variant: 'secondary' }), 'mt-2']"
        >
          Planı düzenle
        </RouterLink>
      </section>
    </div>
  </template>
</template>
