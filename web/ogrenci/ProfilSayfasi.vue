<script setup lang="ts">
// E3: akademik profil (FR-01)
import { ref } from "vue";
import { toast } from "vue-sonner";
import { api } from "@/api";
import { Button } from "@/components/ui/button";
import { formKaydi } from "@/form";
import type { Ogrenci } from "@/tipler";
import ProfilAlanlari from "./ProfilAlanlari.vue";
import { profilFormu } from "./profil-formu";

const props = defineProps<{ ogrenci: Ogrenci }>();
const emit = defineEmits<{ profilDegisti: [] }>();

const form = ref(profilFormu(props.ogrenci));
const { hatalar, genelHata, kaydediliyor, kaydet } = formKaydi();

const gonder = () =>
  kaydet(async () => {
    form.value = profilFormu(await api<Ogrenci>(`/ogrenciler/${props.ogrenci.id}`, "PUT", form.value));
    toast.success("Profil kaydedildi.");
    emit("profilDegisti");
  });
function vazgec() {
  form.value = profilFormu(props.ogrenci);
  hatalar.value = {};
  genelHata.value = "";
}
</script>

<template>
  <h1 class="text-[30px] sm:text-[36px]">Akademik profil</h1>
  <div class="grid grid-cols-[minmax(0,1fr)] items-start gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
    <form novalidate class="space-y-4 rounded-lg bg-card p-5" @submit.prevent="gonder">
      <ProfilAlanlari v-model="form" :hatalar="hatalar" />
      <p v-if="genelHata" role="alert" class="rounded-md bg-destructive-soft p-3 text-destructive">
        Hata: {{ genelHata }} Eski bilgiler değişmedi.
      </p>
      <div class="flex flex-wrap gap-3">
        <Button type="submit" :disabled="kaydediliyor">{{ kaydediliyor ? "Kaydediliyor…" : "Kaydet" }}</Button>
        <Button type="button" variant="outline" @click="vazgec">Vazgeç</Button>
      </div>
    </form>
    <section aria-labelledby="kullanim-baslik" class="space-y-2 rounded-lg bg-card p-5">
      <h2 id="kullanim-baslik" class="text-[22px]">Bu bilgi nerede kullanılır?</h2>
      <p>AI önerisi istediğinde sınıfın ve hedefin AI servisine gönderilir. Takma adın gönderilmez.</p>
    </section>
  </div>
</template>
