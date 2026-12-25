<script setup lang="ts">
// Açılır penceredeki formların ortak çerçevesi: başlık, genel hata, Kaydet ve Vazgeç.
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

defineProps<{ baslik: string; aciklama: string; genelHata: string; kaydediliyor: boolean }>();
defineEmits<{ kaydet: []; kapat: [] }>();
</script>

<template>
  <Dialog open @update:open="(acik) => acik || $emit('kapat')">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{{ baslik }}</DialogTitle>
        <DialogDescription>{{ aciklama }}</DialogDescription>
      </DialogHeader>
      <form novalidate class="min-w-0 space-y-4" @submit.prevent="$emit('kaydet')">
        <slot />
        <p v-if="genelHata" role="alert" class="rounded-md bg-destructive-soft p-3 text-destructive">
          Hata: {{ genelHata }}
        </p>
        <DialogFooter>
          <Button type="button" variant="outline" @click="$emit('kapat')">Vazgeç</Button>
          <Button type="submit" :disabled="kaydediliyor">{{ kaydediliyor ? "Kaydediliyor…" : "Kaydet" }}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
