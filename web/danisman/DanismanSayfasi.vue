<script setup lang="ts">
// E8: danışman görünümü (FR-10). Salt okunurdur.
import { computed, watchEffect } from "vue";
import { useRoute, useRouter } from "vue-router";
import { api } from "@/api";
import UstBar from "@/components/UstBar.vue";
import YuklemeDurumu from "@/components/YuklemeDurumu.vue";
import OneriGecmisi from "@/OneriGecmisi.vue";
import { tamamlananOzeti } from "@/ogrenci/gecmis";
import AktifDonemYok from "@/plan/AktifDonemYok.vue";
import HaftalikPano from "@/plan/HaftalikPano.vue";
import KuralMesajlari from "@/plan/KuralMesajlari.vue";
import { planVerisiGetir } from "@/plan/plan-verisi";
import PlanOzeti from "@/plan/PlanOzeti.vue";
import type { Ogrenci } from "@/tipler";
import { veriGetir } from "@/veri";

const rota = useRoute();
const yonlendirme = useRouter();
const { veri: ogrenciler, hata: listeHatasi, yenile: listeyiYenile } = veriGetir(() => api<Ogrenci[]>("/ogrenciler"));

const ogrenci = computed(() => ogrenciler.value?.find(({ id }) => id === Number(rota.params.ogrenciId)));
// Adreste geçerli öğrenci yoksa listedeki ilk öğrenci açılır.
watchEffect(() => {
  const ilk = ogrenciler.value?.[0];
  if (ilk && !ogrenci.value && rota.path.startsWith("/danisman")) void yonlendirme.replace(`/danisman/${ilk.id}`);
});

const { veri, hata, yenile } = veriGetir(
  async () => ({ planVerisi: ogrenci.value ? await planVerisiGetir(ogrenci.value.id) : null }),
  () => ogrenci.value?.id,
);
const planVerisi = computed(() => veri.value?.planVerisi);
const tamamlanan = computed(() => tamamlananOzeti(planVerisi.value?.kayitlar ?? []));
const planDersleri = computed(() =>
  (planVerisi.value?.plan.dersler ?? []).flatMap(
    ({ kod }) => planVerisi.value!.dersler.find((ders) => ders.kod === kod) ?? [],
  ),
);
</script>

<template>
  <UstBar>
    <template #kisi><strong>Danışman</strong></template>
  </UstBar>
  <main class="mx-auto max-w-[1180px] space-y-5 px-4 py-7 sm:px-7">
    <header class="space-y-1">
      <h1 class="text-[30px] sm:text-[36px]">Danışman görünümü</h1>
      <p><strong>Salt okunur.</strong> Plan ve kararlar buradan değiştirilemez.</p>
    </header>

    <YuklemeDurumu v-if="!ogrenciler || listeHatasi" :hata="listeHatasi" @tekrar="listeyiYenile" />
    <p v-else-if="ogrenciler.length === 0" class="rounded-lg bg-card p-5">Henüz demo öğrenci yok.</p>
    <div v-else class="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
      <nav aria-label="Öğrenciler" class="rounded-lg bg-card p-3">
        <ul class="flex gap-1 overflow-x-auto lg:block lg:space-y-1">
          <li v-for="{ id, takma_ad } in ogrenciler" :key="id" class="shrink-0">
            <RouterLink
              :to="`/danisman/${id}`"
              class="flex min-h-11 items-center rounded-full px-4 font-semibold transition-colors duration-[120ms] ease-out hover:bg-muted aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
            >
              <span class="max-w-44 truncate">{{ takma_ad }}</span>
            </RouterLink>
          </li>
        </ul>
      </nav>

      <div v-if="ogrenci" class="space-y-5">
        <section aria-labelledby="ogrenci-baslik" class="space-y-2 rounded-lg bg-card p-5 break-words">
          <h2 id="ogrenci-baslik" class="text-[22px]">{{ ogrenci.takma_ad }} · {{ ogrenci.seviye }}. sınıf</h2>
          <p><strong>Hedef:</strong> {{ ogrenci.hedef }}</p>
          <p v-if="planVerisi">
            <strong>Tamamlanan:</strong> {{ tamamlanan.akts }} AKTS, {{ tamamlanan.dersSayisi }} ders
            <template v-if="tamamlanan.dersSayisi">({{ [...tamamlanan.kodlar].join(", ") }})</template>
          </p>
        </section>

        <YuklemeDurumu v-if="!veri || hata" :hata="hata" @tekrar="yenile" />
        <AktifDonemYok v-else-if="!planVerisi" />
        <template v-else>
          <KuralMesajlari :dogrulama="planVerisi.plan.dogrulama" />
          <section aria-labelledby="plan-baslik" class="space-y-4 rounded-lg bg-card p-5">
            <h2 id="plan-baslik" class="text-[22px]">Dönem planı · {{ planVerisi.donem.ad }}</h2>
            <PlanOzeti :dogrulama="planVerisi.plan.dogrulama" :ders-sayisi="planDersleri.length" />
            <HaftalikPano v-if="planDersleri.length" :dersler="planDersleri" :dogrulama="planVerisi.plan.dogrulama" salt-okunur />
          </section>
        </template>
        <OneriGecmisi :ogrenci-id="ogrenci.id" :baslik-duzeyi="2" />
      </div>
    </div>
  </main>
</template>
