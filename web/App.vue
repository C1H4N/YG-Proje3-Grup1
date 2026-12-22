<script setup lang="ts">
// Geçici bağlantı sayfası. Ekranlar #10 ile eklenince kaldırılacak.
import { onMounted, ref } from "vue";

const durum = ref("Sunucuya bağlanılıyor…");

onMounted(async () => {
  try {
    const yanit = await fetch("/api/saglik");
    if (!yanit.ok) throw new Error(String(yanit.status));
    const veri: { migrasyon_sayisi: number } = await yanit.json();
    durum.value = `Sunucu ve veri tabanı çalışıyor. Uygulanan migration: ${veri.migrasyon_sayisi}`;
  } catch {
    durum.value = "Sunucuya ulaşılamadı.";
  }
});
</script>

<template>
  <main>
    <h1>Akademik Danışmanlık ve Ders Planlama</h1>
    <p role="status">{{ durum }}</p>
  </main>
</template>
