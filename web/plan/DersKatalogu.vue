<script setup lang="ts">
import { computed, ref } from "vue";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { dersAra } from "@/ders-arama";
import { DONEM_TIPI_ADI, dersSaati, type Ders, type Dogrulama, type DonemTipi } from "@/tipler";
import { dersBulgulari } from "./ders-bulgulari";

const props = defineProps<{
  dersler: Ders[];
  donemTipi: DonemTipi;
  secilen: string[];
  tamamlanan: Set<string>;
  dogrulama: Dogrulama;
}>();
defineEmits<{ degistir: [kod: string] }>();

const arama = ref("");
const satirlar = computed(() =>
  dersAra(props.dersler, arama.value).map((ders) => ({
    ders,
    bulgular: dersBulgulari(ders.kod, props.secilen, props.dogrulama),
  })),
);

const buDonemAcik = (ders: Ders) => ders.donem_tipi === "IKISI" || ders.donem_tipi === props.donemTipi;
const onkosulMetni = (ders: Ders) =>
  ders.onkosul_kodlari.map((kod) => (props.tamamlanan.has(kod) ? kod : `${kod} (eksik)`)).join(", ");
</script>

<template>
  <section aria-labelledby="katalog-baslik" class="space-y-3 rounded-lg bg-card p-5">
    <h2 id="katalog-baslik" class="text-[22px]">Ders kataloğu</h2>
    <Input v-model="arama" type="search" aria-label="Ders ara" placeholder="Ders kodu ya da adı ara" />
    <ul class="divide-y divide-border">
      <li v-for="{ ders, bulgular } in satirlar" :key="ders.id" class="flex flex-wrap items-center justify-between gap-3 py-3">
        <div class="min-w-0 flex-1">
          <p><strong>{{ ders.kod }}</strong> {{ ders.ad }}</p>
          <p class="text-sm text-muted-foreground">
            {{ ders.akts }} AKTS · {{ dersSaati(ders) }}
            <template v-if="ders.onkosul_kodlari.length"> · Ön koşul: {{ onkosulMetni(ders) }}</template>
            <template v-if="!buDonemAcik(ders)"> · Yalnızca {{ DONEM_TIPI_ADI[ders.donem_tipi].toLowerCase() }} dönemi</template>
            <template v-if="tamamlanan.has(ders.kod)"> · Tamamlandı</template>
          </p>
        </div>
        <Button
          :variant="secilen.includes(ders.kod) ? 'outline' : 'secondary'"
          :aria-label="secilen.includes(ders.kod) ? `${ders.kod} dersini plandan çıkar` : `${ders.kod} dersini plana ekle`"
          @click="$emit('degistir', ders.kod)"
        >
          {{ secilen.includes(ders.kod) ? "Çıkar" : "Ekle" }}
        </Button>
        <!-- Sayfanın üstündeki mesaj mobilde ekran dışında kaldığı için dersin altında da yazar (#44). -->
        <div v-if="bulgular.hatalar.length || bulgular.uyarilar.length" class="basis-full space-y-2 text-sm">
          <p v-for="bulgu in bulgular.hatalar" :key="bulgu.mesaj" class="rounded-md bg-destructive-soft p-3 text-destructive">
            <strong>Hata:</strong> {{ bulgu.mesaj }}
          </p>
          <p v-for="bulgu in bulgular.uyarilar" :key="bulgu.mesaj" class="rounded-md bg-warning-soft p-3 text-warning">
            <strong>Uyarı:</strong> {{ bulgu.mesaj }}
          </p>
        </div>
      </li>
    </ul>
    <p v-if="satirlar.length === 0" role="status">{{ arama ? "Aramaya uyan ders yok." : "Katalogda henüz ders yok." }}</p>
  </section>
</template>
