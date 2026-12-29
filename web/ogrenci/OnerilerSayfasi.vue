<script setup lang="ts">
// E7: öğrencinin öneri geçmişi (FR-08, FR-10)
import { buttonVariants } from "@/components/ui/button";
import OneriGecmisi from "@/OneriGecmisi.vue";
import type { Ogrenci } from "@/tipler";

defineProps<{ ogrenci: Ogrenci }>();
defineEmits<{ profilDegisti: [] }>();
</script>

<template>
  <OneriGecmisi :ogrenci-id="ogrenci.id" :baslik-duzeyi="1" karar-verilebilir>
    <template #eylem>
      <RouterLink to="/oneriler/yeni" :class="[buttonVariants(), 'mt-2']">Yeni öneri iste</RouterLink>
    </template>
  </OneriGecmisi>
</template>
