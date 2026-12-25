<script setup lang="ts">
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

defineProps<{ acik: boolean }>();
defineEmits<{ cevap: [ayril: boolean] }>();
</script>

<template>
  <AlertDialog :open="acik" @update:open="(yeni) => yeni || $emit('cevap', false)">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Değişiklikler kaydedilmedi</AlertDialogTitle>
        <AlertDialogDescription>Şimdi ayrılırsan plandaki son değişiklikler kaybolur.</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <Button variant="outline" @click="$emit('cevap', true)">Kaydetmeden ayrıl</Button>
        <Button @click="$emit('cevap', false)">Planda kal</Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
