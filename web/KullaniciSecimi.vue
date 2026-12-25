<script setup lang="ts">
// E1: demo kullanıcı seçimi. Giriş ve parola yoktur (KK-03).
import { ref } from "vue";
import { useRouter } from "vue-router";
import { api } from "@/api";
import FormPenceresi from "@/components/FormPenceresi.vue";
import YuklemeDurumu from "@/components/YuklemeDurumu.vue";
import { Button } from "@/components/ui/button";
import { formKaydi } from "@/form";
import ProfilAlanlari from "@/ogrenci/ProfilAlanlari.vue";
import { profilFormu } from "@/ogrenci/profil-formu";
import { kullaniciSec } from "@/oturum";
import type { Ogrenci } from "@/tipler";
import { veriGetir } from "@/veri";

const yonlendirme = useRouter();
const { veri: ogrenciler, hata, yenile } = veriGetir(() => api<Ogrenci[]>("/ogrenciler"));

function ogrenciSec(ogrenci: Ogrenci) {
  kullaniciSec(`ogrenci:${ogrenci.id}`);
  void yonlendirme.push("/pano");
}
function danismanSec() {
  kullaniciSec("danisman");
  void yonlendirme.push("/danisman");
}

const formAcik = ref(false);
const form = ref(profilFormu());
const { hatalar, genelHata, kaydediliyor, kaydet } = formKaydi();

function formuAc() {
  form.value = profilFormu();
  hatalar.value = {};
  genelHata.value = "";
  formAcik.value = true;
}
const ekle = () => kaydet(async () => ogrenciSec(await api<Ogrenci>("/ogrenciler", "POST", form.value)));
</script>

<template>
  <main class="mx-auto max-w-[1180px] space-y-5 px-4 py-7 sm:px-7">
    <header class="space-y-1">
      <h1 class="text-[30px] sm:text-[36px]">Kim olarak devam edeceksin?</h1>
      <p>Bu bir demodur. Giriş ve parola yoktur, bütün kişiler hayalidir.</p>
    </header>

    <div class="grid grid-cols-[minmax(0,1fr)] items-start gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <section aria-labelledby="ogrenci-baslik" class="rounded-lg bg-card p-5">
        <h2 id="ogrenci-baslik" class="text-[22px]">Öğrenci</h2>
        <YuklemeDurumu v-if="!ogrenciler || hata" :hata="hata" class="mt-3" @tekrar="yenile" />
        <template v-else>
          <p v-if="ogrenciler.length === 0" class="mt-3">Henüz demo öğrenci yok. Yeni bir tane ekleyebilirsin.</p>
          <ul class="divide-y divide-border">
            <li v-for="ogrenci in ogrenciler" :key="ogrenci.id" class="flex items-center justify-between gap-4 py-3">
              <div class="min-w-0 break-words">
                <p><strong>{{ ogrenci.takma_ad }}</strong> · {{ ogrenci.seviye }}. sınıf</p>
                <p class="text-sm text-muted-foreground">{{ ogrenci.hedef }}</p>
              </div>
              <Button variant="secondary" :aria-label="`${ogrenci.takma_ad} olarak devam et`" @click="ogrenciSec(ogrenci)">Seç</Button>
            </li>
          </ul>
          <Button variant="outline" class="mt-3" @click="formuAc">Yeni demo öğrenci</Button>
        </template>
      </section>

      <section aria-labelledby="danisman-baslik" class="space-y-3 rounded-lg bg-card p-5">
        <h2 id="danisman-baslik" class="text-[22px]">Akademik danışman</h2>
        <p>Öğrencilerin planını yalnızca görüntüler, değiştiremez.</p>
        <Button variant="secondary" @click="danismanSec">Danışman olarak devam et</Button>
      </section>
    </div>

    <RouterLink to="/yonetim" class="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
      Ders ve dönem yönetimi
    </RouterLink>

    <FormPenceresi
      v-if="formAcik"
      baslik="Yeni demo öğrenci"
      aciklama="Hayalî bir öğrenci oluştur. Kaydedince bu öğrenciyle devam edersin."
      :genel-hata="genelHata"
      :kaydediliyor="kaydediliyor"
      @kaydet="ekle"
      @kapat="formAcik = false"
    >
      <ProfilAlanlari v-model="form" :hatalar="hatalar" />
    </FormPenceresi>
  </main>
</template>
