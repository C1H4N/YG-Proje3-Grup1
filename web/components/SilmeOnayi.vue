<script setup lang="ts">
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

/** Silinecek kaydın adı; null ise pencere kapalıdır. */
defineProps<{ ad: string | null }>();
defineEmits<{ sil: []; kapat: [] }>();
</script>

<template>
  <AlertDialog :open="ad !== null" @update:open="(acik) => acik || $emit('kapat')">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{{ ad }} silinsin mi?</AlertDialogTitle>
        <AlertDialogDescription>Bu işlem geri alınamaz.</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Vazgeç</AlertDialogCancel>
        <!-- AlertDialogAction pencereyi tıklamadan önce kapatıp silinecek kaydı boşalttığı için kullanılmadı. -->
        <Button variant="destructive" @click="$emit('sil')">Sil</Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
