<script setup lang="ts">
// Veri gelene kadar yükleniyor yazısını, gelmezse hata mesajını gösterir.
import { Button } from "@/components/ui/button";

defineProps<{ hata: string }>();
defineEmits<{ tekrar: [] }>();
</script>

<template>
  <div v-if="hata" role="alert" class="space-y-3 rounded-lg bg-destructive-soft p-5 text-destructive">
    <p>Hata: {{ hata }}</p>
    <Button variant="outline" @click="$emit('tekrar')">Tekrar dene</Button>
  </div>
  <p v-else role="status">Yükleniyor…</p>
</template>
