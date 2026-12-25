<script setup lang="ts">
// AKTS toplamı ve kural durumu. Durum renkle birlikte her zaman yazıyla da söylenir (NFR-01.2).
import NumberFlow from "@number-flow/vue";
import { computed } from "vue";
import type { Dogrulama } from "@/tipler";

const props = defineProps<{ dogrulama: Dogrulama; dersSayisi: number }>();

const sayilar = computed(() =>
  [
    props.dogrulama.hatalar.length && `${props.dogrulama.hatalar.length} hata`,
    props.dogrulama.uyarilar.length && `${props.dogrulama.uyarilar.length} uyarı`,
  ]
    .filter(Boolean)
    .join(", "),
);
</script>

<template>
  <div role="status">
    <p class="font-heading text-[36px] leading-[1.1] font-bold sm:text-[44px]">
      <NumberFlow :value="dogrulama.toplam_akts" locales="tr" :transform-timing="{ duration: 300, easing: 'ease-out' }" />
      / {{ dogrulama.maksimum_akts }} AKTS
    </p>
    <p v-if="dersSayisi === 0" class="mt-1">Henüz ders seçilmedi.</p>
    <p v-else class="mt-1 flex flex-wrap items-center gap-2">
      <span
        class="rounded-sm px-2 py-1 text-sm font-semibold"
        :class="dogrulama.gecerli ? 'bg-foreground text-card' : 'bg-destructive text-card'"
      >
        {{ dogrulama.gecerli ? "Kurala uygun" : "Kurala uymuyor" }}
      </span>
      {{ sayilar }}
    </p>
  </div>
</template>
