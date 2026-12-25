<script setup lang="ts">
// E2: öğrenci panosu. "Son AI önerisi" kartı #15 ve #16 ile eklenecek.
import { computed } from "vue";
import YuklemeDurumu from "@/components/YuklemeDurumu.vue";
import { buttonVariants } from "@/components/ui/button";
import AktifDonemYok from "@/plan/AktifDonemYok.vue";
import { planVerisiGetir } from "@/plan/plan-verisi";
import PlanOzeti from "@/plan/PlanOzeti.vue";
import type { Ogrenci } from "@/tipler";
import { veriGetir } from "@/veri";
import { tamamlananOzeti } from "./gecmis";

const props = defineProps<{ ogrenci: Ogrenci }>();
defineEmits<{ profilDegisti: [] }>();
const { veri, hata, yenile } = veriGetir(async () => ({ planVerisi: await planVerisiGetir(props.ogrenci.id) }));
const planVerisi = computed(() => veri.value?.planVerisi);
const tamamlanan = computed(() => tamamlananOzeti(planVerisi.value?.kayitlar ?? []));
</script>

<template>
  <header>
    <h1 class="text-[30px] break-words sm:text-[36px]">Merhaba {{ ogrenci.takma_ad }}</h1>
    <p v-if="planVerisi">Planlama dönemi: {{ planVerisi.donem.ad }}</p>
  </header>

  <YuklemeDurumu v-if="!veri || hata" :hata="hata" @tekrar="yenile" />
  <AktifDonemYok v-else-if="!planVerisi" />
  <div v-else class="grid grid-cols-[minmax(0,1fr)] gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
    <section aria-labelledby="plan-baslik" class="flex flex-col items-start gap-4 rounded-lg bg-card p-5 md:row-span-2">
      <h2 id="plan-baslik" class="text-[22px]">Dönem planı</h2>
      <PlanOzeti :dogrulama="planVerisi.plan.dogrulama" :ders-sayisi="planVerisi.plan.dersler.length" />
      <ul v-if="planVerisi.plan.dersler.length" class="w-full divide-y divide-border">
        <li v-for="ders in planVerisi.plan.dersler" :key="ders.kod" class="flex justify-between gap-4 py-2">
          <span><strong>{{ ders.kod }}</strong> {{ ders.ad }}</span>
          <span class="shrink-0">{{ ders.akts }} AKTS</span>
        </li>
      </ul>
      <RouterLink to="/plan" :class="buttonVariants()">
        {{ planVerisi.plan.dersler.length ? "Planı aç" : "Plan hazırla" }}
      </RouterLink>
    </section>
    <section aria-labelledby="tamamlanan-baslik" class="flex flex-col items-start gap-3 rounded-lg bg-card p-5">
      <h2 id="tamamlanan-baslik" class="text-[22px]">Tamamlanan</h2>
      <p>
        <span class="font-heading text-[36px] leading-[1.1] font-bold">{{ tamamlanan.akts }} AKTS</span><br />
        {{ tamamlanan.dersSayisi }} ders
      </p>
      <RouterLink to="/gecmis" :class="buttonVariants({ variant: 'secondary' })">Akademik geçmiş</RouterLink>
    </section>
    <section aria-labelledby="hedef-baslik" class="flex flex-col items-start gap-3 rounded-lg bg-card p-5">
      <h2 id="hedef-baslik" class="text-[22px]">Hedef</h2>
      <p class="max-w-full break-words">{{ ogrenci.hedef }}</p>
      <RouterLink to="/profil" :class="buttonVariants({ variant: 'secondary' })">Profili düzenle</RouterLink>
    </section>
  </div>
</template>
