<script setup lang="ts">
// Haftalık pano (DESIGN.md, 8. bölüm). Masaüstünde gün ve saat ızgarası, mobilde güne göre sıralı liste.
import { computed } from "vue";
import { Button } from "@/components/ui/button";
import { GUN_ADI, GUN_KISA, dersSaati, type Ders, type Dogrulama, type Gun } from "@/tipler";
import { gunuYerlestir, saatAraligi } from "./pano-yerlesimi";

const props = defineProps<{ dersler: Ders[]; dogrulama: Dogrulama; saltOkunur?: boolean }>();
defineEmits<{ cikar: [kod: string] }>();

const SAAT_YUKSEKLIGI = 52;
const GUNLER = Object.keys(GUN_ADI) as Gun[];

const aralik = computed(() => saatAraligi(props.dersler));
const saatler = computed(() =>
  Array.from({ length: aralik.value.son - aralik.value.ilk }, (_, sira) => aralik.value.ilk + sira),
);
const gunler = computed(() => GUNLER.map((gun) => ({ gun, yerler: gunuYerlestir(props.dersler, gun) })));
const saatsizler = computed(() => props.dersler.filter((ders) => !ders.gun));
const sirali = computed(() => [...gunler.value.flatMap(({ yerler }) => yerler.map(({ ders }) => ders)), ...saatsizler.value]);

// KR-03 bütün planla ilgilidir; tek tek dersleri hatalı göstermez.
const hatalilar = computed(
  () => new Set(props.dogrulama.hatalar.filter(({ kural_id }) => kural_id !== "KR-03").flatMap((bulgu) => bulgu.ders_kodlari)),
);
const cakisanlar = computed(
  () => new Set(props.dogrulama.hatalar.filter(({ kural_id }) => kural_id === "KR-06").flatMap((bulgu) => bulgu.ders_kodlari)),
);

const tepe = (dk: number) => `${((dk - aralik.value.ilk * 60) / 60) * SAAT_YUKSEKLIGI}px`;
</script>

<template>
  <div>
    <p v-if="dersler.length === 0">Planda henüz ders yok.</p>

    <div class="hidden md:grid md:grid-cols-[44px_repeat(5,minmax(0,1fr))] md:gap-x-1">
      <div aria-hidden="true" class="pt-8 text-sm text-muted-foreground">
        <div v-for="saat in saatler" :key="saat" :style="{ height: `${SAAT_YUKSEKLIGI}px` }">
          {{ String(saat).padStart(2, "0") }}:00
        </div>
      </div>
      <section v-for="{ gun, yerler } in gunler" :key="gun" :aria-label="GUN_ADI[gun]">
        <h3 class="flex h-8 items-start justify-center text-base">{{ GUN_KISA[gun] }}</h3>
        <TransitionGroup
          tag="ul"
          name="ders"
          class="relative"
          :style="{
            height: `${saatler.length * SAAT_YUKSEKLIGI}px`,
            backgroundImage: `repeating-linear-gradient(var(--border) 0 1px, transparent 1px ${SAAT_YUKSEKLIGI}px)`,
          }"
        >
          <li
            v-for="yer in yerler"
            :key="yer.ders.kod"
            class="absolute overflow-hidden rounded-md border-2 py-1 text-sm"
            :class="[
              hatalilar.has(yer.ders.kod)
                ? 'border-destructive bg-destructive-soft text-destructive'
                : 'border-border bg-muted',
              yer.sutunSayisi > 1 ? 'px-0.5 text-center tracking-tight' : 'px-2',
            ]"
            :style="{
              top: `calc(${tepe(yer.baslangic)} + 2px)`,
              height: `calc(${tepe(yer.bitis)} - ${tepe(yer.baslangic)} - 3px)`,
              left: `${(yer.sutun / yer.sutunSayisi) * 100}%`,
              width: `${100 / yer.sutunSayisi}%`,
            }"
          >
            <strong class="block">{{ yer.ders.kod }}</strong>
            <span v-if="hatalilar.has(yer.ders.kod)" class="block">Hatalı</span>
            <span v-else class="block">{{ yer.ders.akts }} AKTS</span>
            <span class="sr-only">{{ yer.ders.ad }}, {{ yer.ders.baslangic }}-{{ yer.ders.bitis }}</span>
          </li>
        </TransitionGroup>
      </section>
    </div>
    <p v-if="saatsizler.length" class="mt-3 hidden md:block">
      <strong>Saati belli değil:</strong>
      {{ saatsizler.map((ders) => `${ders.kod} (${ders.akts} AKTS${hatalilar.has(ders.kod) ? ", hatalı" : ""})`).join(", ") }}
    </p>

    <ul class="divide-y divide-border md:hidden">
      <li v-for="ders in sirali" :key="ders.kod" class="flex items-center justify-between gap-3 py-3">
        <div class="min-w-0" :class="{ 'text-destructive': hatalilar.has(ders.kod) }">
          <p>
            <strong>{{ ders.kod }}</strong> {{ ders.ad }}<template v-if="hatalilar.has(ders.kod)"> · Hatalı</template>
          </p>
          <p class="text-sm">
            {{ dersSaati(ders) }} · {{ ders.akts }} AKTS<template v-if="cakisanlar.has(ders.kod)"> · çakışıyor</template>
          </p>
        </div>
        <Button v-if="!saltOkunur" variant="outline" :aria-label="`${ders.kod} dersini plandan çıkar`" @click="$emit('cikar', ders.kod)">
          Çıkar
        </Button>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.ders-enter-active {
  transition:
    transform 200ms var(--ease-out),
    opacity 200ms var(--ease-out);
}
.ders-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
