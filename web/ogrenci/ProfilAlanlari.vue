<script setup lang="ts">
// Profil düzenleme ve yeni demo öğrenci formlarının ortak alanları (FR-01)
import FormAlani from "@/components/FormAlani.vue";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import type { ProfilFormu } from "./profil-formu";

const form = defineModel<ProfilFormu>({ required: true });
defineProps<{ hatalar: Record<string, string> }>();
</script>

<template>
  <FormAlani v-slot="{ alan }" etiket="Takma ad" ipucu="Gerçek ad ya da öğrenci numarası yazma." :hata="hatalar.takma_ad">
    <Input v-bind="alan" v-model="form.takma_ad" maxlength="40" autocomplete="off" />
  </FormAlani>
  <FormAlani v-slot="{ alan }" etiket="Sınıf" :hata="hatalar.seviye">
    <NativeSelect v-bind="alan" v-model="form.seviye">
      <NativeSelectOption v-for="sinif in 4" :key="sinif" :value="sinif">{{ sinif }}. sınıf</NativeSelectOption>
    </NativeSelect>
  </FormAlani>
  <FormAlani
    v-slot="{ alan }"
    etiket="Akademik hedef"
    :ipucu="`${form.hedef.length} / 300 karakter. Kişisel bilgi yazma.`"
    :hata="hatalar.hedef"
  >
    <Textarea v-bind="alan" v-model="form.hedef" maxlength="300" />
  </FormAlani>
</template>
