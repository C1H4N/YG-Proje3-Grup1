<script setup lang="ts">
// E5: dönem planı (FR-04, FR-05). Öneriden gelen dersler adresteki `ekle` ile alınır (FR-07.5).
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { onBeforeRouteLeave, useRoute, useRouter } from "vue-router";
import { toast } from "vue-sonner";
import { api, hataMesaji } from "@/api";
import AyrilmaOnayi from "@/components/AyrilmaOnayi.vue";
import YuklemeDurumu from "@/components/YuklemeDurumu.vue";
import { Button, buttonVariants } from "@/components/ui/button";
import AktifDonemYok from "@/plan/AktifDonemYok.vue";
import DersKatalogu from "@/plan/DersKatalogu.vue";
import HaftalikPano from "@/plan/HaftalikPano.vue";
import { eklenecekDersler } from "@/oneri/plana-ekle";
import KuralMesajlari from "@/plan/KuralMesajlari.vue";
import { planVerisiGetir } from "@/plan/plan-verisi";
import PlanOzeti from "@/plan/PlanOzeti.vue";
import type { Dogrulama, Ogrenci, Plan } from "@/tipler";
import { veriGetir } from "@/veri";
import { tamamlananOzeti } from "./gecmis";

const props = defineProps<{ ogrenci: Ogrenci }>();
defineEmits<{ profilDegisti: [] }>();

const { veri, hata, yenile } = veriGetir(async () => ({ planVerisi: await planVerisiGetir(props.ogrenci.id) }));
const planVerisi = computed(() => veri.value?.planVerisi);

/** Ekrandaki seçim, seçilme sırasıyla. Kaydedilene kadar yalnızca burada durur. */
const secilen = ref<string[]>([]);
const kayitli = ref<string[]>([]);
const dogrulama = ref<Dogrulama | null>(null);
const denetimHatasi = ref("");
const kaydediliyor = ref(false);

function planiYerlestir(plan: Plan) {
  kayitli.value = plan.dersler.map((ders) => ders.kod);
  secilen.value = [...kayitli.value];
  dogrulama.value = plan.dogrulama;
  denetimHatasi.value = "";
}
const rota = useRoute();
const yonlendirme = useRouter();
watch(planVerisi, (yeni) => {
  if (!yeni) return;
  planiYerlestir(yeni.plan);
  // Zaten planda olan ya da katalogda bulunmayan ders eklenmez.
  const eklenecek = eklenecekDersler(rota.query.ekle, secilen.value, yeni.dersler);
  if (eklenecek.length === 0) return;
  secilen.value = [...secilen.value, ...eklenecek];
  void denetle();
});

const planAdresi = computed(() => `/ogrenciler/${props.ogrenci.id}/planlar/${planVerisi.value?.donem.id}`);
const secilenDersler = computed(() =>
  secilen.value.flatMap((kod) => planVerisi.value?.dersler.find((ders) => ders.kod === kod) ?? []),
);
const tamamlanan = computed(() => tamamlananOzeti(planVerisi.value?.kayitlar ?? []).kodlar);
const degisti = computed(() => [...secilen.value].sort().join() !== [...kayitli.value].sort().join());

let sonDenetim = 0;
async function denetle() {
  const sira = ++sonDenetim;
  denetimHatasi.value = "";
  try {
    const sonuc = await api<Dogrulama>(`${planAdresi.value}/dogrula`, "POST", { ders_kodlari: secilen.value });
    // Art arda eklemede yalnızca son isteğin sonucu gösterilir.
    if (sira === sonDenetim) dogrulama.value = sonuc;
  } catch (sorun) {
    if (sira === sonDenetim) denetimHatasi.value = hataMesaji(sorun);
  }
}

function degistir(kod: string) {
  if (kaydediliyor.value) return;
  secilen.value = secilen.value.includes(kod) ? secilen.value.filter((diger) => diger !== kod) : [...secilen.value, kod];
  void denetle();
}

