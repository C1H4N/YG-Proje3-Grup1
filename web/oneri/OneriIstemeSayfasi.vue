<script setup lang="ts">
// E6 ve E6-hata: AI önerisi isteme. Öneri gelince kendi sayfasına geçilir; böylece yenilenince kaybolmaz.
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { api, hataMesaji } from "@/api";
import YuklemeDurumu from "@/components/YuklemeDurumu.vue";
import { Button, buttonVariants } from "@/components/ui/button";
import AktifDonemYok from "@/plan/AktifDonemYok.vue";
import { planVerisiGetir } from "@/plan/plan-verisi";
import PlanOzeti from "@/plan/PlanOzeti.vue";
import type { Ogrenci } from "@/tipler";
import { veriGetir } from "@/veri";

const props = defineProps<{ ogrenci: Ogrenci }>();
defineEmits<{ profilDegisti: [] }>();

const yonlendirme = useRouter();
const { veri, hata, yenile } = veriGetir(async () => ({ planVerisi: await planVerisiGetir(props.ogrenci.id) }));
const planVerisi = computed(() => veri.value?.planVerisi);

const isteniyor = ref(false);
const oneriHatasi = ref("");

async function iste() {
  if (isteniyor.value) return;
  isteniyor.value = true;
  oneriHatasi.value = "";
  try {
    const { oneri_id } = await api<{ oneri_id: number }>(`/ogrenciler/${props.ogrenci.id}/oneriler`, "POST", {
      donem_id: planVerisi.value!.donem.id,
    });
    // Yanıt beklenirken başka sayfaya geçildiyse öğrenci geri çekilmez; öneri geçmişte durur.
    if (yonlendirme.currentRoute.value.path === "/oneriler/yeni") await yonlendirme.replace(`/oneriler/${oneri_id}`);
  } catch (sorun) {
    oneriHatasi.value = hataMesaji(sorun);
  } finally {
    isteniyor.value = false;
  }
}
</script>

<template>
  <header>
    <h1 class="text-[30px] sm:text-[36px]">AI ders önerisi</h1>
    <p v-if="planVerisi">{{ planVerisi.donem.ad }}</p>
  </header>

  <YuklemeDurumu v-if="!veri || hata" :hata="hata" @tekrar="yenile" />
  <AktifDonemYok v-else-if="!planVerisi" />
  <template v-else>
    <section v-if="oneriHatasi" role="alert" class="space-y-3 rounded-lg bg-destructive-soft p-5 text-destructive">
      <h2 class="text-[22px]">Hata: AI önerisi alınamadı</h2>
      <p>{{ oneriHatasi }}</p>
      <div class="flex flex-wrap gap-3">
        <RouterLink to="/plan" :class="buttonVariants()">Planı elle hazırla</RouterLink>
        <Button variant="outline" @click="iste">Tekrar dene</Button>
      </div>
    </section>

    <div class="grid grid-cols-[minmax(0,1fr)] items-start gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <section aria-labelledby="istek-baslik" class="space-y-3 rounded-lg bg-card p-5">
        <h2 id="istek-baslik" class="text-[22px]">Öneri neye göre hazırlanır?</h2>
        <p class="break-words"><strong>Hedefin:</strong> {{ ogrenci.hedef }}</p>
        <p>
          Hedefin, sınıfın, tamamladığın ve kaldığın dersler, kayıtlı planın ve bu dönemin ders kataloğu AI servisine
          gönderilir. Takma adın ve notların gönderilmez.
        </p>
        <p>
          Hedefinde gerçek kişi bilgisi varsa önce
          <RouterLink to="/profil" class="font-semibold underline underline-offset-4">profilini düzenle</RouterLink>.
        </p>
        <Button v-if="!oneriHatasi" :disabled="isteniyor" @click="iste">
          {{ isteniyor ? "Öneri hazırlanıyor…" : "Öneri iste" }}
        </Button>
        <p role="status">{{ isteniyor ? "Bu işlem en fazla 15 saniye sürer." : "" }}</p>
      </section>

      <section aria-labelledby="plan-baslik" class="space-y-3 rounded-lg bg-card p-5">
        <h2 id="plan-baslik" class="text-[22px]">Kayıtlı planın</h2>
        <PlanOzeti :dogrulama="planVerisi.plan.dogrulama" :ders-sayisi="planVerisi.plan.dersler.length" />
        <p>Öneri istemek planını değiştirmez.</p>
      </section>
    </div>
  </template>
</template>
