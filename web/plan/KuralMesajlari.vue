<script setup lang="ts">
import type { Dogrulama } from "@/tipler";

defineProps<{ dogrulama: Dogrulama }>();

const BASLIK: Record<string, string> = {
  "KR-01": "Ders katalogda yok",
  "KR-02": "Ön koşul eksik",
  "KR-03": "AKTS sınırı aşıldı",
  "KR-04": "Ders birden çok kez seçilmiş",
  "KR-05": "Ders daha önce tamamlanmış",
  "KR-06": "Ders saatleri çakışıyor",
  "KR-07": "Ders bu dönem açılmıyor",
  "KR-08": "Dönem yükü düşük",
};
</script>

<template>
  <ul v-if="dogrulama.hatalar.length || dogrulama.uyarilar.length" aria-label="Kural mesajları" class="grid gap-3 md:grid-cols-2">
    <li v-for="(bulgu, sira) in dogrulama.hatalar" :key="`hata-${sira}`" class="rounded-md bg-destructive-soft p-4 text-destructive">
      <strong>Hata: {{ BASLIK[bulgu.kural_id] ?? "Kural ihlali" }} ({{ bulgu.kural_id }})</strong>
      <p>{{ bulgu.mesaj }}</p>
    </li>
    <li v-for="(bulgu, sira) in dogrulama.uyarilar" :key="`uyari-${sira}`" class="rounded-md bg-warning-soft p-4 text-warning">
      <strong>Uyarı: {{ BASLIK[bulgu.kural_id] ?? "Dikkat" }} ({{ bulgu.kural_id }})</strong>
      <p>{{ bulgu.mesaj }}</p>
    </li>
  </ul>
</template>
