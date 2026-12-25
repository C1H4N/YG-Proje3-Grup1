<script setup lang="ts">
import { reactive } from "vue";
import { api } from "@/api";
import FormAlani from "@/components/FormAlani.vue";
import FormPenceresi from "@/components/FormPenceresi.vue";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { formKaydi } from "@/form";
import { DONEM_DURUMU_ADI, type Donem } from "@/tipler";

const props = defineProps<{ donem: Donem | null }>();
const emit = defineEmits<{ kaydedildi: [donem: Donem]; kapat: [] }>();

const form = reactive({
  yil: props.donem?.yil ?? ("" as number | string),
  tip: props.donem?.tip ?? "GUZ",
  ad: props.donem?.ad ?? "",
  durum: props.donem?.durum ?? "gelecek",
});
const { hatalar, genelHata, kaydediliyor, kaydet } = formKaydi();

const gonder = () =>
  kaydet(async () => {
    const govde = { ...form, yil: form.yil === "" ? null : Number(form.yil) };
    emit(
      "kaydedildi",
      props.donem
        ? await api<Donem>(`/donemler/${props.donem.id}`, "PUT", govde)
        : await api<Donem>("/donemler", "POST", govde),
    );
  });
</script>

<template>
  <FormPenceresi
    :baslik="donem ? `${donem.ad} dönemini düzenle` : 'Yeni dönem'"
    aciklama="Dönem kodu, yıl ve dönem tipinden üretilir. Örnek: 2026-GUZ"
    :genel-hata="genelHata"
    :kaydediliyor="kaydediliyor"
    @kaydet="gonder"
    @kapat="emit('kapat')"
  >
    <div class="grid gap-4 sm:grid-cols-2">
      <FormAlani v-slot="{ alan }" etiket="Yıl" ipucu="Dönemin başladığı takvim yılı" :hata="hatalar.yil">
        <Input v-bind="alan" v-model="form.yil" type="number" min="2000" max="2100" />
      </FormAlani>
      <FormAlani v-slot="{ alan }" etiket="Dönem tipi" :hata="hatalar.tip">
        <NativeSelect v-bind="alan" v-model="form.tip">
          <NativeSelectOption value="GUZ">Güz</NativeSelectOption>
          <NativeSelectOption value="BAHAR">Bahar</NativeSelectOption>
        </NativeSelect>
      </FormAlani>
      <FormAlani v-slot="{ alan }" etiket="Dönem adı" ipucu="Örnek: 2026-2027 Güz" :hata="hatalar.ad">
        <Input v-bind="alan" v-model="form.ad" autocomplete="off" />
      </FormAlani>
      <FormAlani v-slot="{ alan }" etiket="Durum" :hata="hatalar.durum">
        <NativeSelect v-bind="alan" v-model="form.durum">
          <NativeSelectOption v-for="(ad, kod) in DONEM_DURUMU_ADI" :key="kod" :value="kod">{{ ad }}</NativeSelectOption>
        </NativeSelect>
      </FormAlani>
    </div>
  </FormPenceresi>
</template>
