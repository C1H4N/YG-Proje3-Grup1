<script setup lang="ts">
import { ref } from "vue";
import { toast } from "vue-sonner";
import { api, hataMesaji } from "@/api";
import SilmeOnayi from "@/components/SilmeOnayi.vue";
import { Button } from "@/components/ui/button";
import { DONEM_DURUMU_ADI, type Donem } from "@/tipler";
import DonemFormu from "./DonemFormu.vue";

defineProps<{ donemler: Donem[] }>();
const emit = defineEmits<{ degisti: [] }>();

/** "yeni": boş form, dönem: düzenleme, null: form kapalı */
const formdaki = ref<Donem | "yeni" | null>(null);
const silinecek = ref<Donem | null>(null);

function kaydedildi(donem: Donem) {
  formdaki.value = null;
  toast.success(`${donem.ad} kaydedildi.`);
  emit("degisti");
}

async function sil() {
  const donem = silinecek.value!;
  silinecek.value = null;
  try {
    await api(`/donemler/${donem.id}`, "DELETE");
    toast.success(`${donem.ad} silindi.`);
    emit("degisti");
  } catch (hata) {
    toast.error(`Hata: ${hataMesaji(hata)}`);
  }
}
</script>

<template>
  <section aria-label="Dönemler" class="space-y-3 rounded-lg bg-card p-5">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <p>Öğrenciler aktif dönem için plan yapar. Aynı anda tek dönem aktif olabilir.</p>
      <Button @click="formdaki = 'yeni'">Yeni dönem</Button>
    </div>
    <ul class="divide-y divide-border">
      <li v-for="donem in donemler" :key="donem.id" class="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 py-3">
        <div class="min-w-0 flex-1 basis-48">
          <p><strong>{{ donem.ad }}</strong></p>
          <p class="text-sm text-muted-foreground">{{ donem.kod }}</p>
        </div>
        <p class="rounded-sm px-2 py-1 text-sm font-semibold" :class="donem.durum === 'aktif' ? 'bg-accent text-accent-foreground' : 'bg-muted'">
          {{ DONEM_DURUMU_ADI[donem.durum] }}
        </p>
        <div class="flex gap-2">
          <Button variant="secondary" :aria-label="`${donem.ad} dönemini düzenle`" @click="formdaki = donem">Düzenle</Button>
          <Button variant="outline" :aria-label="`${donem.ad} dönemini sil`" @click="silinecek = donem">Sil</Button>
        </div>
      </li>
    </ul>
    <p v-if="donemler.length === 0">Henüz dönem yok.</p>

    <DonemFormu v-if="formdaki" :donem="formdaki === 'yeni' ? null : formdaki" @kaydedildi="kaydedildi" @kapat="formdaki = null" />
    <SilmeOnayi :ad="silinecek && silinecek.ad" @sil="sil" @kapat="silinecek = null" />
  </section>
</template>
