<script setup lang="ts">
import { computed, reactive } from "vue";
import { api } from "@/api";
import FormAlani from "@/components/FormAlani.vue";
import FormPenceresi from "@/components/FormPenceresi.vue";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { formKaydi } from "@/form";
import { DONEM_TIPI_ADI, GUN_ADI, KATEGORI_ADI, type Ders } from "@/tipler";

const props = defineProps<{ ders: Ders | null; katalog: Ders[] }>();
const emit = defineEmits<{ kaydedildi: [ders: Ders]; kapat: [] }>();

const form = reactive({
  kod: props.ders?.kod ?? "",
  ad: props.ders?.ad ?? "",
  akts: props.ders?.akts ?? ("" as number | string),
  donem_tipi: props.ders?.donem_tipi ?? "GUZ",
  kategori: props.ders?.kategori ?? "cekirdek",
  gun: props.ders?.gun ?? "",
  baslangic: props.ders?.baslangic ?? "",
  bitis: props.ders?.bitis ?? "",
  onkosul_kodlari: [...(props.ders?.onkosul_kodlari ?? [])],
  etiketler: props.ders?.etiketler.join(", ") ?? "",
});
const onkosulAdaylari = computed(() => props.katalog.filter((ders) => ders.id !== props.ders?.id));
const { hatalar, genelHata, kaydediliyor, kaydet } = formKaydi();

const gonder = () =>
  kaydet(async () => {
    const govde = {
      ...form,
      kod: form.kod.trim().toLocaleUpperCase("en"),
      akts: form.akts === "" ? null : Number(form.akts),
      gun: form.gun || null,
      baslangic: (form.gun && form.baslangic) || null,
      bitis: (form.gun && form.bitis) || null,
      etiketler: form.etiketler
        .split(",")
        .map((etiket) => etiket.trim())
        .filter(Boolean),
    };
    emit(
      "kaydedildi",
      props.ders ? await api<Ders>(`/dersler/${props.ders.id}`, "PUT", govde) : await api<Ders>("/dersler", "POST", govde),
    );
  });
</script>

<template>
  <FormPenceresi
    :baslik="ders ? `${ders.kod} dersini düzenle` : 'Yeni ders'"
    aciklama="Kural doğrulayıcı AKTS, dönem, saat ve ön koşul bilgilerini kullanır."
    :genel-hata="genelHata"
    :kaydediliyor="kaydediliyor"
    @kaydet="gonder"
    @kapat="emit('kapat')"
  >
    <div class="grid gap-4 sm:grid-cols-[1fr_2fr]">
      <FormAlani v-slot="{ alan }" etiket="Ders kodu" ipucu="Örnek: YAZ201" :hata="hatalar.kod">
        <Input v-bind="alan" v-model="form.kod" autocomplete="off" class="uppercase" />
      </FormAlani>
      <FormAlani v-slot="{ alan }" etiket="Ders adı" :hata="hatalar.ad">
        <Input v-bind="alan" v-model="form.ad" autocomplete="off" />
      </FormAlani>
    </div>
    <div class="grid gap-4 sm:grid-cols-3">
      <FormAlani v-slot="{ alan }" etiket="AKTS" :hata="hatalar.akts">
        <Input v-bind="alan" v-model="form.akts" type="number" min="1" max="30" />
      </FormAlani>
      <FormAlani v-slot="{ alan }" etiket="Açıldığı dönem" :hata="hatalar.donem_tipi">
        <NativeSelect v-bind="alan" v-model="form.donem_tipi">
          <NativeSelectOption v-for="(ad, kod) in DONEM_TIPI_ADI" :key="kod" :value="kod">{{ ad }}</NativeSelectOption>
        </NativeSelect>
      </FormAlani>
      <FormAlani v-slot="{ alan }" etiket="Kategori" :hata="hatalar.kategori">
        <NativeSelect v-bind="alan" v-model="form.kategori">
          <NativeSelectOption v-for="(ad, kod) in KATEGORI_ADI" :key="kod" :value="kod">{{ ad }}</NativeSelectOption>
        </NativeSelect>
      </FormAlani>
    </div>
    <div class="grid gap-4 sm:grid-cols-3">
      <FormAlani v-slot="{ alan }" etiket="Gün" :hata="hatalar.gun">
        <NativeSelect v-bind="alan" v-model="form.gun">
          <NativeSelectOption value="">Belli değil</NativeSelectOption>
          <NativeSelectOption v-for="(ad, kod) in GUN_ADI" :key="kod" :value="kod">{{ ad }}</NativeSelectOption>
        </NativeSelect>
      </FormAlani>
      <FormAlani v-slot="{ alan }" etiket="Başlangıç" :hata="hatalar.baslangic">
        <Input v-bind="alan" v-model="form.baslangic" type="time" :disabled="!form.gun" />
      </FormAlani>
      <FormAlani v-slot="{ alan }" etiket="Bitiş" :hata="hatalar.bitis">
        <Input v-bind="alan" v-model="form.bitis" type="time" :disabled="!form.gun" />
      </FormAlani>
    </div>
    <fieldset :aria-describedby="hatalar.onkosul_kodlari ? 'onkosul-hatasi' : undefined" class="min-w-0 space-y-1">
      <legend class="font-semibold">Ön koşullar</legend>
      <div class="max-h-44 overflow-y-auto rounded-md border border-input px-3">
        <label v-for="aday in onkosulAdaylari" :key="aday.id" class="flex min-h-11 cursor-pointer items-center gap-3">
          <input v-model="form.onkosul_kodlari" type="checkbox" :value="aday.kod" class="size-5 shrink-0 accent-primary" />
          <span><strong>{{ aday.kod }}</strong> {{ aday.ad }}</span>
        </label>
        <p v-if="onkosulAdaylari.length === 0" class="py-3">Katalogda başka ders yok.</p>
      </div>
      <p v-if="hatalar.onkosul_kodlari" id="onkosul-hatasi" class="text-sm font-semibold text-destructive">
        Hata: {{ hatalar.onkosul_kodlari }}
      </p>
    </fieldset>
    <FormAlani v-slot="{ alan }" etiket="Etiketler" ipucu="Virgülle ayır. Örnek: veri, ai" :hata="hatalar.etiketler">
      <Input v-bind="alan" v-model="form.etiketler" autocomplete="off" />
    </FormAlani>
  </FormPenceresi>
</template>