async function kaydet() {
  kaydediliyor.value = true;
  sonDenetim++;
  try {
    const plan = await api<Plan>(planAdresi.value, "PUT", { ders_kodlari: secilen.value });
    planiYerlestir(plan);
    // Dersler kaydedildi; yenilenince yeniden eklenmesinler.
    if (rota.query.ekle) void yonlendirme.replace({ query: {} });
    if (plan.dogrulama.gecerli) toast.success("Plan kaydedildi.");
    else toast.warning("Plan kaydedildi, ama kurala uymuyor.");
  } catch (sorun) {
    toast.error(`Hata: ${hataMesaji(sorun)}`);
    void denetle();
  } finally {
    kaydediliyor.value = false;
  }
}

// Kaydedilmemiş seçim varken sayfadan ayrılmadan önce sorulur.
const ayrilma = ref<((ayril: boolean) => void) | null>(null);
onBeforeRouteLeave(() => {
  if (!degisti.value) return true;
  return new Promise<boolean>((cevapla) => {
    ayrilma.value = cevapla;
  });
});
function ayrilmaCevabi(ayril: boolean) {
  ayrilma.value?.(ayril);
  ayrilma.value = null;
}
const sekmeKapanirken = (olay: BeforeUnloadEvent) => {
  if (degisti.value) olay.preventDefault();
};
onMounted(() => window.addEventListener("beforeunload", sekmeKapanirken));
onBeforeUnmount(() => window.removeEventListener("beforeunload", sekmeKapanirken));
</script>

<template>
  <YuklemeDurumu v-if="!veri || hata" :hata="hata" @tekrar="yenile" />
  <template v-else-if="!planVerisi">
    <h1 class="text-[30px] sm:text-[36px]">Dönem planı</h1>
    <AktifDonemYok />
  </template>
  <template v-else-if="dogrulama">
    <header class="flex flex-wrap items-end gap-x-9 gap-y-4">
      <div>
        <h1 class="text-[30px] sm:text-[36px]">Dönem planı</h1>
        <p>{{ planVerisi.donem.ad }}</p>
      </div>
      <PlanOzeti :dogrulama="dogrulama" :ders-sayisi="secilen.length" />
      <div class="w-full space-y-1 md:ml-auto md:w-auto md:text-right">
        <div class="flex flex-col gap-2 md:flex-row md:justify-end">
          <Button :disabled="!degisti || kaydediliyor" @click="kaydet">
            {{ kaydediliyor ? "Kaydediliyor…" : "Planı kaydet" }}
          </Button>
          <RouterLink to="/oneriler/yeni" :class="buttonVariants({ variant: 'secondary' })">AI önerisi al</RouterLink>
        </div>
        <p class="text-sm">{{ degisti ? "Kaydedilmemiş değişiklik var." : "Bütün değişiklikler kayıtlı." }}</p>
      </div>
    </header>

    <p v-if="denetimHatasi" role="alert" class="rounded-md bg-destructive-soft p-4 text-destructive">
      Hata: Kurallar denetlenemedi. {{ denetimHatasi }}
    </p>
    <KuralMesajlari :dogrulama="dogrulama" />

    <div class="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,3fr)]">
      <section aria-labelledby="hafta-baslik" class="space-y-3 rounded-lg bg-card p-5 lg:sticky lg:top-5">
        <h2 id="hafta-baslik" class="text-[22px]">Haftan</h2>
        <HaftalikPano :dersler="secilenDersler" :dogrulama="dogrulama" @cikar="degistir" />
      </section>
      <DersKatalogu
        :dersler="planVerisi.dersler"
        :donem-tipi="planVerisi.donem.tip"
        :secilen="secilen"
        :tamamlanan="tamamlanan"
        :dogrulama="dogrulama"
        @degistir="degistir"
      />
    </div>
  </template>
  <AyrilmaOnayi :acik="ayrilma !== null" @cevap="ayrilmaCevabi" />
</template>
