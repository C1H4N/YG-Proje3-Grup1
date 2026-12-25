<script setup lang="ts">
import { computed, ref } from "vue";
import { toast } from "vue-sonner";
import { api, hataMesaji } from "@/api";
import SilmeOnayi from "@/components/SilmeOnayi.vue";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DONEM_TIPI_ADI, KATEGORI_ADI, dersSaati, type Ders } from "@/tipler";
import { dersAra } from "@/ders-arama";
import DersFormu from "./DersFormu.vue";

const props = defineProps<{ dersler: Ders[] }>();
const emit = defineEmits<{ degisti: [] }>();

const arama = ref("");
const bulunanlar = computed(() => dersAra(props.dersler, arama.value));
/** "yeni": boş form, ders: düzenleme, null: form kapalı */
const formdaki = ref<Ders | "yeni" | null>(null);
const silinecek = ref<Ders | null>(null);

function kaydedildi(ders: Ders) {
  formdaki.value = null;
  toast.success(`${ders.kod} kaydedildi.`);
  emit("degisti");
}

async function sil() {
  const ders = silinecek.value!;
  silinecek.value = null;
  try {
    await api(`/dersler/${ders.id}`, "DELETE");
    toast.success(`${ders.kod} silindi.`);
    emit("degisti");
  } catch (hata) {
    toast.error(`Hata: ${hataMesaji(hata)}`);
  }
}
</script>

<template>
  <section aria-label="Dersler" class="space-y-3 rounded-lg bg-card p-5">
    <div class="flex flex-wrap gap-3">
      <Input v-model="arama" type="search" aria-label="Ders ara" placeholder="Ders kodu ya da adı ara" class="flex-1 basis-56" />
      <Button @click="formdaki = 'yeni'">Yeni ders</Button>
    </div>
    <p role="status" class="text-sm text-muted-foreground">{{ bulunanlar.length }} ders</p>
    <ul class="divide-y divide-border">
      <li v-for="ders in bulunanlar" :key="ders.id" class="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 py-3">
        <div class="min-w-0 flex-1 basis-64">
          <p><strong>{{ ders.kod }}</strong> {{ ders.ad }}</p>
          <p class="text-sm text-muted-foreground">
            {{ ders.akts }} AKTS · {{ DONEM_TIPI_ADI[ders.donem_tipi] }} · {{ KATEGORI_ADI[ders.kategori] }} ·
            {{ dersSaati(ders) }}
            <template v-if="ders.onkosul_kodlari.length"> · Ön koşul: {{ ders.onkosul_kodlari.join(", ") }}</template>
          </p>
        </div>
        <div class="flex gap-2">
          <Button variant="secondary" :aria-label="`${ders.kod} dersini düzenle`" @click="formdaki = ders">Düzenle</Button>
          <Button variant="outline" :aria-label="`${ders.kod} dersini sil`" @click="silinecek = ders">Sil</Button>
        </div>
      </li>
    </ul>
    <p v-if="bulunanlar.length === 0">{{ arama ? "Aramaya uyan ders yok." : "Katalogda henüz ders yok." }}</p>

    <DersFormu
      v-if="formdaki"
      :ders="formdaki === 'yeni' ? null : formdaki"
      :katalog="dersler"
      @kaydedildi="kaydedildi"
      @kapat="formdaki = null"
    />
    <SilmeOnayi :ad="silinecek && `${silinecek.kod} ${silinecek.ad}`" @sil="sil" @kapat="silinecek = null" />
  </section>
</template>
