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
  <main class="mx-auto max-w-[1180px] space-y-3 px-4 py-7 sm:px-7">
    <h1 class="text-[30px] sm:text-[36px]">Akademik Danışmanlık ve Ders Planlama</h1>
    <p role="status">{{ durum }}</p>
    <RouterLink to="/yonetim" class="font-semibold text-accent-foreground underline underline-offset-4">
      Ders ve dönem yönetimi
    </RouterLink>
  </main>
</template>
