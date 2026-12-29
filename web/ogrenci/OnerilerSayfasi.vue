<script setup lang="ts">
// E7: öğrencinin öneri geçmişi (FR-08, FR-10). "Yeni öneri iste" düğmesi #15 ile eklenecek.
import OneriGecmisi from "@/OneriGecmisi.vue";
import type { Ogrenci } from "@/tipler";

defineProps<{ ogrenci: Ogrenci }>();
defineEmits<{ profilDegisti: [] }>();
</script>

<template>
  <OneriGecmisi :ogrenci-id="ogrenci.id" :baslik-duzeyi="1" />
</template>
