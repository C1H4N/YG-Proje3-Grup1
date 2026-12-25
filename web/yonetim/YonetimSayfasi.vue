<script setup lang="ts">
// Ders ve dönem yönetimi (FR-02). Demo kullanıcı seçilmeden açılır; öğrenci verisi içermez.
import { ref } from "vue";
import { api } from "@/api";
import YuklemeDurumu from "@/components/YuklemeDurumu.vue";
import type { Ders, Donem } from "@/tipler";
import { veriGetir } from "@/veri";
import DersListesi from "./DersListesi.vue";
import DonemListesi from "./DonemListesi.vue";

const BOLUMLER = { dersler: "Dersler", donemler: "Dönemler" } as const;
const bolum = ref<keyof typeof BOLUMLER>("dersler");
const dersler = veriGetir(() => api<Ders[]>("/dersler"));
const donemler = veriGetir(() => api<Donem[]>("/donemler"));
const { veri: dersVerisi, hata: dersHatasi } = dersler;
const { veri: donemVerisi, hata: donemHatasi } = donemler;
</script>

<template>
  <main class="mx-auto max-w-[1180px] space-y-5 px-4 py-7 sm:px-7">
    <RouterLink to="/" class="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
      Başlangıç sayfası
    </RouterLink>
    <header>
      <h1 class="text-[30px] sm:text-[36px]">Ders ve dönem yönetimi</h1>
      <p>Örnek ders kataloğu ve dönemler. Buradaki değişiklik bütün öğrencilerin planını etkiler.</p>
    </header>

    <nav aria-label="Yönetim bölümleri" class="flex gap-2">
      <button
        v-for="(ad, kod) in BOLUMLER"
        :key="kod"
        type="button"
        :aria-current="bolum === kod ? 'page' : undefined"
        class="min-h-11 cursor-pointer rounded-full px-5 font-semibold transition-colors duration-[120ms] ease-out hover:bg-card aria-[current=page]:bg-card aria-[current=page]:text-accent-foreground aria-[current=page]:underline aria-[current=page]:underline-offset-4"
        @click="bolum = kod"
      >
        {{ ad }}
      </button>
    </nav>

    <template v-if="bolum === 'dersler'">
      <DersListesi v-if="dersVerisi" :dersler="dersVerisi" @degisti="dersler.yenile" />
      <YuklemeDurumu v-if="!dersVerisi || dersHatasi" :hata="dersHatasi" @tekrar="dersler.yenile" />
    </template>
    <template v-else>
      <DonemListesi v-if="donemVerisi" :donemler="donemVerisi" @degisti="donemler.yenile" />
      <YuklemeDurumu v-if="!donemVerisi || donemHatasi" :hata="donemHatasi" @tekrar="donemler.yenile" />
    </template>
  </main>
</template>
